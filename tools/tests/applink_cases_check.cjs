#!/usr/bin/env node
/*
 * 跨端链接用例核对（契约 docs/app-links/CONTRACT.md，用例 docs/app-links/cases.json）
 *
 * 直接从 web/tools/index.html 抽出 __APPLINK_V1__ 代码块，在 Node 沙箱里执行纯解析函数，
 * 逐条比对四端共用的正反例。这样测的是实际发布的 JS，而不是另写一份镜像实现。
 *
 * 用法：node tools/tests/applink_cases_check.cjs [--verbose]
 * 退出码：0 全部通过；1 有失败或抽不到代码块。
 */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// 工作区根 = 向上找到含 docs/app-links/cases.json 的目录
function workspaceRoot(start) {
  let dir = start;
  for (let i = 0; i < 5; i++) {
    if (fs.existsSync(path.join(dir, 'docs', 'app-links', 'cases.json'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  throw new Error('找不到 docs/app-links/cases.json（工作区根）');
}
const ROOT = workspaceRoot(path.resolve(__dirname, '..', '..', '..'));
const HTML = path.join(ROOT, 'web', 'tools', 'index.html');
const CASES = path.join(ROOT, 'docs', 'app-links', 'cases.json');
const BEGIN = '/* __APPLINK_V1__ BEGIN';
const END = '/* __APPLINK_V1__ END */';
const verbose = process.argv.includes('--verbose');

function fail(message) {
  console.error('FAIL ' + message);
  process.exitCode = 1;
}

function extractBlock(html) {
  const start = html.indexOf(BEGIN);
  if (start < 0) throw new Error('index.html 缺少 __APPLINK_V1__ BEGIN');
  const end = html.indexOf(END, start);
  if (end < 0) throw new Error('index.html 缺少 __APPLINK_V1__ END');
  return html.slice(start, end);
}

function sandbox() {
  const noop = function () {};
  const element = {
    style: {},
    hidden: false,
    textContent: '',
    innerHTML: '',
    querySelector: () => null,
    appendChild: noop,
    addEventListener: noop,
    setAttribute: noop,
    classList: { add: noop, remove: noop, toggle: noop },
  };
  const ctx = {
    console,
    setTimeout,
    clearTimeout,
    URL,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    isNaN,
    parseInt,
    parseFloat,
    encodeURIComponent,
    decodeURIComponent,
    document: {
      getElementById: () => null,
      querySelector: () => null,
      createElement: () => element,
      head: { appendChild: noop },
      body: { appendChild: noop },
    },
    location: { href: 'about:blank', search: '', hostname: '127.0.0.1' },
    history: { replaceState: noop, state: null },
    navigator: { userAgent: '' },
    sessionStorage: { getItem: () => null, setItem: noop },
    enterClass: noop,
    toast: noop,
    AUTH: { ready: false },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  return ctx;
}

function loadApi() {
  // 拆分后：__APPLINK_V1__ 在 web/tools/src/app.js；旧单文件副本仍可原样从 index.html 抽取
  let html = fs.readFileSync(HTML, 'utf8');
  if (html.indexOf(BEGIN) < 0) {
    html = fs.readFileSync(path.join(ROOT, 'web', 'tools', 'src', 'app.js'), 'utf8');
  }
  const code = extractBlock(html);
  const ctx = sandbox();
  vm.runInContext(code, ctx, { filename: 'index.html:__APPLINK_V1__' });
  if (!ctx.CTAPPLINK) throw new Error('代码块未导出 CTAPPLINK');
  return { api: ctx.CTAPPLINK, code };
}

function buildUrl(item) {
  if (item.url) return item.url;
  const spec = item.build;
  if (!spec) throw new Error('用例缺少 url/build：' + item.name);
  return spec.prefix + String(spec.repeat).repeat(spec.count);
}

function fakeDocument() {
  const nodes = [];
  function makeNode(tag) {
    const node = {
      tagName: tag,
      id: '',
      hidden: false,
      textContent: '',
      innerHTML: '',
      style: {},
      children: [],
      q: {},
      appendChild(child) { node.children.push(child); return child; },
      addEventListener() {},
      setAttribute() {},
      classList: { add() {}, remove() {}, toggle() {} },
      querySelector(selector) {
        if (!node.q[selector]) {
          node.q[selector] = { textContent: '', innerHTML: '', appendChild() {}, addEventListener() {} };
        }
        return node.q[selector];
      },
    };
    nodes.push(node);
    return node;
  }
  return {
    node: makeNode,
    nodes,
    body: makeNode('body'),
    head: { appendChild() {} },
    getElementById: () => null,
    createElement: makeNode,
  };
}

/** 在给定地址上重新执行发布代码块，检查"捕获 → 提示 → 改写地址"这一段行为。 */
function loadAt(code, href, options = {}) {
  const doc = fakeDocument();
  const replaced = [];
  const ctx = {
    console,
    setTimeout: () => 0,
    clearTimeout: () => {},
    URL,
    Date,
    Math,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    isNaN,
    parseInt,
    parseFloat,
    encodeURIComponent,
    decodeURIComponent,
    document: doc,
    location: {
      href,
      search: href.includes('?') ? '?' + href.split('?')[1].split('#')[0] : '',
      hostname: 'tool.furina.fun',
    },
    history: { replaceState: (state, title, url) => replaced.push(url), state: null },
    navigator: { userAgent: options.ua || '' },
    sessionStorage: { getItem: () => null, setItem() {} },
    enterClass: function () {},
    toast: function () {},
    AUTH: { ready: true },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(code, ctx, { filename: 'index.html:__APPLINK_V1__' });
  return { api: ctx.CTAPPLINK, replaced, doc };
}

function bannerTitle(doc) {
  const bar = doc.nodes.find((node) => node.id === 'ctLinkBar');
  return bar ? bar.q['.ct-link-main b'].textContent : '';
}

function captureChecks(code) {
  let passed = 0;
  const check = (name, ok, detail) => {
    if (!ok) fail('capture「' + name + '」' + (detail === undefined ? '' : ' 实际 ' + JSON.stringify(detail)));
    else { passed++; if (verbose) console.log('ok   capture ' + name); }
  };

  const draw = loadAt(code, 'https://tool.furina.fun/l/draw/d1234abcd');
  const drawState = draw.api.state();
  check('draw 捕获待处理目标', drawState.pending && drawState.pending.type === 'draw'
    && drawState.pending.id === 'd1234abcd', drawState);
  check('draw 提示条标题', bannerTitle(draw.doc) === '分享链接 · 抽签核验', bannerTitle(draw.doc));

  const version = loadAt(code, 'https://tool.furina.fun/l/draw/d1234abcd?v=2');
  check('未知版本给出明确状态', version.api.state().reason === 'bad_version', version.api.state());
  check('未知版本提示条可见', bannerTitle(version.doc).indexOf('版本不受支持') >= 0, bannerTitle(version.doc));

  const payload = '%7B%22t%22%3A%22%E5%A4%8D%E4%B9%A0%22%7D';
  const task = loadAt(code, 'https://tool.furina.fun/l/task-share#s=' + payload);
  check('task-share 委托给既有逻辑', task.api.state().delegated === true, task.api.state());
  check('task-share 改写为旧格式地址',
    task.replaced[task.replaced.length - 1] === 'https://tool.furina.fun/#task-share=' + payload,
    task.replaced);

  const notice = loadAt(code, 'https://tool.furina.fun/l/notice/group@occ:20261127');
  check('notice 捕获目标', notice.api.state().pending && notice.api.state().pending.type === 'notice', notice.api.state());

  const course = loadAt(code, 'https://tool.furina.fun/l/course/2026-11-27/3-4');
  const courseState = course.api.state().pending;
  check('course 捕获日期与节次', !!courseState && courseState.date === '2026-11-27'
    && courseState.start === 3 && courseState.end === 4, courseState);

  const home = loadAt(code, 'https://tool.furina.fun/');
  check('主页不接管', home.api.state().pending === null && home.api.state().reason === '', home.api.state());
  check('主页不出现提示条', bannerTitle(home.doc) === '', bannerTitle(home.doc));

  return passed;
}

function main() {
  const { api, code } = loadApi();
  const cases = JSON.parse(fs.readFileSync(CASES, 'utf8'));
  let passed = 0;

  // 发布约束：抽到的代码块不得依赖 DOM 才能在解析路径工作
  if (typeof api.parse !== 'function') fail('CTAPPLINK.parse 不是函数');
  if (typeof api.parseLegacy !== 'function') fail('CTAPPLINK.parseLegacy 不是函数');
  if (/\bfetch\(|XMLHttpRequest/.test(code)) fail('__APPLINK_V1__ 代码块不应发起网络请求');

  for (const item of cases.valid) {
    const got = api.parse(buildUrl(item));
    const want = Object.assign({ ok: true }, item.expect);
    const bad = !got || got.ok !== true || Object.keys(want).some((k) => got[k] !== want[k]);
    if (bad) fail(`valid「${item.name}」期望 ${JSON.stringify(want)} 实际 ${JSON.stringify(got)}`);
    else {
      passed++;
      if (verbose) console.log('ok   valid   ' + item.name);
    }
  }

  for (const item of cases.invalid) {
    const got = api.parse(buildUrl(item));
    const bad = !got || got.ok !== false || got.reason !== item.reason;
    if (bad) fail(`invalid「${item.name}」期望 reason=${item.reason} 实际 ${JSON.stringify(got)}`);
    else {
      passed++;
      if (verbose) console.log('ok   invalid ' + item.name);
    }
  }

  for (const item of cases.legacy_web_only) {
    const hash = buildUrl(item).slice(buildUrl(item).indexOf('#'));
    const got = api.parseLegacy(hash);
    const want = Object.assign({ ok: true }, item.expect);
    const bad = !got || got.ok !== true || Object.keys(want).some((k) => got[k] !== want[k]);
    if (bad) fail(`legacy「${item.name}」期望 ${JSON.stringify(want)} 实际 ${JSON.stringify(got)}`);
    else {
      passed++;
      if (verbose) console.log('ok   legacy  ' + item.name);
    }
  }

  const capturePassed = captureChecks(code);
  passed += capturePassed;

  if (process.exitCode) {
    console.error(`applink cases: ${passed} passed, failures above`);
    return;
  }
  console.log(`applink cases: ${passed}/${passed} passed`);
}

try {
  main();
} catch (error) {
  console.error('FAIL ' + (error && error.message ? error.message : error));
  process.exitCode = 1;
}
