const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const fs=require('fs');
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1440,height:1050}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8767/html/pagina2.html');
 await page.locator('#platos').scrollIntoViewIfNeeded();
 const root=page.locator('#platosCarousel');
 const idle=()=>page.waitForFunction(()=>document.querySelector('#platosCarousel').dataset.transition==='idle');
 const before=await root.boundingBox();
 await page.getByRole('button',{name:'Ver Lasagna',exact:true}).click();
 await page.waitForFunction(()=>document.querySelector('#platosCarousel').dataset.transition==='leaving');
 const during=await root.boundingBox();
 const moving=await page.locator('.carousel-item.active img').evaluate(e=>getComputedStyle(e).transform);
 if(Math.abs(before.height-during.height)>1||moving==='none')throw Error('Stage movement or missing animation');
 await idle();
 if(await page.locator('.carousel-item.active h3').innerText()!=='Lasagna')throw Error('Selection failed');
 await root.screenshot({path:__dirname+'/platos-recortados-desktop.png'});
 await page.getByRole('button',{name:'Ver Risotto',exact:true}).click();
 await page.getByRole('button',{name:'Ver Pizza napolitana',exact:true}).click();
 await page.getByRole('button',{name:'Ver Arancini',exact:true}).click();
 await idle();
 if(await page.locator('.carousel-item.active h3').innerText()!=='Arancini')throw Error('Rapid selection failed');
 await page.getByRole('button',{name:'Plato siguiente',exact:true}).click();await idle();
 if(await page.locator('.carousel-item.active h3').innerText()!=='Risotto')throw Error('Next button doubles advancement');
 await page.getByRole('button',{name:'Plato anterior',exact:true}).click();await idle();
 if(await page.locator('.carousel-item.active h3').innerText()!=='Arancini')throw Error('Previous button doubles advancement');
 await root.focus();await page.keyboard.press('ArrowRight');await idle();
 if(await page.locator('.carousel-item.active h3').innerText()!=='Risotto')throw Error('Keyboard failed');
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:1000});
   let height;
   for(let i=0;i<4;i++){
     await root.locator('[data-bs-slide-to="'+i+'"]').click();await idle();
     const box=await root.boundingBox();
     if(height&&Math.abs(height-box.height)>1)throw Error('Height changes '+width);
     height=box.height;
     const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
     if(overflow)throw Error('Overflow '+width);
   }
   if(width===390)await root.screenshot({path:__dirname+'/platos-recortados-mobile.png'});
 }
 await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
 const axe=await page.evaluate(async()=> (await axe.run('#platos')).violations.map(v=>v.id));
 if(axe.length)throw Error('Axe '+axe);
 const context=await browser.newContext({javaScriptEnabled:false});
 const nojs=await context.newPage();await nojs.goto('http://127.0.0.1:8767/html/pagina2.html');
 if(await nojs.locator('.carousel-item:visible').count()!==4)throw Error('No JS fallback');
 if(errors.length)throw Error(errors.join(','));
 console.log('PASS: fixed stage during animation, separate plate motion, 4 selections, rapid clicks, keyboard, reduced motion, stable height and no overflow at 4 widths, axe section, no-JS 4 dishes; no JS errors.');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
