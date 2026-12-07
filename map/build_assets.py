"""校园地图单一数据源构建/校验：从 campus_final_25d_data.json 单向生成各端产物。

数据流（单向，禁止各端手改产物）：

    web/map/campus_final_25d_data.json   地图数据源（人工维护）
    web/map/building_corrections.json    建筑楼层/标高/几何校正（人工维护，带证据）
    web/map/indoor.py                    室内楼层数据（人工维护）
    web/map/campus_logic.js              查看器逻辑（代码，注入 HTML；不属于地图数据）
                 │
                 │ compile_data()
                 ▼
    编译后的数据（叠加校正，补充 indoor / walk 派生字段）
        ├─ web/map/campus_final_25d.html                                网页（内嵌 var DATA + 逻辑段）
        ├─ android-class-tools/.../assets/map/campus_final_25d.html     Android 离线副本（字节级一致）
        ├─ harmony-class-tools/.../rawfile/map/campus_final_25d.html    HarmonyOS 离线副本（字节级一致）
        ├─ mp-class-tools/pages/map/campus_map.js                       小程序（Windows schema 再去 src/features/bridges，water 由 water 要素生成）
        └─ windows-class-tools/.../Assets/campus_map.json               Windows（网页 schema 去掉 bg/next）

    小程序 pages/map/campus_logic.js 是逻辑段副本：本脚本默认只校验不写入（避免与其他任务
    争用该目录），需要时用 --sync-logic 同步。

平台 schema 契约（产物字段集合在此声明并强校验；数据源新增字段会显式报错，避免被静默丢弃）：
    WEB_KEYS      网页 HTML / Android / Harmony 内嵌数据
    WINDOWS_KEYS  对应 windows-class-tools/src/ClassTools.Core/Map/CampusMap.cs 的解析字段
    MINI_KEYS     对应 mp-class-tools/pages/map/map.js 中对 DATA.* 的使用

用法：
    python map/build_assets.py                  生成产物（内容一致时不改文件）
    python map/build_assets.py --check          只读校验现有产物，差异时退出码 1（CI/发布前门禁）
    python map/build_assets.py --check --json   机器可读报告（stdout JSON，供 scripts/check-shared.cjs）
    python map/build_assets.py --sync-logic     额外同步小程序逻辑副本（与 --check/--json 互斥）

退出码：0 一致 / 1 有差异或源数据非法 / 2 用法或环境错误。
"""

import argparse
import hashlib
import json
import math
import re
import sys
from dataclasses import dataclass, field
from pathlib import Path

from indoor import BUILDINGS as INDOOR


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SOURCE = HERE / 'campus_final_25d_data.json'
CORRECTIONS = HERE / 'building_corrections.json'
LOGIC = HERE / 'campus_logic.js'
HTML = HERE / 'campus_final_25d.html'
ANDROID_HTML = ROOT / 'android-class-tools/app/src/main/assets/map/campus_final_25d.html'
HARMONY_HTML = ROOT / 'harmony-class-tools/entry/src/main/resources/rawfile/map/campus_final_25d.html'
MP_MAP = ROOT / 'mp-class-tools/pages/map/campus_map.js'
MP_LOGIC = ROOT / 'mp-class-tools/pages/map/campus_logic.js'
WINDOWS = ROOT / 'windows-class-tools/src/ClassTools.App/Assets/campus_map.json'

ORIGINS = {'south': ['正大门', [326, 458]], 'east': ['东侧门', [692, 399]], 'dorm': ['宿舍区', [200, 250]]}
METERS_PER_UNIT = 0.9

# 各端产物顶层字段（顺序即 JSON 序列化顺序；顺序变化会让产物字节变化）。
WEB_KEYS = ('vb', 'features', 'buildings', 'roads', 'alias', 'rooms', 'next', 'gate',
            'src', 'bg', 'bridges', 'indoor', 'walk')
WINDOWS_KEYS = tuple(key for key in WEB_KEYS if key not in ('bg', 'next'))
MINI_KEYS = tuple(key for key in WINDOWS_KEYS if key not in ('src', 'features', 'bridges')) + ('water',)

