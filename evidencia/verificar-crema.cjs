const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const results=[];
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const [i,file] of ['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html'].entries()){
      for(const width of [1440,390]){
        await page.setViewportSize({width,height:900});
        await page.goto('http://127.0.0.1:8767/'+file+'?v=crema-2');
        await page.evaluate(()=>document.fonts.ready);
        const state=await page.evaluate(()=>({color:getComputedStyle(document.body).backgroundColor,header:getComputedStyle(document.querySelector('.site-header')).backgroundColor,overflow:document.documentElement.scrollWidth-innerWidth}));
        assert.equal(state.color,'rgb(238, 233, 221)');
        assert.ok(state.header.includes('238, 233, 221'));
        assert.ok(state.overflow<=1);
        await page.addStyleTag({content:'*{animation:none!important}'});
        await page.screenshot({path:path.join(__dirname,`crema-p${i+1}-${width}.jpg`),quality:85});
        results.push({page:file,width,...state,status:'APROBADO'});
      }
      await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
      const violations=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})));
      assert.deepEqual(violations,[]);
      results.push({page:file,check:'contraste axe',status:'APROBADO'});
    }
    fs.writeFileSync(path.join(__dirname,'verificacion-crema.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));
    console.log('12/12 comprobaciones aprobadas: crema y cabecera en 4 pÃ¡ginas y 2 anchos, sin desbordes y contraste axe.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});

