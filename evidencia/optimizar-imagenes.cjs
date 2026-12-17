const sharp = require('D:/Escritorio/works/factory/numia-factory-web/node_modules/sharp');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../imgs');
(async () => {
  for (const name of ['costa','roma','venecia','florencia','pasta','pizza','milan']) {
    await sharp(path.join(root, name+'.jpg')).resize({width:1200,withoutEnlargement:true}).webp({quality:79}).toFile(path.join(root,name+'.webp'));
    await sharp(path.join(root, name+'.jpg')).resize({width:640,withoutEnlargement:true}).webp({quality:77}).toFile(path.join(root,name+'-640.webp'));
  }
  console.log('7 imágenes optimizadas, con variante móvil de 640 px.');
})();