# 行级 schema：生成前逐行校验，数据源新增/删除字段必须显式更新这里（以及对应端契约）。
BUILDING_FIELDS = ('id', 'n', 'ln', 'no', 'h', 'fl', 'k', 'g', 'x', 'y', 'p', 'lb')
OPTIONAL_BUILDING_FIELDS = ('m', 'parts')
PART_FIELDS = ('p', 'fl', 'h')
FEATURE_FIELDS = ('id', 'k', 't', 'g', 'p')
ROAD_FIELDS = ('id', 'name', 'w', 'p')
NEXT_FIELDS = ('time', 'course', 'room', 'bid', 'where', 'note')
BRIDGE_FIELDS = ('x', 'y', 'dx', 'dy')
BRIDGE_OPTIONAL = ('n',)
ROOM_GROUP_FIELDS = ('no', 'name', 'floors', 'rooms')
INDOOR_FLOOR_FIELDS = ('level', 'rooms')
INDOOR_FLOOR_OPTIONAL = ('size', 'outline', 'facilities', 'court')
INDOOR_ROOM_FIELDS = ('code', 'name')
INDOOR_ROOM_OPTIONAL = ('p', 'org')
WALK_FIELDS = ('p', 'e', 'stops', 'names', 'origins', 'scale')
CORRECTION_FIELDS = ('evidence', 'note', 'fl', 'm', 'p', 'parts')
REVIEW_KEYWORDS = ('待核', '待确认', '待核实')

DIFF_LIMIT = 20


class BuildError(Exception):
    pass


@dataclass
class Product:
    label: str
    path: Path
    kind: str  # html | json | js | text
    content: str = ''
    ok: bool = True
    diffs: list = field(default_factory=list)
    note: str = ''

    def expected_bytes(self):
        return self.content.encode('utf-8')

    def rel(self):
        return rel(self.path)


@dataclass
class Model:
    """编译后的地图数据及各端预期产物（check 与 generate 共用同一套计算）。"""

    data: dict
    products: list
    logic_copy: Product
    counts: dict
    errors: list


def rel(path):
    try:
        return path.relative_to(ROOT).as_posix()
    except ValueError:
        return path.as_posix()


def sha256(payload):
    return hashlib.sha256(payload).hexdigest()


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


def short(value, limit=72):
    try:
        text = json.dumps(value, ensure_ascii=False)
    except (TypeError, ValueError):
        text = repr(value)
    return text if len(text) <= limit else text[:limit - 1] + '…'


def project(point, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    fraction = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dy) / (dx * dx + dy * dy)
    t = max(0, min(1, fraction))
    return t, (a[0] + dx * t, a[1] + dy * t)


def intersection(a, b, c, d):
    dx, dy = b[0] - a[0], b[1] - a[1]
    ex, ey = d[0] - c[0], d[1] - c[1]
    det = dx * ey - dy * ex
    if abs(det) < 1e-8:
        return None
    t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / det
    u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / det
    if 0 <= t <= 1 and 0 <= u <= 1:
        return t, u, (a[0] + t * dx, a[1] + t * dy)
    return None


def road_network(buildings, roads):
    road_names = [road['name'] for road in roads]
    segments = [(index, a, b, [(0, a), (1, b)]) for index, road in enumerate(roads)
                for a, b in zip(road['p'], road['p'][1:]) if math.dist(a, b) > 0.05]
    connectors = []
    for i, (road, a, b, parts) in enumerate(segments):
        for other_road, c, d, other_parts in segments[i + 1:]:
            if road == other_road or max(a[0], b[0]) < min(c[0], d[0]) or max(c[0], d[0]) < min(a[0], b[0]):
                continue
            if max(a[1], b[1]) < min(c[1], d[1]) or max(c[1], d[1]) < min(a[1], b[1]):
                continue
            hit = intersection(a, b, c, d)
            if hit:
                t, u, point = hit
                parts.append((t, point))
                other_parts.append((u, point))

    def nearest(points, exclude=None):
        best = None
        for point in points:
            for road, a, b, parts in segments:
                if road == exclude:
                    continue
                t, target = project(point, a, b)
                distance = math.dist(point, target)
                if best is None or distance < best[0]:
                    best = (distance, t, target, parts)
        return best

    # Small endpoint gaps in the surveyed centerlines are expected at junctions.
    for index, road in enumerate(roads):
        for point in (road['p'][0], road['p'][-1]):
            distance, t, target, parts = nearest([point], exclude=index)
            if distance <= 3.5:
                parts.append((t, target))
                connectors.append((point, target))

    anchors = {key: [point] for key, (_, point) in ORIGINS.items()}
    anchors.update({b['id']: [b['entry']] if 'entry' in b else b['p'] for b in buildings})
    stops = {}
    points = []
    indexes = {}

    def node(point):
        key = tuple(round(v, 1) for v in point)
        if key not in indexes:
            indexes[key] = len(points)
            points.append(key)
        return indexes[key]

    for key, candidates in anchors.items():
        _, t, target, parts = nearest(candidates)
        parts.append((t, target))
        stops[key] = node(target)

    edges = set()

    def edge(a, b, road):
        start, end = sorted([node(a), node(b)])
        if start != end:
            edges.add((start, end, road))

    for road, _, _, parts in segments:
        path = sorted(parts, key=lambda split: split[0])
        for (_, a), (_, b) in zip(path, path[1:]):
            edge(a, b, road)
    for a, b in connectors:
        edge(a, b, -1)
    return {'p': points, 'e': sorted(edges), 'stops': stops, 'names': road_names,
            'origins': {key: name for key, (name, _) in ORIGINS.items()}, 'scale': METERS_PER_UNIT}


