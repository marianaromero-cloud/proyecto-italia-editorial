const {chromium}=require('D:/Escritorio/works/factory/numia-factory-web/node_modules/@playwright/test');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  const results=[];
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    for(const [index,file] of ['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html'].entries()){
      for(const width of [1440,390]){
        await page.setViewportSize({width,height:1000});
        await page.goto('http://127.0.0.1:8767/'+file+'?v=heroes-9');
        await page.evaluate(()=>document.fonts.ready);
        await page.addStyleTag({content:'html{scroll-behavior:auto!important}'});
        const layout=await page.locator('.hero').evaluate((hero,index)=>{
          const box=el=>{const b=el.getBoundingClientRect();return{x:b.x,y:b.y,w:b.width,h:b.height,bottom:b.bottom};};
          return{hero:box(hero),title:box(hero.querySelector('h1')),image:hero.querySelector('.img-pagina,.history-panorama img,.culture-focus>img')?box(hero.querySelector('.img-pagina,.history-panorama img,.culture-focus>img')):null,mosaic:hero.querySelector('.culture-mosaic')?box(hero.querySelector('.culture-mosaic')):null,mosaicImages:hero.querySelectorAll('.culture-mosaic img').length,overlay:index===1?getComputedStyle(hero.querySelector('.hero-media'),'::after').backgroundImage:null,overflow:document.documentElement.scrollWidth-innerWidth};
        },index);
        assert.ok(layout.overflow<=1,JSON.stringify(layout));
        if(width===1440){
          if(index===0)assert.ok(layout.image.y>layout.title.bottom);
          if(index===1){assert.ok(layout.image.w>=layout.hero.w-1);assert.ok(Math.abs(layout.image.y-layout.hero.y)<1);assert.ok(layout.overlay.includes('linear-gradient'));}
          if(index===2){assert.ok(layout.image.y>layout.title.bottom);assert.ok(Math.abs(layout.title.x+layout.title.w/2-layout.image.x-layout.image.w/2)<2);}
          if(index===3){assert.equal(layout.mosaicImages,0);assert.ok(layout.title.y>layout.image.y);assert.ok(layout.title.bottom<layout.image.bottom);}
        }
        await page.locator('.hero').screenshot({path:path.join(__dirname,`hero-${index+1}-${width}.jpg`),quality:85,animations:'disabled'});
        await page.addScriptTag({path:require.resolve('D:/Escritorio/works/factory/numia-factory-web/node_modules/axe-core/axe.min.js')});
        const violations=await page.evaluate(async()=>(await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})));
        assert.deepEqual(violations,[]);
        results.push({page:file,width,status:'APROBADO',layout});
        console.log('PASS',file,width);
      }
    }
    fs.writeFileSync(path.join(__dirname,'verificacion-heroes.json'),JSON.stringify({date:new Date().toISOString(),results},null,2));
    console.log('8/8 vistas verificadas: composiciones distintas, responsive y axe.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
