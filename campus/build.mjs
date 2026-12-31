import fs from 'node:fs/promises';
import {ORIGINAL} from './model-data.js';
import {crearRecorrido} from './recorrido-visor.js';
import {desplazamientoSala,tomasInteriores} from './interiores-recorrido.js';
import {paseosInteriores} from './paseos-interiores.js';
import {paseoValido} from './paseo-visor.js';
const uri=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
// Embed Git's LF form even when a Windows editor has saved mixed line endings.
const read=async p=>(await fs.readFile(new URL(p,import.meta.url),'utf8')).replace(/\r\n/g,'\n');
// No reescribir rutas intactas por diferencias CRLF/LF: conserva los bytes
// actuales sin recurrir a restauraciones de Git que puedan borrar trabajo ajeno.
async function writeTextIfChanged(file,text){
 try{if((await read(file)).replace(/\r\n/g,'\n')===text.replace(/\r\n/g,'\n'))return;}
 catch(error){if(error.code!=='ENOENT')throw error;}
 await fs.writeFile(new URL(file,import.meta.url),text);
}
const routes=JSON.parse(await read('./rutas.json')),geo=JSON.parse(await read('./georreferencia.json'));
const recorrido=JSON.parse(await read('./recorrido-azc.json'));
const sincronizar=process.argv.includes('--sincronizar-salas');
let planta=ORIGINAL;
try{planta=JSON.parse(await read('./campus_editado.json'));}
catch(error){if(error.code!=='ENOENT')throw error;}
const etiquetas={};
function comprobar(objeto, clave, valor){
 if(sincronizar)objeto[clave]=valor;
 else if(JSON.stringify(objeto[clave])!==JSON.stringify(valor))
  throw Error('Cambió '+clave+' en '+(objeto.id||'la maqueta')+'. Ejecuta node campus/build.mjs --sincronizar-salas');
}
// Cada sala se edita en metros locales. El guion servido a las tres
// plataformas ya incluye la posición de su grupo dentro del GLB separado.
for(const parada of recorrido.paradas.filter(p=>p.interior)){
 const id=parada.interior;
 if(!Object.hasOwn(tomasInteriores,id))throw Error('Sala desconocida en '+parada.id);
 const convertir=v=>v.map((x,i)=>i===0||i===3?Number((x+desplazamientoSala(id)).toFixed(4)):x);
 for(const toma of ['desde','hasta'])comprobar(parada,toma,convertir(tomasInteriores[id][toma]));
 const paseo=paseosInteriores[id];
 if(!paseoValido(paseo))throw Error('Zona de paseo inválida en '+id);
 comprobar(parada,'paseo',{inicio:convertir(paseo.inicio),tramos:paseo.tramos.map(convertir)});
 const b=planta.buildings.find(b=>b.id===parada.edificio);
 if(!b)throw Error('Falta el edificio de '+id);
 // Ancla de la etiqueta exterior. La cámara interior usa su propio origen.
 const media=i=>b.rects.reduce((s,r)=>s+(r[i]+r[i+2])/2,0)/b.rects.length;
 etiquetas[b.id]=[(media(0)-895)*planta.metersPerPixel+(b.offsetX||0),
  (b.height??b.floors*planta.storeyHeight)+4,
  (media(1)-390)*planta.metersPerPixel+(b.offsetZ||0)].map(v=>Number(v.toFixed(4)));
}
comprobar(recorrido,'etiquetas',etiquetas);
crearRecorrido(recorrido); // Validar antes de escribir el visor portátil.
if(sincronizar){
 const entradas=recorrido.paradas.map(p=>JSON.stringify(p).replaceAll('":','": ').replaceAll(',"',', "'));
 await writeTextIfChanged('./recorrido-azc.json','{\n  "version": 1,\n  "etiquetas": '+JSON.stringify(etiquetas)+',\n  "paradas": [\n    '+entradas.join(',\n    ')+'\n  ]\n}\n');
}
// El portátil debe conservar también las posiciones acomodadas en el editor.
// ORIGINAL sigue siendo la base de campus_base.json, sin sobrescribir datos guardados.
const portableData=planta;
await writeTextIfChanged('./route-data.js','export const ROUTE_GEO='+JSON.stringify(geo)+';\nexport const BASE_ROUTES='+JSON.stringify(routes)+';\n');
// El portátil lleva la compilación reducida que publica three r160 (los mismos símbolos, 600 kB menos); en desarrollo se usa la legible.
const imports={'lluvia-visor':uri(await read('./lluvia-visor.js')),'metrobus-azc':uri(await read('./metrobus-azc.js')),'metrobus-visor':uri(await read('./metrobus-visor.js')),alumbrado:uri(await read('./iluminacion-nocturna.js')),'route-space':uri(await read('./route-space.js')),'route-data':uri(await read('./route-data.js')),'route-editor':uri(await read('./route-editor.js')),'copyright-layout':uri(await read('./copyright-layout.js')),'site-clearance':uri(await read('./site-clearance.js')),'detalles-corpus':uri(await read('./detalles-corpus.js')),'accesos-modelados':uri(await read('./accesos-modelados.js')),'detalles-arquitectura-corpus':uri(await read('./detalles-arquitectura-corpus.js')),'detalles-entorno-corpus':uri(await read('./detalles-entorno-corpus.js')),three:uri(await read('./vendor/three.module.min.js')),orbit:uri(await read('./vendor/OrbitControls.js')),exporter:uri((await read('./vendor/GLTFExporter.js')).replace(/'\.\/(?:\.\.\/utils\/)?TextureUtils\.js'/,"'texture-utils'")),'texture-utils':uri(await read('./vendor/TextureUtils.js')),'model-data':uri('export const ORIGINAL = '+JSON.stringify(portableData)+';')};
for(const name of ['peatones-corredor','plumas-visor','vehiculos-estacionados-azc','accesos-simulados-azc','interiores-biblioteca-g','interior-cafeteria','interior-c-revision360','interior-g-puente-360','interiores-w-r','detalles-academicos-maps','detalles-deportivos-maps','jardin-tres-gracias','villa-miau','paisaje-h-hp','plaza-egresados',
 'paisaje-academico','llegada-puerta6','escultura-piel-del-mar','escultura-dos-soluciones','escultura-primavera','sector-acceso-plaza',
 'revision-zonas-poniente','revision-zonas-centro','revision-zonas-oriente','revision-zonas-cafeteria-deportes',
 'accesos-zonas-poniente','accesos-zonas-centro','accesos-zonas-oriente',
 'detalle-zonas-san-pablo','detalle-zonas-academicas','detalle-zonas-deportivas','sector-talleres-deportes','plazas-ajedrez','recintos-deportivos',
 'caminos-de-puertas','cuarta-pasada-poniente','cuarta-pasada-centro','cuarta-pasada-oriente',
 'revision-50-poniente','revision-50-centro','revision-50-oriente','zonas-azc',
 'detalles-recorrido-azc','interiores-recorrido','refinar-poniente','refinar-centro','refinar-oriente','ampliar-revision-azc','mejoras-por-sector',
 'detalles-maps-accesos','detalles-maps-plazas','detalles-maps-ponente','detalles-maps-corredor-cultural'])imports[name]=uri(await read('./'+name+'.js'));