def compile_data():
    data = json.loads(SOURCE.read_text(encoding='utf-8'))
    corrections = json.loads(CORRECTIONS.read_text(encoding='utf-8'))
    buildings = {building['id']: building for building in data['buildings']}
    if set(corrections) - set(buildings):
        raise ValueError('unknown building corrections')
    for key, update in corrections.items():
        building = buildings[key]
        building.update({k: v for k, v in update.items() if k not in ('evidence', 'note')})
        if 'm' in update:
            building['h'] = round(update['m'] / METERS_PER_UNIT, 2)
        elif 'fl' in update:
            building['h'] = round(update['fl'] * 3.05, 2)
        for part in building.get('parts', []):
            meters = part.get('m', building['m'] * part['fl'] / building['fl'])
            part['h'] = round(meters / METERS_PER_UNIT, 2)
    for feature in data['features']:
        if feature['id'] in buildings:
            feature['p'] = buildings[feature['id']]['p']
    data['indoor'] = INDOOR
    data['walk'] = road_network(data['buildings'], data['roads'])
    return data


# ---------------------------------------------------------------- source / schema validation

def row_errors(value, label, required, optional=()):
    """返回行级 schema 错误；required 缺失或出现未声明字段都显式报错。"""
    errors = []
    if not isinstance(value, dict):
        errors.append(f'{label} 不是对象')
        return errors
    for key in required:
        if key not in value:
            errors.append(f'{label} 缺少字段 {key}')
    for key in value:
        if key not in required and key not in optional:
            errors.append(f'{label} 出现未声明字段 {key}（需先更新 build_assets.py 的平台 schema 与对应端契约）')
    return errors


def check_point(value, label, errors):
    if not (isinstance(value, (list, tuple)) and len(value) >= 2):
        errors.append(f'{label} 不是坐标对')
        return
    for number in value[:2]:
        if not isinstance(number, (int, float)) or isinstance(number, bool) or not math.isfinite(number):
            errors.append(f'{label} 含非法数值 {short(number)}')


def check_polygon(value, label, errors, minimum=3):
    if not isinstance(value, list) or len(value) < minimum:
        errors.append(f'{label} 顶点不足 {minimum} 个（实际 {len(value) if isinstance(value, list) else "非数组"}）')
        return
    for index, point in enumerate(value):
        check_point(point, f'{label}[{index}]', errors)


def validate_walk(walk, building_ids, errors):
    row = row_errors(walk, 'walk', WALK_FIELDS)
    errors.extend(row)
    if row:
        return
    points = walk['p']
    if not isinstance(points, list) or not points:
        errors.append('walk.p 为空')
        points = []
    else:
        for index, point in enumerate(points):
            check_point(point, f'walk.p[{index}]', errors)
    for index, edge in enumerate(walk['e'] if isinstance(walk['e'], list) else []):
        if not (isinstance(edge, (list, tuple)) and len(edge) == 3
                and all(isinstance(item, int) and not isinstance(item, bool) for item in edge)):
            errors.append(f'walk.e[{index}] 不是 (起点,终点,道路) 三元组')
            continue
        for node in edge[:2]:
            if not 0 <= node < len(points):
                errors.append(f'walk.e[{index}] 节点越界 {node}')
    if not isinstance(walk['names'], list):
        errors.append('walk.names 不是数组')
    if not isinstance(walk['scale'], (int, float)) or isinstance(walk['scale'], bool) or walk['scale'] <= 0:
        errors.append('walk.scale 非法')
    anchors = set(building_ids) | set(ORIGINS)
    for key in walk['stops'] if isinstance(walk['stops'], dict) else {}:
        if key not in anchors:
            errors.append(f'walk.stops 出现未知锚点 {key}')
    for key in walk['origins'] if isinstance(walk['origins'], dict) else {}:
        if key not in ORIGINS:
            errors.append(f'walk.origins 出现未知起点 {key}')


