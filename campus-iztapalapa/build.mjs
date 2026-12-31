import fs from 'node:fs/promises';
import {ORIGINAL} from './model-data.js';
import {importaciones} from '../carros/empaquetar.mjs';
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const read=p=>fs.readFile(new URL(p,import.meta.url),'utf8');
const imports={'lluvia-visor':uri(await read('../campus/lluvia-visor.js')),alumbrado:uri(await read('../campus/iluminacion-nocturna.js')),'perimetro':uri(await read('./perimetro.js')),'arquitectura-fotografica':uri(await read('./arquitectura-fotografica.js')),'copyright-layout':uri(await read('./copyright-layout.js')),three:uri(await read('../campus/vendor/three.module.min.js')),orbit:uri(await read('./vendor/OrbitControls.js')),exporter:uri((await read('./vendor/GLTFExporter.js')).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/,"'texture-utils'")),'texture-utils':uri(await read('./vendor/TextureUtils.js')),'model-data':uri(await read('./model-data.js'))};
// Capa de vista compartida (campus/vista-unidad.js) y referencia aérea de la unidad: no entran al GLB ni al plano.
const VISTA={"estacionados-unidad":"../campus/estacionados-unidad.js","red-vial-base":"../campus/red-vial-base.js","red-vial":"./red-vial.js","cotas-trafico":"./cotas-trafico.js","trafico-azc":"../campus/trafico-azc.js","trafico-azc-visor":"../campus/trafico-azc-visor.js","calidad-visor":"../campus/calidad-visor.js","fusion-vista":"../campus/fusion-vista.js","flota-azc":"../campus/flota-azc.js","referencia-xyz":"./referencia-xyz.js","vista-unidad":"../campus/vista-unidad.js","acabado-vista":"../campus/acabado-vista.js","vida-vista":"../campus/vida-vista.js","referencia-aerea":"./referencia-aerea.js","referencia-zona-1":"./referencia-zona-1.js","referencia-zona-2":"./referencia-zona-2.js","referencia-zona-3":"./referencia-zona-3.js","efectos":"../campus/efectos.js","efectos-solar":"../campus/efectos-solar.js","sky":"../campus/vendor/Sky.js","post-composer":"../campus/vendor/EffectComposer.js","post-pass":"../campus/vendor/Pass.js","post-shader":"../campus/vendor/ShaderPass.js","post-mask":"../campus/vendor/MaskPass.js","post-render":"../campus/vendor/RenderPass.js","post-gtao":"../campus/vendor/GTAOPass.js","post-bloom":"../campus/vendor/UnrealBloomPass.js","post-output":"../campus/vendor/OutputPass.js","post-smaa":"../campus/vendor/SMAAPass.js","shader-copy":"../campus/vendor/CopyShader.js","shader-gtao":"../campus/vendor/GTAOShader.js","shader-poisson":"../campus/vendor/PoissonDenoiseShader.js","shader-luminosity":"../campus/vendor/LuminosityHighPassShader.js","shader-output":"../campus/vendor/OutputShader.js","shader-smaa":"../campus/vendor/SMAAShader.js","simplex-noise":"../campus/vendor/SimplexNoise.js"};
for(const [nombre,ruta] of Object.entries(VISTA))imports[nombre]=uri((await read(ruta)).replace(/\r\n/g,'\n'));
Object.assign(imports,importaciones(uri));   // carros/: la carpeta independiente con los mil diseños
// Sin servidor el navegador bloquea las texturas locales: se incrustan como data: URI (acabado-vista.js las busca en TEXTURAS_EMBEBIDAS).
const texturas={};for(const f of await fs.readdir(new URL('../campus/texturas/',import.meta.url)))if(f.endsWith('.jpg'))texturas[f.slice(0,-4)]='data:image/jpeg;base64,'+(await fs.readFile(new URL('../campus/texturas/'+f,import.meta.url))).toString('base64');
let html=await read('./index.html');html=html.replace(/(?:<script>window\.TEXTURAS_BASE=[^<]*<\/script>)?<script type="importmap">[\s\S]*?<\/script>/,()=>`<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};</script><script type="importmap">${JSON.stringify({imports})}</script>`).replace('<script type="module" src="./app.js"></script>',`<script type="module">${await read('./app.js')}</script>`);
// Sólo las coordenadas de la red, para reservar los pasos al estacionar sin conexión.
const red=JSON.parse(await read('./rutas.json'));
const puntos=new Map(red.nodos.map(n=>[n.id,[n.x,n.z]]));
const ejes=red.aristas.map(a=>[puntos.get(a.de),puntos.get(a.a)]);
html=html.replace('</head>',`<script type="application/json" id="ejes-peatonales">${JSON.stringify(ejes)}</script></head>`);
// Andadores para la gente a pie del visor sin servidor.
const redPie=JSON.parse(await read('./rutas.json'));
html=html.replace('</head>',()=>`<script type="application/json" id="red-peatonal">${JSON.stringify({nodos:redPie.nodos.map(({id,x,z,nivel,tipo})=>({id,x,z,nivel,tipo})),aristas:redPie.aristas.map(({de,a,tipo})=>({de,a,tipo}))})}</script></head>`);
await fs.writeFile(new URL('./Visor_UAM_autonomo.html',import.meta.url),html);await fs.writeFile(new URL('./campus_base.json',import.meta.url),JSON.stringify(ORIGINAL,null,2));
// La versión servida también resuelve la utilidad de exportación en la carpeta local.
const exporter=await read('./vendor/GLTFExporter.js');await fs.writeFile(new URL('./vendor/GLTFExporter.js',import.meta.url),exporter.replace("'./../utils/TextureUtils.js'","'./TextureUtils.js'"));
console.log('Visor autónomo y datos base creados.');
