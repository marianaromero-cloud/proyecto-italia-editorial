const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const base=process.env.ITALIA_PREVIEW_URL||'http://127.0.0.1:8767';
const results=[];
async function check(name,task){await task();results.push({name,status:'APROBADO'});console.log('PASS',name);}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 try{
  for(const width of [1440,390])await check('Laminal completa y dibujo simultaneo '+width,async()=>{
   const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));await page.goto(base+'/index.html');
   const section=page.locator('[data-ink-life="coliseo"]'),svg=section.locator('svg');
   assert.equal(await section.getAttribute('data-ink-type'),'sync');
   assert.equal(await section.locator('button').count(),0);
   assert.equal(await section.getAttribute('data-ink-runs'),null);
   assert.equal(await svg.getAttribute('viewBox'),'-360 50 1460 625');
   assert.ok(await svg.locator('[data-ink-part]').count()>=25);
   assert.ok(await svg.locator('clipPath path[data-ignore=true]').count()>0);
   await svg.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('[data-ink-life="coliseo"]').dataset.inkRuns==='1');
   await page.waitForTimeout(700);
   const strokes=await svg.locator('path').evaluateAll(paths=>paths.filter(p=>p.style.strokeDashoffset&&parseFloat(p.style.strokeDasharray)>0).map(p=>({length:parseFloat(p.style.strokeDasharray),offset:Number(p.style.strokeDashoffset)})));
   assert.ok(strokes.length>150);
   const longest=strokes.reduce((a,b)=>a.length>b.length?a:b),progress=longest.offset/longest.length;
   assert.ok(progress>0&&progress<1);
   // Vivus rounds dash offsets to integer pixels, which dominates very short paths.
   assert.ok(strokes.every(stroke=>Math.abs(stroke.offset-progress*stroke.length)<=1.1),'All paths must advance together within one pixel');
   if(width===1440){
    await page.waitForFunction(()=>document.querySelector('[data-ink-life="coliseo"]').dataset.lifeReady==='true');
    assert.ok(await svg.evaluate(e=>e.getAnimations({subtree:true}).some(a=>a.playState==='running')));
    await page.waitForTimeout(4400);
    assert.equal(await svg.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
    await section.screenshot({path:path.join(__dirname,'coliseo-plaza-desktop.png')});
   }
   await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('[data-ink-life="coliseo"]').classList.contains('ink-waiting'));
   await svg.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
   await page.waitForFunction(()=>document.querySelector('[data-ink-life="coliseo"]').dataset.inkRuns==='2');
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
   assert.equal(await svg.evaluate(e=>e.getAnimations({subtree:true}).filter(a=>a.playState==='running').length),0);
   assert.ok(await svg.locator('path:not([data-ignore])').evaluateAll(paths=>paths.every(p=>!p.style.strokeDashoffset||Number(p.style.strokeDashoffset)===0)));
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(width===390)await section.screenshot({path:path.join(__dirname,'coliseo-plaza-mobile.png')});
   await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
   const issues=await page.evaluate(async()=>(await axe.run('[data-ink-life="coliseo"]')).violations.map(issue=>issue.id));
   assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);await page.close();
  });
  await check('Sin JavaScript: plaza y arquitectura completas',async()=>{
   const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});await page.goto(base+'/index.html');
   const svg=page.locator('#coliseo-tinta');assert.ok(await svg.isVisible());assert.ok(await svg.locator('[data-ink-part]').count()>=25);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.close();
  });
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'pruebas-coliseo-plaza.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));}
 console.log(results.length+'/'+results.length+' aprobados');
})().catch(error=>{console.error(error);process.exitCode=1;});