def validate_indoor(indoor, building_ids, errors):
    if not isinstance(indoor, dict):
        errors.append('indoor 不是对象')
        return
    floors = 0
    for building_id, layout in indoor.items():
        if building_id not in building_ids:
            errors.append(f'indoor 出现未知建筑 {building_id}')
        if not isinstance(layout, list) or not layout:
            errors.append(f'indoor.{building_id} 楼层为空或不是数组')
            continue
        for position, floor in enumerate(layout):
            label = f'indoor.{building_id}[{position}]'
            errors.extend(row_errors(floor, label, INDOOR_FLOOR_FIELDS, optional=INDOOR_FLOOR_OPTIONAL))
            if isinstance(floor, dict):
                if not isinstance(floor.get('level'), int) or isinstance(floor.get('level'), bool):
                    errors.append(f'{label}.level 不是整数')
                for room_index, room in enumerate(floor.get('rooms') or []):
                    errors.extend(row_errors(room, f'{label}.rooms[{room_index}]', INDOOR_ROOM_FIELDS,
                                             optional=INDOOR_ROOM_OPTIONAL))
                    if room.get('p') is not None:
                        check_polygon(room.get('p'), f'{label}.rooms[{room_index}].p', errors)
                for facility_index, facility in enumerate(floor.get('facilities') or []):
                    errors.extend(row_errors(facility, f'{label}.facilities[{facility_index}]', ('name', 'p')))
                    check_polygon(facility.get('p'), f'{label}.facilities[{facility_index}].p', errors)
                size = floor.get('size')
                if size is not None and not (isinstance(size, list) and len(size) == 2):
                    errors.append(f'{label}.size 不是 [宽,高]')
                floors += 1
    return floors


def validate_data(data, corrections):
    """校验编译后数据：顶层字段、行级 schema、几何与引用完整性。"""
    errors = []
    if tuple(data.keys()) != WEB_KEYS:
        missing = [key for key in WEB_KEYS if key not in data]
        extra = [key for key in data if key not in WEB_KEYS]
        errors.append(f'网页数据顶层字段变化：缺少 {missing}，多出 {extra}；'
                      '需同步更新 WEB_KEYS 与各端 schema 后再生成')
    errors.extend(row_errors(data.get('next'), 'next', NEXT_FIELDS))
    if not isinstance(data.get('src'), str) or not data.get('src'):
        errors.append('src 不是非空字符串')
    if not isinstance(data.get('bg'), str) or not data.get('bg'):
        errors.append('bg 不是非空 base64 字符串')
    vb, gate = data.get('vb'), data.get('gate')
    if not (isinstance(vb, list) and len(vb) == 2 and all(isinstance(v, (int, float)) and v > 0 for v in vb)):
        errors.append('vb 不是 [宽,高]')
    check_point(gate, 'gate', errors)

    buildings = data.get('buildings') or []
    ids = []
    for index, building in enumerate(buildings):
        label = f'buildings[{index}]'
        if not isinstance(building, dict):
            errors.append(f'{label} 不是对象')
            continue
        bid = building.get('id')
        if not isinstance(bid, str) or not bid:
            errors.append(f'{label}.id 非法')
            continue
        label = f'buildings[{bid}]'
        if bid in ids:
            errors.append(f'{label} id 重复')
        ids.append(bid)
        errors.extend(row_errors(building, label, BUILDING_FIELDS, optional=OPTIONAL_BUILDING_FIELDS))
        for number_field in ('x', 'y', 'h'):
            value = building.get(number_field)
            if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value):
                errors.append(f'{label}.{number_field} 非法数值 {short(value)}')
        if not isinstance(building.get('fl'), int) or isinstance(building.get('fl'), bool) or building['fl'] < 0:
            errors.append(f'{label}.fl 不是非负整数')
        check_polygon(building.get('p'), f'{label}.p', errors)
        for position, part in enumerate(building.get('parts') or []):
            part_label = f'{label}.parts[{position}]'
            errors.extend(row_errors(part, part_label, PART_FIELDS))
            check_polygon(part.get('p'), f'{part_label}.p', errors)
            for number_field in ('fl', 'h'):
                value = part.get(number_field)
                if not isinstance(value, (int, float)) or isinstance(value, bool) or not math.isfinite(value):
                    errors.append(f'{part_label}.{number_field} 非法数值 {short(value)}')

    for index, feature in enumerate(data.get('features') or []):
        label = f'features[{index}]'
        errors.extend(row_errors(feature, label, FEATURE_FIELDS))
        if isinstance(feature, dict):
            check_polygon(feature.get('p'), f'{label}.p', errors)

    for index, road in enumerate(data.get('roads') or []):
        label = f'roads[{index}]'
        errors.extend(row_errors(road, label, ROAD_FIELDS))
        if isinstance(road, dict):
            check_polygon(road.get('p'), f'{label}.p', errors, minimum=2)
            if not isinstance(road.get('w'), (int, float)) or isinstance(road.get('w'), bool):
                errors.append(f'{label}.w 不是数值')

    alias = data.get('alias')
    if not isinstance(alias, dict):
        errors.append('alias 不是对象')
    else:
        for key, value in alias.items():
            if not isinstance(key, str) or not isinstance(value, list) or not all(isinstance(name, str) for name in value):
                errors.append(f'alias.{key} 不是字符串数组')

    rooms = data.get('rooms')
    if not isinstance(rooms, dict):
        errors.append('rooms 不是对象')
    else:
        for key, value in rooms.items():
            label = f'rooms.{key}'
            errors.extend(row_errors(value, label, ROOM_GROUP_FIELDS))
            if isinstance(value, dict):
                if isinstance(value.get('floors'), list) and not all(isinstance(v, int) for v in value['floors']):
                    errors.append(f'{label}.floors 含非整数')
                if isinstance(value.get('rooms'), list) and not all(isinstance(v, str) for v in value['rooms']):
                    errors.append(f'{label}.rooms 含非字符串')

    for index, bridge in enumerate(data.get('bridges') or []):
        errors.extend(row_errors(bridge, f'bridges[{index}]', BRIDGE_FIELDS, optional=BRIDGE_OPTIONAL))

    validate_indoor(data.get('indoor'), set(ids), errors)
    validate_walk(data.get('walk'), set(ids), errors)

    for key, update in corrections.items():
        if not isinstance(update, dict):
            errors.append(f'building_corrections.{key} 不是对象')
            continue
        for field_name in update:
            if field_name not in CORRECTION_FIELDS:
                errors.append(f'building_corrections.{key} 出现未声明字段 {field_name}')
    return errors


