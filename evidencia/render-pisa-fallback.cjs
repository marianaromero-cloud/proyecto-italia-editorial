const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({viewport:{width:800,height:850}});
    await page.goto('http://127.0.0.1:8767/html/pagina3.html?v=pisa-10#torre-pisa');
    await page.locator('[data-pisa]').scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>document.querySelectorAll('.pisa path').length>100);
    const svg=await page.locator('.pisa').evaluate(el=>{
      const copy=el.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.removeAttribute('tabindex');copy.removeAttribute('class');copy.removeAttribute('aria-describedby');copy.removeAttribute('hidden');
      return copy.outerHTML;
    });
    fs.writeFileSync(path.resolve(__dirname,'../imgs/torre-pisa.svg'),svg);
    await page.locator('[data-pisa]').screenshot({path:path.join(__dirname,'pisa-integrada-1440.jpg'),quality:85});
    console.log('SVG estático generado desde el dibujo aportado:',await page.locator('.pisa path').count(),'trazos');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
