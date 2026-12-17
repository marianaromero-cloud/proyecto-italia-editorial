const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const sharp=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/sharp');
const assert=require('assert/strict'),fs=require('fs'),path=require('path');
const base=process.env.ITALIA_PREVIEW_URL||'http://127.0.0.1:8767',results=[];
async function check(name,task){await task();results.push({name,status:'APROBADO'});console.log('PASS',name);}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  await check('Terreno y vegetacion con transparencia real',async()=>{
   for(const name of ['parque','primer-plano']){
    const stats=await sharp(path.join(__dirname,'../imgs/coliseo-'+name+'.webp')).stats();
    assert.equal(stats.channels[3].min,0);assert.ok(stats.channels[3].max>=250);
   }
  });
  for(const [width,height] of [[320,640],[390,844],[768,1000],[1440,1000]])await check('Escena por scroll '+width+'x'+height,async()=>{
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.on('pageerror',error=>errors.push(error.message));
   await page.goto(base+'/index.html');
   const scene=page.locator('[data-colosseum]');
   await scene.locator('img').evaluateAll(nodes=>Promise.all(nodes.map(node=>node.decode())));
   await page.waitForTimeout(1100);
   assert.equal(await scene.locator('img').count(),6);
   assert.equal(await scene.locator('h1').count(),1);
   assert.match(await scene.locator('h1').innerText(),/Italia a través/);
   assert.equal(await page.locator('.history-heading').count(),0);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   const box=await scene.boundingBox(),title=await scene.locator('h1').boundingBox();
   const cta=await scene.getByRole('link',{name:'Descubrir su historia'}).boundingBox();
   assert.ok(title.x>=box.x&&title.x+title.width<=box.x+box.width+1);
   assert.ok(title.y>=box.y&&title.y+title.height<=box.y+box.height);
   assert.ok(cta.y+cta.height<=box.y+box.height&&cta.y>=box.y);
   await page.screenshot({path:path.join(__dirname,'coliseo-escena-'+width+'-inicio.jpg'),quality:86});
   const info=await page.locator('[data-colosseum-journey]').evaluate(e=>{
    const s=e.querySelector('[data-colosseum]');return{top:e.getBoundingClientRect().top+scrollY,distance:e.clientHeight-s.clientHeight,pin:parseFloat(getComputedStyle(s).top)};
   });
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),info.top-info.pin+info.distance*.5);
   await page.waitForTimeout(100);
   assert.ok(Number(await scene.getAttribute('data-view-progress'))>.45);
   const fixed=await scene.boundingBox();assert.ok(Math.abs(fixed.y-info.pin)<2);
   const styles=await scene.locator('.colosseum-layer').evaluateAll(nodes=>nodes.map(node=>node.style.transform));
   assert.ok(new Set(styles).size>=5);
   const before=await scene.locator('.colosseum-monument').getAttribute('style');
   await page.mouse.move(fixed.x+fixed.width*.7,fixed.y+fixed.height*.4);await page.waitForTimeout(80);
   assert.equal(await scene.locator('.colosseum-monument').getAttribute('style'),before,'Pointer must not drive the camera');
   assert.ok(await scene.locator('.colosseum-clouds-front').evaluate(e=>Number(getComputedStyle(e).zIndex)>Number(getComputedStyle(document.querySelector('.colosseum-title')).zIndex)));
   await page.screenshot({path:path.join(__dirname,'coliseo-escena-'+width+'-medio.jpg'),quality:86});
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),info.top-info.pin+info.distance*.8);await page.waitForTimeout(80);
   assert.notEqual(await scene.locator('.colosseum-monument').getAttribute('style'),before);
   const later=await scene.boundingBox();assert.ok(Math.abs(later.y-fixed.y)<2);
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
   assert.equal(await scene.evaluate(e=>getComputedStyle(e).position),'relative');
   assert.ok(await scene.locator('.colosseum-layer').evaluateAll(nodes=>nodes.every(node=>!node.style.transform)));
   await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
   const issues=await page.evaluate(async()=>(await axe.run('.hero-history')).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
   assert.deepEqual(issues,[]);assert.deepEqual(errors,[]);await page.close();
  });
  await check('Sin JavaScript: titulo, texto y capas disponibles',async()=>{
   const page=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}});
   await page.goto(base+'/index.html');const scene=page.locator('[data-colosseum]');
   await scene.locator('img').evaluateAll(nodes=>Promise.all(nodes.map(node=>node.decode())));
   assert.equal(await scene.locator('h1').innerText(),'Italia a través del tiempo');
   assert.ok(await scene.getByRole('link',{name:'Descubrir su historia'}).isVisible());
   assert.equal(await page.locator('[data-colosseum-journey]').evaluate(e=>getComputedStyle(e).height===getComputedStyle(e.firstElementChild).height),true);
   await page.close();
  });
 }finally{await browser.close();fs.writeFileSync(path.join(__dirname,'pruebas-escena-coliseo.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));}
 console.log(results.length+'/'+results.length+' aprobados');
})().catch(error=>{console.error(error);process.exitCode=1;});