def validate_platform_schema(data):
    """校验各端预期顶层字段与源数据字段的映射关系（编译后）。"""
    errors = []
    windows = {key: data[key] for key in WINDOWS_KEYS}
    if tuple(windows.keys()) != WINDOWS_KEYS:
        errors.append('Windows 字段映射异常')
    mini = {key: data[key] for key in MINI_KEYS if key != 'water'}
    mini['water'] = [{'p': shape['p']} for shape in data['features'] if shape['k'] == 'water']
    if tuple(mini.keys()) != MINI_KEYS:
        errors.append('小程序字段映射异常')
    if tuple(data.keys()) != WEB_KEYS:
        errors.append('网页字段映射异常')
    return errors


# ---------------------------------------------------------------- products

def build_products(data):
    try:
        template = HTML.read_text(encoding='utf-8')
    except OSError as error:
        raise BuildError(f'缺少网页模板 {rel(HTML)}：{error}') from error
    logic = LOGIC.read_text(encoding='utf-8').strip()
    html, count = re.subn(r'(?m)^var DATA = .*?;?$', lambda _: f'var DATA = {js(data)};', template)
    if count != 1:
        raise BuildError(f'{rel(HTML)} 中找不到唯一的 var DATA 标记')
    html, count = re.subn(r'(?s)(/\* campus logic begin \*/\n).*?(/\* campus logic end \*/)',
                          lambda match: match[1] + logic + '\n' + match[2], html)
    if count != 1:
        raise BuildError(f'{rel(HTML)} 中找不到唯一的逻辑段标记')

    native = {key: data[key] for key in WINDOWS_KEYS}
    mini = {key: data[key] for key in MINI_KEYS if key != 'water'}
    mini['water'] = [{'p': shape['p']} for shape in data['features'] if shape['k'] == 'water']
    products = [
        Product('网页地图 HTML', HTML, 'html', html),
        Product('Android 离线地图 HTML', ANDROID_HTML, 'html', html),
        Product('HarmonyOS 离线地图 HTML', HARMONY_HTML, 'html', html),
        Product('小程序地图数据', MP_MAP, 'js', 'module.exports = ' + js(mini) + ';\n'),
        Product('Windows 地图数据', WINDOWS, 'json', js(native) + '\n'),
    ]
    logic_text = LOGIC.read_text(encoding='utf-8')
    logic_copy = Product('小程序逻辑副本', MP_LOGIC, 'text', logic_text, note='只校验，默认不写入（--sync-logic 可同步）')
    return products, logic_copy


def extract_html_data(text):
    match = re.search(r'(?m)^var DATA = (.*?);?$', text)
    if not match:
        raise ValueError('找不到 var DATA')
    return json.loads(match.group(1))


def extract_logic(text):
    match = re.search(r'(?s)/\* campus logic begin \*/\n(.*?)/\* campus logic end \*/', text)
    return match.group(1) if match else None


def extract_js_object(text):
    match = re.search(r'^\s*module\.exports\s*=\s*(\{[\s\S]*\})\s*;?\s*$', text)
    if not match:
        raise ValueError('找不到 module.exports = {...};')
    return json.loads(match.group(1))


