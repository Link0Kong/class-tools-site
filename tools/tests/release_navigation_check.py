"""Open each registered tool through its card in an isolated Edge profile."""
import json
import argparse
from pathlib import Path

from selfcheck import SmokeService, open_tool
from sync_browser_fixture import browser_fixture, click, screenshot, wait


def check_tool_actions(page, key):
    dialogs = {
        "roll": ("#rPickSel", "#rstCancel"),
        "settings": ("#setAppearanceBtn", "#apClose"),
        "ug": ("#ugOvBtn", "#ugOvClose"),
        "ntadmin": ("#naAdd", "#naAddCancel"),
    }
    if key in dialogs:
        opener, closer = dialogs[key]
        click(page, opener)
        wait(page, "document.querySelector(%s).getBoundingClientRect().height>0" % json.dumps(closer))
        click(page, closer)
    elif key == "vote":
        click(page, "#voteNew")
        click(page, '#voteCreateOv [data-vdt="none"]')
        click(page, "#voteAddOpt")
        wait(page, "document.querySelector('#voteOptCount').textContent.includes('3/20') && document.querySelector('#voteQuickBox').hidden")
        click(page, "#voteCreateCancel")
    elif key == "power":
        click(page, "#pwPickBtn")
        wait(page, "document.querySelector('#pwPickBlds').children.length>0 && document.querySelector('#pwPickBtn').getAttribute('aria-expanded')==='true'")
        click(page, "#pwPickBtn")
        wait(page, "document.querySelector('#pwPickPanel').hidden")
    elif key == "fb":
        click(page, "#fbGo")
        wait(page, "document.querySelector('#toast').textContent.includes('写点反馈内容')")
    elif key == "stats":
        click(page, '#s-stats input[value="week"]')
        wait(page, "document.querySelector('#s-stats input[value=week]').checked")


def check_routes(open_page, admin):
    seed = """
    let id = JSON.parse(localStorage.zq_class_identity);
    id.is_admin = ADMIN;
    localStorage.zq_class_identity = JSON.stringify(id);
    const nativeClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.target === '_blank') { window.externalTarget = this.href; return; }
      return nativeClick.call(this);
    };
    """.replace("ADMIN", json.dumps(admin))
    page = open_page(seed=seed)
    page.set_device(1440 if admin else 390, 900 if admin else 844, 1, not admin)
    click(page, "#tabsBar [data-tab=all]")
    cards = page.evaluate("[...document.querySelectorAll('#allCards [data-card]')].map(n=>n.dataset.card)")
    assert set(("ntadmin", "stats", "stage")).issubset(cards) == admin
    if not admin:
        assert not set(("ntadmin", "stats", "stage")).intersection(cards)
    for key in cards:
        open_tool(page, key)
        if key == "knowledge":
            wait(page, "location.pathname==='/knowledge/'")
            page.evaluate("history.back()")
            wait(page, "!!document.querySelector('#tabsBar [data-tab=all]')")
        elif key == "jw":
            wait(page, "!!window.externalTarget && document.querySelector('#s-all').classList.contains('on')")
        elif key == "stage":
            wait(page, "document.querySelector('#opt2Stage')?.getBoundingClientRect().width > 0")
            page.evaluate("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}))")
        else:
            if key == "ft":
                wait(page, "!document.querySelector('#cFitOv').hidden")
                click(page, "#cFitYes")
            wait(page, "document.querySelector('#s-%s.on')?.getBoundingClientRect().width > 0" % key)
            check_tool_actions(page, key)
        if key == "file":
            click(page, "#fileClassDecks")
            wait(page, "document.querySelector('#s-ppt.on')?.getBoundingClientRect().width > 0")
            click(page, "#classDecksPrivateFiles")
            wait(page, "document.querySelector('#s-file.on')?.getBoundingClientRect().width > 0")
    assert not page.evaluate("window.jsErrors"), page.evaluate("window.jsErrors")
    page.close()
    print("PASS", "admin" if admin else "member", len(cards), ", ".join(cards), "+ file -> ppt -> file")


