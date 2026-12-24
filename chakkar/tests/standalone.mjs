// Run against the local static server with Playwright and its WebKit browser.
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
const {webkit,devices}=createRequire(import.meta.url)('playwright');
const browser=await webkit.launch();
const errors=[];
try{
  for(const [width,height] of [[844,390],[1194,834]]){
    const tablet=width>950;
    const page=await browser.newPage({
      ...devices[tablet?'iPad Pro 11 landscape':'iPhone 14 Pro landscape'],
      isMobile:true,hasTouch:true,deviceScaleFactor:tablet?2:3,
      viewport:{width,height},serviceWorkers:'block'
    });
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&/WebGL|GL_INVALID|shader|frame interrupted/i.test(m.text()))errors.push(m.text())});
    await page.addInitScript(()=>{
      Object.defineProperty(navigator,'standalone',{value:true});
      window.AudioContext=window.webkitAudioContext=undefined;
      window.__auto=true;
    });
    await page.goto('http://127.0.0.1:8765/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!window.chakkar);
    const tap=selector=>page.locator(selector).tap();
    const state=()=>page.evaluate(()=>{
      const {G}=window.chakkar;
      return [G.t,G.me.prog,G.me.x,G.me.z];
    });
    await tap('#profile');await tap('#fpsToggle');await tap('#settingsPane .done');
    if(tablet){await tap('#circuitButton');await tap('#tracks [data-i="5"]')}
    await tap('#solo');
    await page.waitForFunction(()=>chakkar.G.me?.vf>16&&/\d+ FPS/.test(document.querySelector('#fps').textContent));
    for(const viewport of [{width:height,height:width},{width,height}]){
      await page.setViewportSize(viewport);
      await page.waitForFunction(()=>{const c=chakkar.R.domElement;return Math.abs(c.width/c.height-innerWidth/innerHeight)<.01});
      assert.ok(await page.evaluate(()=>{const c=chakkar.R.domElement;return c.width*c.height<=1200000}));
    }
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
    const before=await state();
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    await page.waitForSelector('#resume');
    await page.waitForTimeout(250);
    assert.deepEqual(await state(),before,'Returning to a solo race must wait for Keep racing');
    await tap('#resume');
    await page.waitForFunction(t=>chakkar.G.t>t+.2,before[0]);
    for(let i=0;i<2;i++){
      await page.evaluate(()=>{
        window.loss=chakkar.R.getContext().getExtension('WEBGL_lose_context');
        if(!window.loss)throw Error('Use a WebGL test browser supporting WEBGL_lose_context');
        window.loss.loseContext();
      });
      await page.waitForSelector('#displayNotice');
      const frozen=await state();
      await page.waitForTimeout(330);
      assert.deepEqual(await state(),frozen,'Losing graphics must halt the simulation');
      await page.evaluate(()=>window.loss.restoreContext());
      await page.waitForSelector('#displayNotice',{state:'hidden'});
      await page.waitForSelector('#resume');
      assert.deepEqual(await state(),frozen,'Do not resume in the background');
      const overflow=await page.evaluate(()=>{
        const panel=document.querySelector('#pause');
        return [panel.scrollWidth-panel.clientWidth,panel.scrollHeight-panel.clientHeight];
      });
      assert.ok(overflow.every(px=>px<=1),'All pause controls should fit the display at '+width+', overflow '+overflow);
      await tap('#resume');
      await page.waitForFunction(t=>chakkar.G.t>t+.25,frozen[0]);
      // Read pixels before the drawing buffer is presented and discarded.
      const visible=await page.evaluate(()=>{
        const {R,draw}=chakkar,gl=R.getContext(),colours=new Set(),pixel=new Uint8Array(4);
        draw(0);
        for(let x=1;x<6;x++)for(let y=1;y<6;y++){
          gl.readPixels(gl.drawingBufferWidth*x/6,gl.drawingBufferHeight*y/6,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
          colours.add(pixel.join(','));
        }
        return colours.size;
      });
      assert.ok(visible>4,'The restored race must render more than a flat background');
    }
    await tap('#pbtn');await tap('#pauseFps');await tap('#resume');
    assert.ok(await page.locator('#fps').isHidden());
    await tap('#pbtn');await tap('#pquit');
    await page.waitForSelector('#solo');
    assert.deepEqual(errors,[]);
    console.log('PASS',width,height,'FPS, rotation, background, two graphics interruptions, restored pixels, resume and quit');
    await page.close();
  }
}finally{await browser.close()}