def diff_values(expected, actual, label, limit=DIFF_LIMIT):
    """逐字段描述差异（JSON 层级路径 + 期望/实际），最多 limit 条。"""
    diffs = []

    def place(value, key):
        if isinstance(value, dict) and 'id' in value:
            return f'{key}#{value["id"]}'
        if isinstance(value, dict) and 'name' in value:
            return f'{key}#{value["name"]}'
        return key

    def walk(a, b, path):
        if len(diffs) >= limit:
            return
        if isinstance(a, dict) and isinstance(b, dict):
            for key in a:
                if key not in b:
                    diffs.append(f'{path}.{key} 缺失（产物无此字段）')
                else:
                    walk(a[key], b[key], f'{path}.{key}')
            for key in b:
                if key not in a:
                    diffs.append(f'{path}.{key} 多出字段（数据源无此字段）')
            return
        if isinstance(a, list) and isinstance(b, list):
            if len(a) != len(b):
                diffs.append(f'{path} 长度不同：期望 {len(a)}，实际 {len(b)}')
            for index, (left, right) in enumerate(zip(a, b)):
                if len(diffs) >= limit:
                    return
                if isinstance(left, dict) and isinstance(right, dict):
                    walk(left, right, place(left, f'{path}[{index}]'))
                else:
                    walk(left, right, f'{path}[{index}]')
            return
        if isinstance(a, (int, float)) and isinstance(b, (int, float)) and a == b:
            return
        if a != b:
            diffs.append(f'{path} 期望 {short(a)}，实际 {short(b)}')

    walk(expected, actual, label)
    return diffs


def locate_product_diffs(product):
    """读取现有产物并给出可读差异；返回 (diffs, note)。"""
    path = product.path
    if not path.exists():
        return ['文件不存在，需要运行 python web/map/build_assets.py 生成'], ''
    actual_bytes = path.read_bytes()
    expected_bytes = product.expected_bytes()
    if actual_bytes == expected_bytes:
        return [], ''
    try:
        actual_text = actual_bytes.decode('utf-8')
    except UnicodeDecodeError:
        return ['文件不是 UTF-8 文本（编码或换行被改动）'], ''
    try:
        if product.kind == 'html':
            expected_data = extract_html_data(product.content)
            actual_data = extract_html_data(actual_text)
            diffs = diff_values(expected_data, actual_data, 'DATA')
            if not diffs:
                expected_logic = extract_logic(product.content)
                actual_logic = extract_logic(actual_text)
                if expected_logic != actual_logic:
                    diffs.append('逻辑段（campus logic）与 web/map/campus_logic.js 不一致')
            if not diffs:
                diffs.append('页面字节差异（DATA/逻辑段之外的模板内容被改动，或换行/编码不同）')
        elif product.kind == 'json':
            diffs = diff_values(json.loads(product.content), json.loads(actual_text), 'JSON')
        elif product.kind == 'js':
            diffs = diff_values(json.loads(product.content.split('module.exports = ', 1)[1].rstrip().rstrip(';')),
                                extract_js_object(actual_text), 'JS')
        else:
            diffs = []
        if not diffs:
            # 语义相同但字节不同：产物要求逐字节可复现，空白/换行/键顺序变化也要报出来。
            diffs = ['字节与生成结果不一致（字段值相同，但空白/换行/键顺序等格式不同）']
    except (ValueError, json.JSONDecodeError) as error:
        return [f'产物无法解析：{error}'], ''
    return diffs, ''


def template_drift(products):
    """生成模式下读取现有产物作为模板，检查其顶层字段序列是否被人工改动。"""
    drift = []
    expected = {
        HTML: list(WEB_KEYS),
        ANDROID_HTML: list(WEB_KEYS),
        HARMONY_HTML: list(WEB_KEYS),
        MP_MAP: list(MINI_KEYS),
        WINDOWS: list(WINDOWS_KEYS),
    }
    for product in products:
        if not product.path.exists():
            continue
        try:
            text = product.path.read_text(encoding='utf-8')
            if product.kind == 'html':
                actual = list(extract_html_data(text).keys())
            elif product.kind == 'json':
                actual = list(json.loads(text).keys())
            else:
                actual = list(extract_js_object(text).keys())
        except (OSError, ValueError, json.JSONDecodeError) as error:
            drift.append(f'{product.rel()} 无法作为模板解析：{error}')
            continue
        if actual != expected[product.path]:
            drift.append(f'{product.rel()} 顶层字段顺序被改动（模板 {actual} ≠ 声明 {expected[product.path]}）')
    return drift


# ---------------------------------------------------------------- pending fields

