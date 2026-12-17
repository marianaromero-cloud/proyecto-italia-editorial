// Reduce the existing Bootstrap distribution; no dependency install or version change.
const {transform} = require('D:/Escritorio/works/factory/numia-factory-web/node_modules/lightningcss');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const code=fs.readFileSync(path.join(root,'vendor/bootstrap.min.css'));
const files=['index.html','html/pagina1.html','html/pagina2.html','html/pagina3.html','js/editorial.js','js/mapa-editorial.js'];
const used=new Set(files.flatMap(file=>fs.readFileSync(path.join(root,file),'utf8').match(/[A-Za-z_][A-Za-z0-9_-]*/g)||[]));
['show','collapsing','collapse','active','disabled','focus','fade','carousel-item-next','carousel-item-prev','carousel-item-start','carousel-item-end'].forEach(name=>used.add(name));
const classes=new Set([...code.toString().matchAll(/\.([a-zA-Z_][\w-]*)/g)].map(match=>match[1]));
const unused=[...classes].filter(name=>!used.has(name));
const output=transform({filename:'bootstrap.min.css',code,minify:true,unusedSymbols:unused});
const notice='/*! Bootstrap v5.3.3 | Copyright 2011-2024 The Bootstrap Authors | MIT https://github.com/twbs/bootstrap/blob/v5.3.3/LICENSE | Site subset: source retained in bootstrap.min.css */\n';
fs.writeFileSync(path.join(root,'vendor/bootstrap-site.min.css'),notice+output.code);
console.log('Bootstrap 5.3.3:',code.length,'→',output.code.length,'bytes; original conservado.');
