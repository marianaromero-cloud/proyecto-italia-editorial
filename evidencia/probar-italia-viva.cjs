const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const server=http.createServer((req,res)=>{
  const file=path.resolve(root,'.'+decodeURIComponent(req.url.split('?')[0]));
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  fs.readFile(file,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.svg')?'image/svg+xml':file.endsWith('.webp')?'image/webp':'application/octet-stream');res.end(data);});
});
const results=[];
async function check(name,task){try{await task();results.push({name,status:'APROBADO'});console.log('PASS',name);}catch(error){results.push({name,status:'FALLIDO',error:error.message});console.log('FAIL',name,error.message);}}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'msedge',headless:true});
 const pages=['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html'];
 const errors=[],requests=[];
 const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.on('pageerror',error=>errors.push(error.message));
 page.on('response',response=>{if(response.status()>=400)requests.push(response.status()+' '+response.url());});
 try{
  for(const file of pages){
   await page.goto(base+'/'+file);
   for(const width of [1440,1024,768,390,320])await check(file+' responsive '+width,async()=>{
    await page.setViewportSize({width,height:1000});
    await page.waitForTimeout(80);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1),'Desborde horizontal');
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.evaluate(()=>getComputedStyle(document.body).backgroundColor),'rgb(238, 233, 221)');
   });
   await check(file+' accesibilidad WCAG AA',async()=>{
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
    assert.deepEqual(violations,[]);
    await page.emulateMedia({reducedMotion:'no-preference'});
   });
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.goto(base+'/index.html');
  await check('Coliseo: trazos, repeticion y fin con movimiento reducido',async()=>{
   await page.locator('[data-ink]').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('[data-ink]').dataset.inkReady==='true');
   await page.getByRole('button',{name:'Volver a dibujar'}).click();
   const paths=await page.locator('[data-ink] path').count();assert.ok(paths>100);
   assert.ok(await page.locator('[data-ink] path').first().evaluate(e=>Number(e.style.strokeDashoffset)!==0));
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.getByRole('button',{name:'Volver a dibujar'}).waitFor({state:'hidden'});
   await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('Fondo WebGL: carga local, pausa, reanudacion y salida de vista',async()=>{
   const section=page.locator('[data-ambiente]');await section.scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('[data-ambiente]').dataset.ambientReady==='true');
   assert.equal(await section.locator('canvas').count(),1);
   await page.getByRole('button',{name:'Pausar fondo'}).click();assert.equal(await section.locator('canvas').count(),0);
   await page.getByRole('button',{name:'Activar fondo'}).click();
   await page.waitForFunction(()=>document.querySelector('[data-ambiente]').dataset.ambientReady==='true');
   await page.screenshot({path:path.join(__dirname,'viva-historia-desktop.jpg'),quality:85});
   await page.evaluate(()=>scrollTo(0,0));
   await page.waitForFunction(()=>document.querySelector('[data-ambiente]').dataset.ambientReady==='false');
  });
  await page.goto(base+'/html/pagina1.html');
  await check('Venecia: shader liquido, dia/noche, cambios rapidos y fin de animacion',async()=>{
   await page.locator('[data-liquid]').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('[data-liquid-stage]').dataset.liquidReady==='true');
   await page.locator('[data-liquid-time="1"]').click();
   await page.waitForFunction(()=>document.querySelector('[data-liquid-stage]').dataset.liquidAnimating==='true');
   assert.equal(await page.locator('[data-liquid-stage] canvas').count(),1);
   await page.waitForTimeout(450);
   await page.screenshot({path:path.join(__dirname,'viva-venecia-transicion.jpg'),quality:85});
   await page.locator('[data-liquid-time="0"]').click();await page.locator('[data-liquid-time="1"]').click();
   await page.waitForFunction(()=>document.querySelector('[data-liquid-stage]').dataset.liquidAnimating==='false');
   assert.equal(await page.locator('[data-liquid-time="1"]').getAttribute('aria-pressed'),'true');
   assert.match(await page.locator('[data-liquid-stage] img').getAttribute('src'),/noche/);
   await page.screenshot({path:path.join(__dirname,'viva-venecia-noche.jpg'),quality:85});
  });
  await check('Postales: profundidad por capas, noche y teclado',async()=>{
   await page.locator('[data-postales]').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelector('[data-postales]').dataset.depthReady==='true');
   const postal=page.locator('.postal-depth').first();const box=await postal.boundingBox();
   await page.mouse.move(box.x+box.width*.7,box.y+box.height*.4);await page.waitForTimeout(400);
   assert.notEqual(await postal.locator('.atropos-rotate').evaluate(e=>getComputedStyle(e).transform),'none');
   assert.ok(await postal.locator('[data-atropos-offset]').count()>3);
   await page.locator('[data-postal-time="night"]').focus();await page.keyboard.press('Enter');
   assert.equal(await page.locator('[data-postal-time="night"]').getAttribute('aria-pressed'),'true');
   await page.waitForTimeout(700);await page.screenshot({path:path.join(__dirname,'viva-postales-desktop.jpg'),quality:85});
   await page.emulateMedia({reducedMotion:'reduce'});
   await page.waitForTimeout(100);
   assert.ok(['none','matrix(1, 0, 0, 1, 0, 0)'].includes(await postal.locator('.atropos-rotate').evaluate(e=>getComputedStyle(e).transform)));
   await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('Mapa y galeria mantienen seleccion y fotografias',async()=>{
   await page.locator('[data-mapa]').scrollIntoViewIfNeeded();
   const button=page.getByRole('button',{name:'Norte',exact:true});await button.click();
   assert.ok(await page.locator('.gallery-thumb').count()>1);
   assert.match(await page.locator('.mapa-italia__titulo').textContent(),/Norte/);
  });
  await page.goto(base+'/html/pagina2.html');
  await check('Recetas: anotaciones contextuales y cuatro platos sin desbordes',async()=>{
   await page.locator('#platos').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>document.querySelectorAll('.rough-annotation').length>0);
   for(const [i,name] of ['Risotto','Lasagna','Pizza napolitana','Arancini'].entries()){
    await page.getByRole('button',{name:'Ver '+name,exact:true}).click();
    await page.waitForFunction(name=>document.querySelector('.carousel-item.active h3').textContent===name&&document.querySelector('#platosCarousel').dataset.transition==='idle',name);
    await page.waitForTimeout(30);
    assert.ok(await page.locator('.carousel-item.active .rough-annotation').count()>0);
    assert.equal(await page.locator('.carousel-item:not(.active) .rough-annotation').count(),0);
    assert.equal(await page.locator('.carousel-item.active .dish-recipe strong').count(),2);
   }
   await page.setViewportSize({width:390,height:1000});await page.locator('#platos').scrollIntoViewIfNeeded();
   await page.waitForTimeout(600);await page.screenshot({path:path.join(__dirname,'viva-recetas-mobile.jpg'),quality:85});
  });
  await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/html/pagina3.html');
  await check('Torre: construccion, fechas, capitulos y giro manual',async()=>{
   await page.locator('[data-pisa]').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-pisa]').dataset.pisaReady==='true');
   const top=await page.locator('.pisa-scrolly').evaluate(e=>e.getBoundingClientRect().top+scrollY);
   const height=await page.locator('.pisa-scrolly').evaluate(e=>e.clientHeight);
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top);await page.waitForTimeout(100);
   const first=await page.locator('.pisa').innerHTML();
   assert.equal(await page.locator('[data-pisa-year]').textContent(),'1173');
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top+(height-1000)*.55);await page.waitForTimeout(150);
   assert.notEqual(await page.locator('.pisa').innerHTML(),first);
   assert.ok(Number(await page.locator('[data-pisa-year]').textContent())>1173);
   await page.screenshot({path:path.join(__dirname,'viva-torre-desktop.jpg'),quality:85});
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),top+height-1000);await page.waitForTimeout(150);
   assert.equal(await page.locator('[data-pisa-year]').textContent(),'2001');
   const before=await page.locator('.pisa').innerHTML();await page.getByRole('button',{name:'Girar la torre a la derecha'}).click();
   assert.notEqual(await page.locator('.pisa').innerHTML(),before);
   await page.setViewportSize({width:390,height:844});
   await page.locator('[data-pisa]').scrollIntoViewIfNeeded();
   const middle=await page.locator('.pisa-scrolly').evaluate(e=>e.getBoundingClientRect().top+scrollY+(e.clientHeight-innerHeight)*.5);
   await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),middle);await page.waitForTimeout(100);
   assert.ok(await page.locator('.pisa-mobile-caption h3').isVisible());
   await page.screenshot({path:path.join(__dirname,'viva-torre-mobile.jpg'),quality:85});
   await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(100);
   assert.equal(await page.locator('[data-pisa-year]').textContent(),'2001');
   assert.equal(await page.locator('.pisa-chapter:visible').count(),5);
   await page.emulateMedia({reducedMotion:'no-preference'});
  });
  await check('Cultura: paisaje dibujado y control de repeticion',async()=>{
   await page.locator('[data-ink]').scrollIntoViewIfNeeded();await page.waitForFunction(()=>document.querySelector('[data-ink]').dataset.inkReady==='true');
   await page.getByRole('button',{name:'Volver a dibujar'}).click();assert.ok(await page.locator('#toscana-tinta path').count()>20);
  });
  const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
  const plain=await nojs.newPage();
  for(const file of pages)await check(file+' contenido sin JavaScript',async()=>{
   await plain.goto(base+'/'+file);
   assert.equal(await plain.locator('h1:visible').count(),1);
   assert.ok(await plain.locator('#menuPrincipal').isVisible());
   assert.ok(await plain.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(file==='index.html')assert.ok(await plain.locator('#coliseo-tinta path').count()>100);
   if(file.endsWith('1.html'))assert.equal(await plain.locator('.postal-depth:visible').count(),3);
   if(file.endsWith('2.html'))assert.equal(await plain.locator('.carousel-item:visible').count(),4);
   if(file.endsWith('3.html'))assert.equal(await plain.locator('.pisa-chapter:visible').count(),5);
  });
  await nojs.close();
  await check('Fallo de librerias: imagenes, postales y torre conservan contenido',async()=>{
   const fallback=await browser.newPage({viewport:{width:390,height:844}});
   await fallback.route('**/vendor/three-0.134.min.js',route=>route.abort());
   await fallback.route('**/vendor/atropos-2.0.2.min.js',route=>route.abort());
   await fallback.route('**/vendor/zdog-1.1.3.min.js',route=>route.abort());
   await fallback.goto(base+'/html/pagina1.html');await fallback.locator('[data-liquid]').scrollIntoViewIfNeeded();
   await fallback.locator('[data-liquid-time="1"]').click();
   assert.match(await fallback.locator('[data-liquid-stage] img').getAttribute('src'),/noche/);
   await fallback.goto(base+'/html/pagina3.html');await fallback.locator('[data-pisa]').scrollIntoViewIfNeeded();
   await fallback.waitForTimeout(200);assert.ok(await fallback.locator('[data-pisa-fallback]').isVisible());
   assert.equal(await fallback.locator('.pisa-chapter:visible').count(),5);
   await fallback.close();
  });
  await check('Sin errores JavaScript ni recursos HTTP faltantes',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(requests,[]);});
 }finally{
  await browser.close();server.close();
  fs.writeFileSync(path.join(__dirname,'pruebas-italia-viva.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));
  console.log(results.filter(r=>r.status==='APROBADO').length+'/'+results.length+' aprobados');
  if(results.some(r=>r.status==='FALLIDO'))process.exitCode=1;
 }
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
