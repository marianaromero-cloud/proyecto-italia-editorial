const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const sharp=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/sharp');
const path=require('path'),assert=require('assert/strict'),fs=require('fs');
const root=path.resolve(__dirname,'..'),results=[];
const base=process.env.ITALIA_PREVIEW_URL||'http://127.0.0.1:8767';
async function check(name,task){await task();results.push({name,status:'APROBADO'});console.log('PASS',name);}
(async()=>{
 await check('Cielo y recortes WebP locales con alfa real',async()=>{
  for(const name of ['monumento','nubes']){
   const stats=await sharp(path.join(root,'imgs/coliseo-'+name+'.webp')).stats();
   assert.equal(stats.channels[3].min,0);assert.equal(stats.channels[3].max,255);
  }
 });
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  for(const width of [320,390,768,1440])await check('Portada completa y sin overflow '+width,async()=>{
   const page=await browser.newPage({viewport:{width,height:1100},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto(base+'/index.html');
   await page.locator('[data-colosseum] img').evaluateAll(images=>Promise.all(images.map(image=>image.decode())));
   assert.equal(await page.locator('[data-colosseum] img').count(),3);
   assert.equal(await page.locator('[data-colosseum] .photo-alive').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.equal(await page.locator('.colosseum-monument').evaluate(e=>getComputedStyle(e).objectFit),'contain');
   assert.equal(await page.locator('h1').innerText(),'Italia a través del tiempo');
   await page.screenshot({path:path.join(__dirname,'portada-final-'+width+'.jpg'),quality:87});
   assert.deepEqual(errors,[]);await page.close();
  });
  await check('Capas con desplazamientos distintos, scroll y reposo sin bucle',async()=>{
   const page=await browser.newPage({viewport:{width:1440,height:1100}});
   await page.goto(base+'/index.html');await page.locator('[data-colosseum]').scrollIntoViewIfNeeded();
   const scene=page.locator('[data-colosseum]');
   const box=await scene.boundingBox();
   await page.mouse.move(box.x+box.width*.8,box.y+box.height*.4);await page.waitForTimeout(350);
   const transforms=await scene.locator('img').evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).transform));
   assert.equal(new Set(transforms).size,3);
   const before=await page.locator('.colosseum-clouds').evaluate(e=>e.style.transform);
   await page.evaluate(()=>scrollBy({top:120,behavior:'instant'}));await page.waitForTimeout(350);
   assert.notEqual(await page.locator('.colosseum-clouds').evaluate(e=>e.style.transform),before);
   const idle=await scene.locator('img').evaluateAll(nodes=>nodes.map(node=>node.style.transform));
   await page.waitForTimeout(300);assert.deepEqual(await scene.locator('img').evaluateAll(nodes=>nodes.map(node=>node.style.transform)),idle);
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(80);
   assert.ok(await scene.locator('img').evaluateAll(nodes=>nodes.every(node=>!node.style.transform)));
   await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
   const violations=await page.evaluate(async()=>(await axe.run('.hero-history')).violations.map(v=>v.id));assert.deepEqual(violations,[]);
   await page.close();
  });
  await check('Sin JavaScript: escena completa y textos conservados',async()=>{
   const page=await browser.newPage({javaScriptEnabled:false});await page.goto(base+'/index.html');
   const images=await page.locator('[data-colosseum] img').evaluateAll(nodes=>Promise.all(nodes.map(node=>node.decode().then(()=>node.naturalWidth>0))));
   assert.ok(images.every(Boolean));assert.equal(await page.locator('h1').innerText(),'Italia a través del tiempo');await page.close();
  });
  await check('Si falla el recorte se conserva una fotografía',async()=>{
   const page=await browser.newPage();await page.route(/coliseo-monumento(?:-640)?\.webp/,route=>route.abort());
   await page.goto(base+'/index.html');await page.waitForFunction(()=>document.querySelector('[data-colosseum]').classList.contains('colosseum-fallback'));
   await page.locator('.colosseum-monument').evaluate(image=>image.decode());
   assert.match(await page.locator('.colosseum-monument').getAttribute('src'),/roma.webp$/);await page.close();
  });
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'pruebas-portada-coliseo.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));}
 console.log(results.length+'/'+results.length+' aprobados');
})().catch(error=>{console.error(error);process.exitCode=1;});
