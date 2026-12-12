"""Package the same offline proof UI for three native clients. No runtime workspace dependency."""
from pathlib import Path
import json
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def source(name):
    return (HERE / name).read_text('utf-8')


def browser():
    return ('\n;\n' + source('core.js') + source('archive.js') + source('view.js') +
            '\nwindow.DrawPanelCSS=' + json.dumps(source('view.css'), ensure_ascii=False) + ';\n').encode('utf-8')


def document():
    app = (HERE.parent / 'tools/src/app.js').read_text('utf-8')
    qr = app[app.index('var QR_CAP='):app.index('return {m:M,n:size};')] + 'return {m:M,n:size};}\n'
    return ('<!doctype html><html lang="zh-CN"><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1">'
            '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; '
            'script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; base-uri \'none\'; form-action \'none\'">'
            '<style>' + source('view.css') + '</style><body><script>' + qr + source('core.js') +
            source('view.js') + source('native.js') + '</script></body></html>\n')


def sync(check):
    html = document()
    for rel, value in [
        ('android-class-tools/app/src/main/assets/draw.html', html),
        ('harmony-class-tools/entry/src/main/resources/rawfile/draw.html', html),
        ('windows-class-tools/src/ClassTools.App/Assets/draw.html', html),
        ('mp-class-tools/utils/draw-kit.js', source('core.js'))
    ]:
        path = ROOT / rel
        if check:
            if not path.is_file() or path.read_text('utf-8') != value:
                raise SystemExit('outdated: ' + rel)
        else:
            path.parent.mkdir(exist_ok=True, parents=True)
            path.write_text(value, encoding='utf-8', newline='\n')
        print(rel)


if __name__ == '__main__':
    sync('--check' in sys.argv)
