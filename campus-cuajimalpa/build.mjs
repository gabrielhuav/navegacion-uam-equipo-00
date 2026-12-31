import fs from 'node:fs/promises';
import {ORIGINAL} from './model-data.js';
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const read=p=>fs.readFile(new URL(p,import.meta.url),'utf8');
const imports={'lluvia-visor':uri(await read('../campus/lluvia-visor.js')),alumbrado:uri(await read('../campus/iluminacion-nocturna.js')),'copyright-layout':uri(await read('./copyright-layout.js')),three:uri(await read('../campus/vendor/three.module.min.js')),orbit:uri(await read('./vendor/OrbitControls.js')),exporter:uri((await read('./vendor/GLTFExporter.js')).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/,"'texture-utils'")),'texture-utils':uri(await read('./vendor/TextureUtils.js')),'model-data':uri(await read('./model-data.js')),vegetacion:uri(await read('./vegetacion.js')),geometria:uri(await read('./geometria.js')),agora:uri(await read('./agora.js')),'plaza-trasera':uri(await read('./plaza_trasera.js'))};
imports.perimetro=uri(await read('./perimetro.js'));
// Efectos (cielo físico y postproceso): módulos propios + add-ons de three r160 con nombres planos (vendor/), inlinados como el resto.
const EFECTOS={efectos:'./efectos.js','efectos-solar':'./efectos-solar.js',sky:'./vendor/Sky.js','post-composer':'./vendor/EffectComposer.js','post-pass':'./vendor/Pass.js','post-shader':'./vendor/ShaderPass.js','post-mask':'./vendor/MaskPass.js','post-render':'./vendor/RenderPass.js','post-gtao':'./vendor/GTAOPass.js','post-bloom':'./vendor/UnrealBloomPass.js','post-output':'./vendor/OutputPass.js','post-smaa':'./vendor/SMAAPass.js','shader-copy':'./vendor/CopyShader.js','shader-gtao':'./vendor/GTAOShader.js','shader-poisson':'./vendor/PoissonDenoiseShader.js','shader-luminosity':'./vendor/LuminosityHighPassShader.js','shader-output':'./vendor/OutputShader.js','shader-smaa':'./vendor/SMAAShader.js','simplex-noise':'./vendor/SimplexNoise.js'};
for(const [nombre,ruta] of Object.entries(EFECTOS))imports[nombre]=uri(await read(ruta));
// Capa de vista compartida (campus/vista-unidad.js) y referencia aérea de la unidad: no entran al GLB ni al plano.
const VISTA={"estacionados-unidad":"../campus/estacionados-unidad.js","red-vial-base":"../campus/red-vial-base.js","red-vial":"./red-vial.js","cotas-trafico":"./cotas-trafico.js","trafico-azc":"../campus/trafico-azc.js","trafico-azc-visor":"../campus/trafico-azc-visor.js","calidad-visor":"../campus/calidad-visor.js","fusion-vista":"../campus/fusion-vista.js","flota-azc":"../campus/flota-azc.js","catalogo-carros":"../campus/catalogo-carros.js","catalogo-vehiculos":"../campus/catalogo-vehiculos.js","carros-dibujo":"../campus/carros-dibujo.js","vehiculos-dibujo":"../campus/vehiculos-dibujo.js","referencia-xyz":"./referencia-xyz.js","vista-unidad":"../campus/vista-unidad.js","acabado-vista":"../campus/acabado-vista.js","vida-vista":"../campus/vida-vista.js","referencia-aerea":"./referencia-aerea.js","referencia-zona-1":"./referencia-zona-1.js"};
for(const [nombre,ruta] of Object.entries(VISTA))imports[nombre]=uri((await read(ruta)).replace(/\r\n/g,'\n'));
// Sin servidor, el navegador bloquea texturas y JSON locales: se incrustan las texturas (data: URI), los últimos
// datos guardados (campus_editado.json) y la georreferencia. «<» se escapa para no cerrar el <script>.
const texturas={};for(const f of await fs.readdir(new URL('./texturas/',import.meta.url)))if(f.endsWith('.jpg'))texturas[f.slice(0,-4)]='data:image/jpeg;base64,'+(await fs.readFile(new URL('./texturas/'+f,import.meta.url))).toString('base64');
const leerJson=async p=>{try{return JSON.parse(await read(p));}catch{return null;}};
const incrustado=`<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};window.CAMPUS_GUARDADO=${JSON.stringify(await leerJson('./campus_editado.json')).replace(/</g,'\\u003c')};window.GEORREFERENCIA_GUARDADA=${JSON.stringify(await leerJson('./georreferencia.json')).replace(/</g,'\\u003c')};</script>`;
const app=await read('./app.js');
let html=await read('./index.html');html=html.replace(/<script type="importmap">[\s\S]*?<\/script>/,()=>`${incrustado}<script type="importmap">${JSON.stringify({imports})}</script>`).replace('<script type="module" src="./app.js"></script>',()=>`<script type="module">${app}</script>`);
// Andadores para la gente a pie del visor sin servidor.
const redPie=JSON.parse(await read('./rutas.json'));
html=html.replace('</head>',()=>`<script type="application/json" id="red-peatonal">${JSON.stringify({nodos:redPie.nodos.map(({id,x,z,nivel,tipo})=>({id,x,z,nivel,tipo})),aristas:redPie.aristas.map(({de,a,tipo})=>({de,a,tipo}))})}</script></head>`);
await fs.writeFile(new URL('./Visor_UAM_autonomo.html',import.meta.url),html);await fs.writeFile(new URL('./campus_base.json',import.meta.url),JSON.stringify(ORIGINAL,null,2));
// La versión servida también resuelve la utilidad de exportación en la carpeta local.
const exporter=await read('./vendor/GLTFExporter.js');await fs.writeFile(new URL('./vendor/GLTFExporter.js',import.meta.url),exporter.replace("'./../utils/TextureUtils.js'","'./TextureUtils.js'"));
console.log('Visor autónomo y datos base creados.');