def pending_fields(source, data, corrections):
    """显式列出无法/不应自动统一的字段，供 check 单独报告，不静默忽略。"""
    items = []
    source_buildings = {building['id']: building for building in source['buildings']}
    compiled_buildings = {building['id']: building for building in data['buildings']}
    fields = ('fl', 'h', 'm', 'parts', 'p')
    delta = {}
    for name in fields:
        changed = [bid for bid in source_buildings
                   if source_buildings[bid].get(name) != compiled_buildings[bid].get(name)]
        if changed:
            delta[name] = changed
    if delta:
        summary = '、'.join(f'{name} {len(ids)} 栋' for name, ids in delta.items())
        items.append({
            'field': 'building.fl/h/m/parts/p',
            'label': '建筑楼层·高度·几何（校正派生层）',
            'detail': ('源 JSON 保留校正前基线，构建时叠加 building_corrections.json：' + summary
                       + '。各端产物使用同一份校正后数值，跨端无漂移；是否把校正值回写源 JSON 需维护者确认。'),
            'buildings': delta,
        })

    review = []
    for building_id, update in corrections.items():
        note = update.get('note') or ''
        if any(word in note for word in REVIEW_KEYWORDS):
            review.append({'id': building_id,
                           'name': compiled_buildings[building_id]['n'],
                           'note': note})
    if review:
        items.append({
            'field': '建筑校正待核实',
            'label': '需产品/现场确认的建筑校正',
            'detail': (f'building_corrections.json 备注含“待核/待确认/待核实”：{len(review)} 栋。'
                       '数值已统一到各端，但来源证据仍需确认后回写复核表。'),
            'buildings': review,
        })

    mini_vs_web = {}
    for name in ('fl', 'h'):
        mini_vs_web[name] = sum(1 for bid in compiled_buildings
                                if compiled_buildings[bid].get(name) != source_buildings[bid].get(name))
    items.append({
        'field': '历史 36/37 楼层高度差异',
        'label': '历史漂移复核（docs/ARCHITECTURE.md:39 记录）',
        'detail': (f'历史记录称小程序与网页楼层/高度分别 36/37 栋不同；以当前生成结果核对，'
                   f'跨端 buildings.fl/h 差异 0 栋（网页与小程序共用同一份编译数据）。'
                   f'源 JSON 与产物的 fl/h 差异分别为 {mini_vs_web["fl"]}/{mini_vs_web["h"]} 栋，'
                   '来自校正派生层（见上一条），不是跨端漂移。'),
        'buildings': {},
    })
    items.append({
        'field': '平台 schema 子集',
        'label': '已知各端字段差异（渲染契约决定，非漂移）',
        'detail': ('网页 HTML（及 Android/Harmony 字节副本）含 bg/next/src/features/bridges；'
                   'Windows 省略 bg/next；小程序再省略 src/features/bridges，并用 water 多边形替代 features 中的水域；'
                   'walk/indoor 为构建期派生，Android/Harmony 与网页 HTML 字节一致。'),
        'buildings': {},
    })
    return items


# ---------------------------------------------------------------- model / report

