const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('assert/strict'),path=require('path'),fs=require('fs');
const base=process.env.ITALIA_PREVIEW_URL||'http://127.0.0.1:8767',results=[];
async function check(name,task){await task();results.push({name,status:'APROBADO'});console.log('PASS',name);}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const [width,height] of [[320,640],[390,844],[768,1000],[1440,1000]])await check('Vista aerea y descenso '+width,async()=>{
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(base+'/index.html');
   const scene=page.locator('[data-colosseum]'),view=scene.locator('[data-colosseum-view]');
   await scene.locator('img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
   await page.waitForTimeout(1400);
   assert.match(await view.evaluate(image=>image.currentSrc),width<576?/aerea-movil/:/aerea(?:-960)?\.webp/);
   assert.equal(await scene.locator('h1').count(),1);
   assert.ok(await scene.getByText('Recreación artística · Roma antigua',{exact:true}).isVisible());
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const initial=await view.boundingBox();
   if(width===390||width===1440)await page.screenshot({path:path.join(__dirname,'roma-aerea-'+width+'-inicio.jpg'),quality:86});
   const info=await page.locator('[data-colosseum-journey]').evaluate(e=>{const scene=e.firstElementChild;return{top:e.getBoundingClientRect().top+scrollY,distance:e.clientHeight-scene.clientHeight,pin:parseFloat(getComputedStyle(scene).top)};});
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),info.top-info.pin+info.distance*.55);
   await page.waitForFunction(()=>Number(document.querySelector('[data-colosseum]').dataset.viewProgress)>.6);
   await page.waitForTimeout(500);
   const middle=await view.boundingBox();assert.ok(middle.width>initial.width*1.25);
   const fixed=await scene.boundingBox();assert.ok(Math.abs(fixed.y-info.pin)<2);
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),info.top-info.pin+info.distance*.95);
   await page.waitForFunction(()=>document.querySelector('[data-colosseum]').dataset.viewProgress==='1.000');
   const near=await view.boundingBox();assert.ok(near.width>middle.width);
   const stable=await view.getAttribute('style');await page.waitForTimeout(180);assert.equal(await view.getAttribute('style'),stable);
   if(width===390||width===1440)await page.screenshot({path:path.join(__dirname,'roma-aerea-'+width+'-descenso.jpg'),quality:86});
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
   assert.equal(await scene.evaluate(e=>getComputedStyle(e).position),'relative');
   assert.equal(await view.evaluate(e=>getComputedStyle(e).transform),'none');
   await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
   const issues=await page.evaluate(async()=>(await axe.run('.hero-history')).violations.map(issue=>issue.id));
   assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);await page.close();
  });
  await check('Sin JavaScript: recreacion, titulo y enlace visibles',async()=>{
   const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});await page.goto(base+'/index.html');
   await page.locator('[data-colosseum-view]').evaluate(e=>e.decode());
   assert.equal(await page.locator('h1').innerText(),'Italia a través del tiempo');
   assert.ok(await page.getByRole('link',{name:/^Descubrir su historia/}).isVisible());
   assert.equal(await page.locator('.colosseum-intro a').getAttribute('href'),'#linea-historica');await page.close();
  });
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'pruebas-vista-aerea-coliseo.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));}
 console.log(results.length+'/'+results.length+' aprobados');
})().catch(error=>{console.error(error);process.exitCode=1;});