def check_png_sharing(open_page, output):
    seed = """
    Object.defineProperty(navigator,'userAgent',{value:navigator.userAgent+' MicroMessenger'});
    window.fileShareEnabled=true;
    window.fileShareCalls=0;
    const originalToBlob=HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob=function(callback,...args){
      return originalToBlob.call(this,blob=>{
        if(window.holdImage){window.finishImage=()=>{callback(blob);window.imageCallbackComplete=true;};}
        else callback(blob);
      },...args);
    };
    Object.defineProperty(navigator,'canShare',{value:({files})=>fileShareEnabled&&files.length===1});
    Object.defineProperty(navigator,'share',{value:async ({files})=>{
      window.fileShareCalls++;
      window.receivedFile=[files[0].name,files[0].type,files[0].size];
      if(window.shareCancelled)throw new DOMException('cancel','AbortError');
      if(window.holdFileShare)await new Promise((_,reject)=>{window.rejectFileShare=reject;});
    }});
    """
    page = open_page(seed=seed)
    page.set_device(390, 844, 1, True)
    open_tool(page, "draw")
    click(page, "#aRun")
    wait(page, "document.querySelectorAll('#aOut .rcell').length>0")
    page.evaluate("document.querySelector('#aImg').focus()")
    click(page, "#aImg")
    wait(page, "document.activeElement.id==='opt2ExpShare'")
    assert page.evaluate("['opt2ExpShare','opt2ExpClose'].every(id=>document.getElementById(id).getBoundingClientRect().height>=44)")
    screenshot(page, output, "web-wechat-export")
    click(page, "#opt2ExpShare")
    wait(page, "receivedFile[0].endsWith('.png') && receivedFile[1]==='image/png' && receivedFile[2]>0")
    page.evaluate("window.shareCancelled=true")
    click(page, "#opt2ExpShare")
    wait(page, "document.querySelector('#opt2ExpOv').style.display==='flex'")
    click(page, "#opt2ExpClose")
    wait(page, "document.activeElement.id==='aImg'")
    page.evaluate("window.fileShareEnabled=false")
    click(page, "#aImg")
    wait(page, "document.activeElement.id==='opt2ExpClose' && document.querySelector('#opt2ExpShare').hidden")
    click(page, "#opt2ExpClose")
    page.evaluate("window.fixtureIdentity=localStorage.getItem('zq_class_identity');window.fileShareEnabled=true;window.shareCancelled=false")
    click(page, "#aImg")
    wait(page, "document.activeElement.id==='opt2ExpShare'")
    page.evaluate("localStorage.setItem('zq_class_identity',JSON.stringify({...JSON.parse(fixtureIdentity),sid:'9999000101',token:'fixture-b'}))")
    click(page, "#opt2ExpShare")
    wait(page, "fileShareCalls===2 && document.querySelector('#opt2ExpOv').style.display==='none' && !document.querySelector('#opt2ExpImg').hasAttribute('src')")
    page.evaluate("localStorage.setItem('zq_class_identity',fixtureIdentity);window.holdFileShare=true")
    click(page, "#aImg")
    wait(page, "document.activeElement.id==='opt2ExpShare'")
    click(page, "#opt2ExpShare")
    page.evaluate("localStorage.removeItem('zq_class_identity');window.rejectFileShare(Error('unavailable'))")
    wait(page, "fileShareCalls===3 && !document.querySelector('#toast').textContent.includes('可长按图片保存后分享')")
    click(page, "#opt2ExpShare")
    wait(page, "fileShareCalls===3 && !document.querySelector('#opt2ExpImg').hasAttribute('src')")
    page.evaluate("localStorage.setItem('zq_class_identity',fixtureIdentity);window.holdImage=true")
    click(page, "#aImg")
    wait(page, "typeof window.finishImage==='function'")
    page.evaluate("localStorage.removeItem('zq_class_identity');window.finishImage()")
    wait(page, "imageCallbackComplete && !document.querySelector('#opt2ExpImg').hasAttribute('src') && document.querySelector('#opt2ExpOv').style.display==='none'")
    assert not page.evaluate("window.jsErrors"), page.evaluate("window.jsErrors")
    page.close()
    print("PASS PNG payload, cancellation, unsupported state, focus, account switch, expired session and delayed canvas encoding")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--shots", type=Path)
    args = parser.parse_args()
    with browser_fixture(SmokeService()) as open_page:
        deep_link = open_page()
        deep_link.evaluate("location.hash='tab=knowledge'")
        wait(deep_link, "location.pathname==='/knowledge/'")
        deep_link.evaluate("history.back()")
        wait(deep_link, "!!document.querySelector('#tabsBar [data-tab=all]')")
        click(deep_link, "#tabsBar [data-tab=all]")
        wait(deep_link, "!!document.querySelector('#s-all.on #allCards [data-card=knowledge]')")
        deep_link.close()
        print("PASS knowledge deep link with initialized navigation and a return to tools")
        check_routes(open_page, False)
        check_routes(open_page, True)
        check_png_sharing(open_page, args.shots)