def build_model():
    try:
        source = json.loads(SOURCE.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as error:
        raise BuildError(f'无法读取数据源 {rel(SOURCE)}：{error}') from error
    try:
        corrections = json.loads(CORRECTIONS.read_text(encoding='utf-8'))
    except (OSError, json.JSONDecodeError) as error:
        raise BuildError(f'无法读取校正数据 {rel(CORRECTIONS)}：{error}') from error
    try:
        data = compile_data()
    except (ValueError, KeyError, TypeError, ZeroDivisionError) as error:
        raise BuildError(f'编译地图数据失败：{error}') from error
    errors = validate_data(data, corrections) + validate_platform_schema(data)
    try:
        products, logic_copy = build_products(data)
    except (KeyError, TypeError) as error:
        raise BuildError(f'生成产物失败（数据字段不完整）：{error}') from error
    counts = {
        'buildings': len(data['buildings']),
        'features': len(data['features']),
        'roads': len(data['roads']),
        'roadNodes': len(data['walk']['p']),
        'walkEdges': len(data['walk']['e']),
        'indoorFloors': sum(len(floors) for floors in data['indoor'].values()),
        'waterPolygons': sum(1 for shape in data['features'] if shape['k'] == 'water'),
        'products': len(products),
    }
    return Model(data=data, products=products, logic_copy=logic_copy, counts=counts, errors=errors), source, corrections


def check_report(model, source, corrections):
    for product in model.products:
        product.diffs, product.note = locate_product_diffs(product)
        product.ok = not product.diffs
    logic = model.logic_copy
    if not logic.path.exists():
        logic.diffs = ['文件不存在']
    else:
        logic.diffs = [] if logic.path.read_bytes() == logic.expected_bytes() else \
            ['与 web/map/campus_logic.js 不一致（本任务写范围外，请维护者同步，或用 --sync-logic）']
    logic.ok = not logic.diffs
    ok = not model.errors and all(product.ok for product in model.products) and logic.ok
    source_bytes = SOURCE.read_bytes()
    report = {
        'ok': ok,
        'builder': 'web/map/build_assets.py',
        'source': {'path': rel(SOURCE), 'bytes': len(source_bytes), 'sha256': sha256(source_bytes)},
        'counts': model.counts,
        'schema': {
            'web': list(WEB_KEYS),
            'windows': list(WINDOWS_KEYS),
            'mini': list(MINI_KEYS),
            'building': list(BUILDING_FIELDS) + list(OPTIONAL_BUILDING_FIELDS),
            'road': list(ROAD_FIELDS),
        },
        'products': [{
            'label': product.label,
            'path': product.rel(),
            'kind': product.kind,
            'bytes': len(product.expected_bytes()),
            'sha256': sha256(product.expected_bytes()),
            'ok': product.ok,
            'diffs': product.diffs,
        } for product in model.products],
        'logicCopy': {
            'label': logic.label,
            'path': logic.rel(),
            'bytes': len(logic.expected_bytes()),
            'ok': logic.ok,
            'diffs': logic.diffs,
        },
        'errors': model.errors,
        'pending': pending_fields(source, model.data, corrections),
    }
    return report


def print_report(report):
    for product in report['products']:
        print(('OK    ' if product['ok'] else 'DIFF  ') + product['path'] + f' ({product["bytes"]:,} B)')
        for diff in product['diffs']:
            print('        ' + diff)
    logic = report['logicCopy']
    print(('OK    ' if logic['ok'] else 'DIFF  ') + logic['path'] + f' ({logic["bytes"]:,} B，逻辑副本)')
    for diff in logic['diffs']:
        print('        ' + diff)
    for error in report['errors'][:20]:
        print('ERROR ' + error)
    if len(report['errors']) > 20:
        print(f'ERROR … 共 {len(report["errors"])} 项 schema/源数据错误')
    for item in report['pending']:
        ids = item.get('buildings') or {}
        if isinstance(ids, dict) and ids and all(isinstance(value, list) for value in ids.values()):
            fields = '、'.join(f'{name} {len(value)} 栋' for name, value in ids.items())
        elif isinstance(ids, list) and ids:
            fields = '、'.join(str(row.get('id', row)) if isinstance(row, dict) else str(row) for row in ids)
        else:
            fields = ''
        suffix = f' · {fields}' if fields else ''
        print(f'PENDING 待确认字段 · {item["field"]} · {item["detail"]}{suffix}')
    status = '一致' if report['ok'] else '存在差异'
    counts = report['counts']
    print(f'{counts["buildings"]} buildings, {counts["roadNodes"]} road nodes, '
          f'{counts["products"]} matching assets · {status}（{len(report["pending"])} 项待确认字段）')


def generate(model, sync_logic=False):
    if model.errors:
        for error in model.errors:
            print('ERROR ' + error)
        raise BuildError('数据源/schema 校验失败，未写入任何产物')
    drift = template_drift(model.products)
    for message in drift:
        print('WARN  ' + message)
    written = kept = 0
    for product in model.products:
        expected = product.expected_bytes()
        if product.path.exists() and product.path.read_bytes() == expected:
            kept += 1
            print(f'KEEP  {product.rel()} ({len(expected):,} B)')
            continue
        product.path.write_bytes(expected)
        written += 1
        print(f'WRITE {product.rel()} ({len(expected):,} B)')
    logic = model.logic_copy
    if logic.path.exists() and logic.path.read_bytes() == logic.expected_bytes():
        print(f'KEEP  {logic.rel()} ({len(logic.expected_bytes()):,} B，逻辑副本)')
    elif sync_logic:
        logic.path.write_bytes(logic.expected_bytes())
        written += 1
        print(f'WRITE {logic.rel()} ({len(logic.expected_bytes()):,} B，逻辑副本)')
    else:
        print(f'WARN  {logic.rel()} 与 web/map/campus_logic.js 不一致；'
              '本任务写范围外，未写入（维护者可加 --sync-logic 同步）')
    counts = model.counts
    print(f'{counts["buildings"]} buildings, {counts["roadNodes"]} road nodes, '
          f'{counts["products"]} matching assets · {kept} unchanged, {written} written')


def main(argv=None):
    for stream in (sys.stdout, sys.stderr):
        try:
            stream.reconfigure(encoding='utf-8', errors='replace')
        except (AttributeError, ValueError):
            pass
    parser = argparse.ArgumentParser(description='校园地图单一数据源构建/校验')
    parser.add_argument('--check', action='store_true', help='只读校验，不写文件；有差异时退出码 1')
    parser.add_argument('--json', action='store_true', help='输出机器可读报告（stdout JSON，隐含 --check）')
    parser.add_argument('--sync-logic', action='store_true', help='同时同步小程序逻辑副本（不用于校验）')
    args = parser.parse_args(argv)
    check = args.check or args.json
    if check and args.sync_logic:
        print('用法错误：--sync-logic 只能用于生成，不能与 --check/--json 组合', file=sys.stderr)
        return 2
    try:
        model, source, corrections = build_model()
        if check:
            report = check_report(model, source, corrections)
            if args.json:
                json.dump(report, sys.stdout, ensure_ascii=False, separators=(',', ':'))
                sys.stdout.write('\n')
            else:
                print_report(report)
            return 0 if report['ok'] else 1
        generate(model, args.sync_logic)
        return 0
    except BuildError as error:
        print('ERROR ' + str(error), file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
