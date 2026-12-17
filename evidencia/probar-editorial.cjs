const { chromium } = require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const out = __dirname;
const results = [];
const mime = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'};
const server = http.createServer((req, res) => {
  const name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const target = path.resolve(root, '.'+name+(name.endsWith('/')?'index.html':''));
  if (!target.startsWith(root+path.sep)) { res.writeHead(403).end(); return; }
  fs.readFile(target, (err, data) => {
    if (err) { res.writeHead(404).end(); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(target)]||'application/octet-stream'}); res.end(data);
  });
});
const pages = ['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html'];
async function check(name, fn) {
  try { await fn(); results.push({name,status:'APROBADO'}); console.log('PASS',name); }
  catch (error) { results.push({name,status:'FALLIDO',error:error.message}); console.log('FAIL',name,error.message); }
}
(async () => {
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const base = 'http://127.0.0.1:'+server.address().port;
  const browser = await chromium.launch({headless:true,channel:'msedge'});
  try {
    const context = await browser.newContext();
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('response', response => { if (response.status()>=400) errors.push(response.status()+' '+response.url()); });
    for (const [i, file] of pages.entries()) {
      for (const width of [1440,1024,768,390,320]) {
        await check(`P${i+1}: responsive ${width}px, imágenes y fondo crema`, async () => {
          await page.setViewportSize({width,height:900});
          await page.goto(base+'/proyecto-italia-editorial/'+file);
          await page.evaluate(() => document.fonts.ready);
          // Trigger every lazy image and reveal as a reader scrolls through the page.
          await page.evaluate(async () => { for (let y=0;y<document.body.scrollHeight;y+=500) { window.scrollTo(0,y); await new Promise(r=>requestAnimationFrame(r)); } });
          await page.locator('footer').scrollIntoViewIfNeeded();
          await page.waitForFunction(() => [...document.images].filter(img=>!img.hidden).every(img=>img.complete));
          const state = await page.evaluate(() => ({ overflow:document.documentElement.scrollWidth-innerWidth, broken:[...document.images].filter(img=>!img.hidden && !img.naturalWidth).map(img=>img.src), color:getComputedStyle(document.body).backgroundColor }));
          assert.ok(state.overflow<=1,JSON.stringify(state)); assert.deepEqual(state.broken,[]); assert.equal(state.color,'rgb(238, 233, 221)');
          if(width>=1024 && i===0 && await page.locator('.hero-strip').count()) {
            const clear = await page.evaluate(()=>{const strip=document.querySelector('.hero-strip').getBoundingClientRect();const button=document.querySelector('.hero .btn').getBoundingClientRect();return strip.top>=button.bottom+15;});
            assert.ok(clear,'La imagen secundaria no puede cubrir el botón de portada');
          }
          if (width===1440 || width===390) {
            // Disable only entrance transitions for a stable full-page evidence capture.
            await page.addStyleTag({content:'.reveal{opacity:1!important;transform:none!important;transition:none!important}'});
            await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
            await page.locator('.hero').screenshot({path:path.join(out,`hero-${i+1}-${width}.jpg`),quality:85,animations:'disabled'});
            await page.screenshot({path:path.join(out,`pagina-${i+1}-${width}.jpg`),fullPage:true,quality:78});
          }
        });
      }
      await check(`P${i+1}: axe WCAG AA y orden de encabezados`,async () => {
        await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
        const audit = await page.evaluate(async () => (await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
        assert.deepEqual(audit,[]);
      });
    }
    for (const file of ['html/pagina1.html']) {
      const city = file.includes('pagina1');
      await check(`${city?'Ciudades':'Gastronomía'}: filtros, reinicio y selección de lugar`,async () => {
        await page.setViewportSize({width:1440,height:1000});
        await page.goto(base+'/proyecto-italia-editorial/'+file);
        assert.equal(await page.locator('.jsvmap-marker').count(),city?6:4);
        await page.getByRole('button',{name:'Norte',exact:true}).first().click();
        assert.equal(await page.locator('.jsvmap-marker:visible').count(),city?2:1);
        assert.equal(await page.locator('.jsvmap-marker-label:visible').count(),city?2:1);
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Norte');
        await page.getByRole('group',{name:'Mapa interactivo de Italia'}).getByRole('button',{name:city?'Milán':'Turín',exact:true}).click();
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),city?'Milán':'Turín');
        await page.getByRole('group',{name:'Filtrar por zona'}).getByRole('button',{name:'Islas',exact:true}).click();
        assert.equal(await page.locator('.jsvmap-marker:visible').count(),1);
        const marker=page.locator('.jsvmap-marker:visible'); await marker.focus(); await page.keyboard.press('Enter');
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),city?'Palermo':'Sicilia');
        await page.getByRole('button',{name:'Todas',exact:true}).click();
        assert.equal(await page.locator('.jsvmap-marker:visible').count(),city?6:4);
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Italia');
        await page.locator('.jsvmap-marker').first().click();
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),city?'Milán':'Turín');
        await page.locator('.jsvmap-region[data-code="IT-82"]').click();
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Islas');
      });
      await check(`${city?'Ciudades':'Gastronomía'}: regiones por teclado y selección repetida`,async () => {
        const region=page.locator('.map-filter[data-filter="sur"]'); await region.focus(); await page.keyboard.press('Space');
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Sur');
        assert.equal(await page.locator('.jsvmap-marker:visible').count(),1);
        for (const zone of ['norte','centro','islas','sur','all']) await page.locator(`.map-filter[data-filter="${zone}"]`).click();
        assert.equal(await page.locator('.map-filter[aria-pressed="true"]').count(),1);
        assert.equal(await page.locator('.jsvmap-marker:visible').count(),city?6:4);
      });
      await check(`${city?'Ciudades':'Gastronomía'}: fotos contextuales y navegación sin opciones duplicadas`,async () => {
        assert.equal(await page.locator('.map-places,.place-button').count(),0);
        assert.equal(await page.locator('.region-list:visible').count(),0);
        const regions={norte:'milan',centro:'florencia',sur:'napoles',islas:'palermo',all:'costa'};
        for(const [region,photo] of Object.entries(regions)){
          await page.locator(`.map-filter[data-filter="${region}"]`).click();
          assert.ok((await page.locator('.map-detail__image').getAttribute('src')).endsWith('/'+photo+'.webp'));
          await page.waitForFunction(()=>{const img=document.querySelector('.map-detail__image');return img.complete&&img.naturalWidth>0;});
        }
        const pictures=city?{ 'Milán':'milan',Venecia:'venecia',Florencia:'florencia',Roma:'roma','Nápoles':'napoles',Palermo:'palermo' }:{ 'Turín':'turin',Roma:'roma','Nápoles':'napoles',Sicilia:'palermo' };
        for(const [name,photo] of Object.entries(pictures)){
          const marker=page.getByRole('group',{name:'Mapa interactivo de Italia'}).getByRole('button',{name,exact:true});
          await marker.click();
          assert.equal(await page.locator('.mapa-italia__titulo').textContent(),name);
          assert.ok((await page.locator('.map-detail__image').getAttribute('src')).endsWith('/'+photo+'.webp'));
          await page.waitForFunction(()=>{const img=document.querySelector('.map-detail__image');return img.complete&&img.naturalWidth>0;});
        }
        for(const width of [1440,390]){
          await page.setViewportSize({width,height:900});
          await page.waitForFunction(()=>{const host=document.querySelector('.vector-map');const svg=host.querySelector('svg');return svg&&Math.abs(svg.getBoundingClientRect().width-host.clientWidth)<2;});
          await page.locator('.map-filter[data-filter="sur"]').click();
          await page.locator('.mapa-italia').scrollIntoViewIfNeeded();
          await page.addStyleTag({content:'html{scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important;transition:none!important}'});
          await page.waitForFunction(()=>{const img=document.querySelector('.map-detail__image');return img.complete&&img.naturalWidth>0;});
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1));
          await page.locator('.mapa-italia').locator('..').locator('..').screenshot({path:path.join(out,`mapa-fotos-${city?'ciudades':'gastronomia'}-${width}.jpg`),quality:85,animations:'disabled'});
        }
        await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
        const audit=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
        assert.deepEqual(audit,[]);
      });
    }
    await check('Galería: zonas, miniaturas y controles mantienen el contexto',async()=>{
      await page.setViewportSize({width:1440,height:1000});
      await page.goto(base+'/proyecto-italia-editorial/html/pagina1.html');
      for(const zone of ['norte','centro','sur','islas']){
        await page.locator(`.map-filter[data-filter="${zone}"]`).click();
        const heading=await page.locator('.mapa-italia__titulo').textContent();
        const thumbs=page.locator('.gallery-thumb'); const total=await thumbs.count();
        assert.ok(total>=2);
        const source=await thumbs.last().locator('img').getAttribute('src');
        await thumbs.last().click();
        assert.equal(await page.locator('.map-detail__image').getAttribute('src'),source);
        assert.equal(await page.locator('.map-gallery__count').textContent(),total+' / '+total);
        await page.getByRole('button',{name:'Fotografía siguiente',exact:true}).click();
        assert.equal(await page.locator('.map-gallery__count').textContent(),'1 / '+total);
        await page.getByRole('button',{name:'Fotografía anterior',exact:true}).click();
        assert.equal(await page.locator('.map-gallery__count').textContent(),total+' / '+total);
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.locator('.map-gallery__count').textContent(),'1 / '+total);
        assert.equal(await page.locator('.mapa-italia__titulo').textContent(),heading);
      }
    });
    await check('Galería: dos vistas reales para cada ciudad y reinicio al cambiar',async()=>{
      await page.locator('.map-filter[data-filter="all"]').click();
      const names={'Milán':'milan',Venecia:'venecia',Florencia:'florencia',Roma:'roma','Nápoles':'napoles',Palermo:'palermo'};
      for(const [name,slug] of Object.entries(names)){
        await page.getByRole('group',{name:'Mapa interactivo de Italia'}).getByRole('button',{name,exact:true}).click();
        assert.equal(await page.locator('.gallery-thumb').count(),2);
        assert.equal(await page.locator('.map-gallery__count').textContent(),'1 / 2');
        await page.locator('.gallery-thumb').last().click();
        assert.ok((await page.locator('.map-detail__image').getAttribute('src')).endsWith('/'+slug+'-galeria.webp'));
        await page.waitForFunction(()=>{const image=document.querySelector('.map-detail__image');return image.complete&&image.naturalWidth>0;});
      }
    });
    await check('Galería: inclinación 3D, retorno y versión móvil con movimiento reducido',async()=>{
      await page.locator('.map-gallery__stage').scrollIntoViewIfNeeded();
      const box=await page.locator('.map-gallery__stage').boundingBox();
      await page.mouse.move(box.x+box.width*.8,box.y+box.height*.3);
      await page.waitForFunction(()=>document.querySelector('.map-gallery__frame').style.getPropertyValue('--tilt-y')!=='');
      assert.notEqual(await page.locator('.map-gallery__frame').evaluate(el=>getComputedStyle(el).transform),'none');
      await page.mouse.move(0,0);
      assert.equal(await page.locator('.map-gallery__frame').evaluate(el=>el.style.getPropertyValue('--tilt-y')),'');
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.setViewportSize({width:390,height:900});
      assert.equal(await page.locator('.map-gallery__frame').evaluate(el=>getComputedStyle(el).transform),'none');
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1));
      await page.locator('.map-gallery').screenshot({path:path.join(out,'galeria-ciudades-390.jpg'),quality:85,animations:'disabled'});
      await page.setViewportSize({width:1440,height:1000});
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.locator('.map-gallery').screenshot({path:path.join(out,'galeria-ciudades-1440.jpg'),quality:85,animations:'disabled'});
      await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
      const audit=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
      assert.deepEqual(audit,[]);
    });
    await check('Menú móvil: abrir, Escape, foco y navegación entre páginas',async () => {
      await page.setViewportSize({width:390,height:844});
      await page.goto(base+'/proyecto-italia-editorial/index.html');
      const toggle=page.getByRole('button',{name:'Abrir menú',exact:true}); await toggle.click();
      await page.getByRole('button',{name:'Cerrar menú',exact:true}).waitFor();
      await page.keyboard.press('Escape');
      await page.waitForFunction(()=>document.querySelector('.navbar-toggler').getAttribute('aria-expanded')==='false');
      assert.ok(await toggle.evaluate(el=>document.activeElement===el));
      await toggle.click(); await page.locator('#menuPrincipal').getByRole('link',{name:'Ciudades',exact:true}).click();
      await page.waitForURL('**/html/pagina1.html');
      assert.equal(await page.locator('a[aria-current="page"]').textContent(),'Ciudades');
    });
    const reduced = await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}});
    const rp=await reduced.newPage();
    await check('Movimiento reducido: contenido visible y sin animaciones',async () => {
      await rp.goto(base+'/proyecto-italia-editorial/index.html');
      assert.equal(await rp.evaluate(()=>document.documentElement.classList.contains('motion-ready')),false);
      assert.equal(await rp.evaluate(()=>getComputedStyle(document.querySelector('.hero h1')).animationName),'none');
    });
    await reduced.close();
    const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    const np=await nojs.newPage();
    for(const file of pages){
      await check(`${file}: textos originales completos y contenido sin JavaScript`,async () => {
        const read=()=>np.locator('h1,h2,h3,h4,p,main a').evaluateAll(nodes=>nodes.filter(node=>!node.closest('[data-pisa]')).map(node=>node.textContent));
        await np.goto(base+'/proyecto-italia/'+file);
        const original=(await read()).map(s=>s.replace(/\s+/g,' ').trim());
        await np.goto(base+'/proyecto-italia-editorial/'+file);
        const current=(await read()).map(s=>s.replace(/\s+/g,' ').trim()).filter(s=>s!=='Créditos de imágenes');
        if(file==='html/pagina2.html'){
          const removed=new Set(['Italia','Hacé clic en una región','Explorá el mapa para conocer los sabores de cada zona.']);
          for(const text of original.filter(text=>!removed.has(text))) assert.ok(current.includes(text),'Falta texto original: '+text);
          assert.equal(await np.locator('.carousel-item:visible').count(),4);
          assert.equal(await np.locator('[data-mapa]').count(),0);
        }else assert.deepEqual(current,original);
        assert.ok(await np.locator('#menuPrincipal').isVisible());
        if(file.includes('pagina1')) assert.ok(await np.locator('.map-static').isVisible());
      });
    }
    await nojs.close();
    await page.setViewportSize({width:1440,height:1000});
    await page.goto(base+'/proyecto-italia-editorial/html/pagina2.html');
    await check('Carrusel: sin mapa y selección de los cuatro platos',async()=>{
      assert.equal(await page.locator('[data-mapa],.mapa-italia').count(),0);
      const dishes=['Risotto','Lasagna','Pizza napolitana','Arancini'];
      for(const [index,dish] of dishes.entries()){
        await page.getByRole('button',{name:'Ver '+dish,exact:true}).click();
        await page.waitForFunction(name=>document.querySelector('.carousel-item.active h3')?.textContent===name,dish);
        assert.equal(await page.locator('.carousel-item.active h3').textContent(),dish);
        assert.equal(await page.locator('.food-carousel__count').textContent(),String(index+1).padStart(2,'0')+' / 04');
      }
    });
    await check('Carrusel: flechas, vuelta al primer plato y teclado',async()=>{
      await page.getByRole('button',{name:'Plato siguiente',exact:true}).click();
      await page.waitForFunction(()=>document.querySelector('.carousel-item.active h3')?.textContent==='Risotto');
      await page.getByRole('button',{name:'Plato anterior',exact:true}).click();
      await page.waitForFunction(()=>document.querySelector('.carousel-item.active h3')?.textContent==='Arancini');
      await page.locator('#platosCarousel').focus(); await page.keyboard.press('ArrowRight');
      await page.waitForFunction(()=>document.querySelector('.carousel-item.active h3')?.textContent==='Risotto');
    });
    await check('Carrusel: sin autoplay, imágenes y vista móvil',async()=>{
      const config=await page.evaluate(()=>{const c=bootstrap.Carousel.getInstance(document.getElementById('platosCarousel'));return{interval:c._config.interval,ride:c._config.ride,timer:c._interval};});
      assert.deepEqual(config,{interval:false,ride:false,timer:null});
      for(const width of [1440,390]){
        await page.setViewportSize({width,height:900});
        await page.getByRole('button',{name:'Ver Pizza napolitana',exact:true}).click();
        await page.waitForFunction(()=>document.querySelector('.carousel-item.active h3')?.textContent==='Pizza napolitana');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1));
        await page.locator('#platosCarousel').screenshot({path:path.join(out,`carrusel-platos-${width}.jpg`),quality:85,animations:'disabled'});
      }
    });
    await check('Carrusel: movimiento reducido y navegación accesible',async()=>{
      await page.emulateMedia({reducedMotion:'reduce'});
      assert.equal(await page.locator('.carousel-item.active').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
      await page.getByRole('button',{name:'Ver Arancini',exact:true}).click();
      await page.waitForFunction(()=>document.querySelector('.carousel-item.active h3')?.textContent==='Arancini');
      await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
      const violations=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
      assert.deepEqual(violations,[]);
    });
    await check('Recorrido normal: sin errores JS ni HTTP',async () => { assert.deepEqual(errors,[]); });
    await check('Fallo de la librería: mapa estático y selectores siguen disponibles',async () => {
      await page.route('**/vendor/jsvectormap.min.js',route=>route.abort());
      await page.goto(base+'/proyecto-italia-editorial/html/pagina1.html');
      assert.ok(await page.locator('.map-static').isVisible());
      await page.getByRole('group',{name:'Filtrar por zona'}).getByRole('button',{name:'Centro',exact:true}).click();
      assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Centro');
      assert.ok((await page.locator('.map-detail__image').getAttribute('src')).endsWith('/florencia.webp'));
      await page.unroute('**/vendor/jsvectormap.min.js');
    });
    await context.close();
  } finally {
    await browser.close(); await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(out,'pruebas-editorial.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));
    console.log(`${results.filter(r=>r.status==='APROBADO').length}/${results.length} aprobados`);
    if(results.some(r=>r.status==='FALLIDO')) process.exitCode=1;
  }
})().catch(error=>{console.error(error);server.close();process.exitCode=1;});