// Capa de vista (cielo, acabados, lotes, arbolado y autos): módulos propios y add-ons de three r160 con nombres planos (vendor/).
// No entra al GLB ni al plano; el portátil la incrusta igual que el resto para abrirse sin servidor.
const VISTA={"efectos":"./efectos.js","efectos-solar":"./efectos-solar.js","fusion-vista":"./fusion-vista.js","calidad-visor":"./calidad-visor.js","flota-azc":"./flota-azc.js","catalogo-carros":"./catalogo-carros.js","catalogo-vehiculos":"./catalogo-vehiculos.js","carros-dibujo":"./carros-dibujo.js","vehiculos-dibujo":"./vehiculos-dibujo.js","red-vial-base":"./red-vial-base.js","red-vial":"./red-vial-azc.js","trafico-azc":"./trafico-azc.js","trafico-azc-visor":"./trafico-azc-visor.js","acabado-vista":"./acabado-vista.js","vida-vista":"./vida-vista.js","fachadas-vista":"./fachadas-vista.js","gente-vista":"./gente-vista.js","referencia-aerea":"./referencia-aerea.js","referencia-zona-1":"./referencia-zona-1.js","referencia-zona-2":"./referencia-zona-2.js","referencia-zona-3":"./referencia-zona-3.js","sky":"./vendor/Sky.js","post-composer":"./vendor/EffectComposer.js","post-pass":"./vendor/Pass.js","post-shader":"./vendor/ShaderPass.js","post-mask":"./vendor/MaskPass.js","post-render":"./vendor/RenderPass.js","post-gtao":"./vendor/GTAOPass.js","post-bloom":"./vendor/UnrealBloomPass.js","post-output":"./vendor/OutputPass.js","post-smaa":"./vendor/SMAAPass.js","shader-copy":"./vendor/CopyShader.js","shader-gtao":"./vendor/GTAOShader.js","shader-poisson":"./vendor/PoissonDenoiseShader.js","shader-luminosity":"./vendor/LuminosityHighPassShader.js","shader-output":"./vendor/OutputShader.js","shader-smaa":"./vendor/SMAAShader.js","simplex-noise":"./vendor/SimplexNoise.js"};
for(const [name,file] of Object.entries(VISTA))imports[name]=uri(await read(file));
imports['recorrido-visor']=uri(await read('./recorrido-visor.js'));
imports['paseo-visor']=uri(await read('./paseo-visor.js'));
// Sin servidor el navegador bloquea las texturas locales: se incrustan como data: URI (acabado-vista.js las busca en TEXTURAS_EMBEBIDAS).
const texturas={};for(const f of await fs.readdir(new URL('./texturas/',import.meta.url)))if(f.endsWith('.jpg'))texturas[f.slice(0,-4)]='data:image/jpeg;base64,'+(await fs.readFile(new URL('./texturas/'+f,import.meta.url))).toString('base64');
let html=await read('./index.html');html=html.replace(/<script type="importmap">[\s\S]*?<\/script>/,`<script>window.TEXTURAS_EMBEBIDAS=${JSON.stringify(texturas)};</script><script type="importmap">${JSON.stringify({imports})}</script>`).replace('<script type="module" src="./app.js"></script>',`<script type="module">${await read('./app.js')}</script>`);
// El recorrido se abre también desde file: sin solicitar un JSON externo.
html=html.replace('<script type="importmap">',()=>'<script type="application/json" id="datosRecorrido">'+JSON.stringify(recorrido).replace(/</g,'\\u003c')+'</script><script type="importmap">');
await fs.writeFile(new URL('./Visor_UAM_autonomo.html',import.meta.url),html);await fs.writeFile(new URL('./campus_base.json',import.meta.url),JSON.stringify(ORIGINAL,null,2));
// La versión servida también resuelve la utilidad de exportación en la carpeta local.
const exporter=await read('./vendor/GLTFExporter.js');await fs.writeFile(new URL('./vendor/GLTFExporter.js',import.meta.url),exporter.replace("'./../utils/TextureUtils.js'","'./TextureUtils.js'"));
console.log('Visor autónomo y datos base creados.');
