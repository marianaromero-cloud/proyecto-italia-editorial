const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
let geography;
function MapData() {}
MapData.prototype.addMap = (_, data) => { geography = data; };
vm.runInNewContext(fs.readFileSync(path.join(root, 'vendor/italy.min.js'), 'utf8'), { JsVectorMap: MapData });
const paths = Object.values(geography.paths).map(region => `<path d="${region.path}"/>`).join('');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${geography.width} ${geography.height}" fill="#b7cbb7" stroke="#f7f4ed" stroke-width="1.5">${paths}</svg>`;
fs.writeFileSync(path.join(root, 'imgs/italia.svg'), svg);
console.log('Mapa estático real:', geography.width, geography.height, Object.keys(geography.paths).length, 'regiones');
