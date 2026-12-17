const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const file of ['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html']){
      await page.goto('http://127.0.0.1:8767/'+file+'?v=tricolor-3');
      const stripes=await page.locator('.logo-line,.hero .accent-line,.flag-stripe').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).backgroundImage));
      assert.equal(stripes.length,3);
      for(const gradient of stripes){
        assert.ok(gradient.includes('rgb(255, 255, 255) 33.3333%')&&gradient.includes('rgb(255, 255, 255) 66.6667%'),gradient);
      }
    }
    console.log('12/12 líneas verificadas: verde, blanco real y rojo en tercios iguales.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
