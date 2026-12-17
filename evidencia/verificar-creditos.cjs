const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const width of [1440,390]){
      await page.setViewportSize({width,height:900});
      await page.goto('http://127.0.0.1:8767/html/pagina1.html?v=mapa-6');
      await page.getByRole('button',{name:'Islas',exact:true}).click();
      assert.equal(await page.locator('.map-detail__credit').count(),0);
      assert.ok(!(await page.locator('.map-detail').textContent()).includes('Tango7174'));
      assert.equal(await page.locator('.mapa-italia__titulo').textContent(),'Islas');
      await page.getByRole('link',{name:'Créditos de imágenes',exact:true}).click();
      await page.waitForURL('**/creditos.html');
      assert.ok((await page.locator('main').textContent()).includes('Tango7174'));
      assert.ok(await page.getByRole('link',{name:'CC BY-SA 4.0',exact:true}).count()>=3);
    }
    console.log('APROBADO: atribución fuera del mapa, créditos accesibles en escritorio y móvil.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
