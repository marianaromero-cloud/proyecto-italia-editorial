const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({headless:true,channel:'msedge'});
  try {
    const page=await browser.newPage();
    const files=['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html'];
    for(const [index,file] of files.entries())for(const width of [1440,390]){
      await page.setViewportSize({width,height:900});
      await page.goto('http://127.0.0.1:8767/'+file);
      await page.evaluate(()=>document.fonts.ready);
      await page.addStyleTag({content:'html{scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important;transition:none!important}.skip-link{visibility:hidden!important}*{animation:none!important}'});
      await page.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){window.scrollTo(0,y);await new Promise(r=>requestAnimationFrame(r));}});
      await page.waitForFunction(()=>[...document.images].filter(img=>!img.hidden).every(img=>img.complete));
      await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo({top:0,behavior:'instant'});});
      await page.waitForFunction(()=>scrollY===0);
      await page.screenshot({path:path.join(__dirname,`pagina-${index+1}-${width}.jpg`),fullPage:true,quality:78});
    }
    console.log('8 capturas finales guardadas, sin estados de foco o scroll heredados.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
