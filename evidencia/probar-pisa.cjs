const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const url='http://127.0.0.1:8767/html/pagina3.html?v=pisa-10';
const results=[];
async function check(name,fn){try{await fn();results.push({name,status:'APROBADO'});console.log('PASS',name);}catch(error){results.push({name,status:'FALLIDO',error:error.message});console.log('FAIL',name,error.message);}}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1000}});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await check('Inicialización diferida: primera vista estática y sin render fuera de pantalla',async()=>{
    await page.goto(url);
    assert.equal(await page.locator('[data-pisa]').getAttribute('data-pisa-ready'),null);
    assert.ok(await page.locator('[data-pisa-fallback]').isVisible());
    assert.ok(!(await page.locator('.pisa-controls').isVisible()));
  });
  await check('Modelo y controles visibles al entrar en la sección',async()=>{
    await page.locator('[data-pisa]').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelector('[data-pisa]').dataset.pisaReady==='true');
    assert.ok(await page.locator('.pisa').isVisible());
    assert.ok(await page.locator('.pisa path').count()>100);
    assert.ok(!(await page.locator('[data-pisa-fallback]').isVisible()));
    assert.equal(await page.locator('.pisa-controls button:visible').count(),3);
  });
  const initial=await page.locator('.pisa').innerHTML();
  await check('Flechas del teclado giran la torre y Restablecer recupera la vista original',async()=>{
    await page.locator('.pisa').focus();await page.keyboard.press('ArrowRight');
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML!==before,initial);
    await page.getByRole('button',{name:'Restablecer vista',exact:true}).click();
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML===before,initial);
  });
  await check('Botones izquierda y derecha funcionan',async()=>{
    await page.getByRole('button',{name:'Girar la torre a la izquierda',exact:true}).click();
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML!==before,initial);
    await page.getByRole('button',{name:'Girar la torre a la derecha',exact:true}).click();
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML===before,initial);
  });
  await check('Arrastre con mouse gira horizontalmente',async()=>{
    await page.locator('.pisa').scrollIntoViewIfNeeded();
    const box=await page.locator('.pisa').boundingBox();
    await page.mouse.move(box.x+box.width*.4,box.y+box.height*.5);await page.mouse.down();
    await page.mouse.move(box.x+box.width*.65,box.y+box.height*.5,{steps:5});await page.mouse.up();
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML!==before,initial);
    await page.getByRole('button',{name:'Restablecer vista',exact:true}).click();
    await page.waitForFunction(before=>document.querySelector('.pisa').innerHTML===before,initial);
  });
  await check('En reposo no hay rotación ni redibujado automático',async()=>{
    const mutations=await page.locator('.pisa').evaluate(async svg=>{
      let changes=0;const observer=new MutationObserver(()=>changes++);observer.observe(svg,{subtree:true,childList:true,attributes:true});
      for(let i=0;i<30;i++)await new Promise(resolve=>requestAnimationFrame(resolve));
      observer.disconnect();return changes;
    });
    assert.equal(mutations,0);
  });
  await check('Escritorio: responsive, contraste, foco y captura',async()=>{
    await page.locator('[data-pisa]').screenshot({path:path.join(__dirname,'pisa-integrada-1440.jpg'),quality:85,animations:'disabled'});
    await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
    const violations=await page.evaluate(async()=>(await axe.run(document.querySelector('[data-pisa]'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','best-practice']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
    assert.deepEqual(violations,[]);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1));
    assert.equal(errors.length,0,errors.join('\n'));
  });
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const mobile=await context.newPage();
  await mobile.goto(url+'#torre-pisa');await mobile.locator('[data-pisa]').scrollIntoViewIfNeeded();
  await mobile.waitForFunction(()=>document.querySelector('[data-pisa]').dataset.pisaReady==='true');
  await check('Móvil: giro táctil y desplazamiento vertical disponibles',async()=>{
    assert.equal(await mobile.locator('.pisa').evaluate(el=>getComputedStyle(el).touchAction),'pan-y');
    const before=await mobile.locator('.pisa').innerHTML();
    await mobile.locator('.pisa').scrollIntoViewIfNeeded();
    const box=await mobile.locator('.pisa').boundingBox();
    const cdp=await context.newCDPSession(mobile);
    const x=box.x+box.width*.35,y=box.y+box.height*.5;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
    for(let step=1;step<=4;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+step*20,y,id:1}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await mobile.waitForFunction(html=>document.querySelector('.pisa').innerHTML!==html,before);
    const startScroll=await mobile.evaluate(()=>scrollY);
    const fresh=await mobile.locator('.pisa').boundingBox();
    const px=fresh.x+fresh.width*.5,py=Math.max(120,Math.min(600,fresh.y+fresh.height*.5));
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:px,y:py,id:2}]});
    for(let step=1;step<=4;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:px,y:py-step*30,id:2}]});
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await mobile.waitForFunction(start=>scrollY>start,startScroll);
    await cdp.detach();
  });
  await check('Móvil con movimiento reducido: controles, sin desborde y captura',async()=>{
    await mobile.getByRole('button',{name:'Restablecer vista',exact:true}).click();
    assert.ok(await mobile.evaluate(()=>document.documentElement.scrollWidth-innerWidth<=1));
    assert.equal(await mobile.locator('.pisa-reset').evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    await mobile.locator('[data-pisa]').screenshot({path:path.join(__dirname,'pisa-integrada-390.jpg'),quality:85,animations:'disabled'});
    await mobile.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
    const violations=await mobile.evaluate(async()=>(await axe.run(document.querySelector('[data-pisa]'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>v.id));
    assert.deepEqual(violations,[]);
  });
  await context.close();
  await check('Sin JavaScript: dibujo estático disponible y controles ocultos',async()=>{
    const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});const np=await nojs.newPage();
    await np.goto(url+'#torre-pisa');await np.locator('[data-pisa-fallback]').scrollIntoViewIfNeeded();
    await np.waitForFunction(()=>{const img=document.querySelector('[data-pisa-fallback]');return img.complete&&img.naturalWidth>0;});
    assert.ok(await np.locator('[data-pisa-fallback]').isVisible());assert.ok(!(await np.locator('.pisa-controls').isVisible()));await nojs.close();
  });
  await check('Si falla Zdog se conserva el dibujo estático',async()=>{
    const fallback=await browser.newPage();await fallback.route('**/vendor/zdog-1.1.3.min.js',route=>route.abort());
    await fallback.goto(url+'#torre-pisa');await fallback.locator('[data-pisa]').scrollIntoViewIfNeeded();
    assert.ok(await fallback.locator('[data-pisa-fallback]').isVisible());assert.ok(!(await fallback.locator('.pisa-controls').isVisible()));await fallback.close();
  });
 }finally{
  await browser.close();fs.writeFileSync(path.join(__dirname,'pruebas-pisa.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));
  console.log(results.filter(r=>r.status==='APROBADO').length+'/'+results.length+' aprobados');if(results.some(r=>r.status==='FALLIDO'))process.exitCode=1;
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
