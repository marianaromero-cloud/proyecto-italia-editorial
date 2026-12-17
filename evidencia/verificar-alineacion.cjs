const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const width of [1440,1200,1024,390]){
      await page.setViewportSize({width,height:1000});
      await page.goto('http://127.0.0.1:8767/html/pagina1.html?v=alineacion-8');
      await page.locator('.map-gallery__frame').waitFor();
      await page.addStyleTag({content:'html{scroll-behavior:auto!important}.reveal{opacity:1!important;transform:none!important;transition:none!important}'});
      const geometry=await page.evaluate(()=>{const map=document.querySelector('.mapa-italia').getBoundingClientRect();const frame=document.querySelector('.map-gallery__frame').getBoundingClientRect();return{mapTop:map.top,frameTop:frame.top,overflow:document.documentElement.scrollWidth-innerWidth};});
      assert.ok(geometry.overflow<=1);
      if(width>=992) assert.ok(Math.abs(geometry.mapTop-geometry.frameTop)<1,JSON.stringify(geometry));
      if(width===1440) await page.locator('.map-layout').screenshot({path:path.join(__dirname,'mapa-galeria-alineados-1440.jpg'),quality:85,animations:'disabled'});
      console.log('PASS',width,geometry);
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
