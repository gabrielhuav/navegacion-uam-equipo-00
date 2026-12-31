// Latitud y longitud en grados. La cota Y pertenece a la maqueta y no se
// deduce de la ubicación geográfica ni del nivel de zoom de la tesela.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {ROUTE_FRAME, geoDistance, modelToGeo} from './route-space.js';

const leer = nombre => JSON.parse(readFileSync(new URL(nombre,import.meta.url),'utf8'));
const geo = leer('./georreferencia.json');
const {metersPerPixel: escala} = leer('./campus_editado.json');
const limiteLat = Math.atan(Math.sinh(Math.PI))*(180/Math.PI);
const uso = 'node campus/ubicar-azc.mjs latitud longitud zoom [yLocal]\n' +
  'node campus/ubicar-azc.mjs 19.501822 -99.183912 20 0.306\n' +
  'yLocal es la altura en metros de la maqueta. Si se omite vale 0.';

// Coordenadas continuas desde el borde superior izquierdo de teselas XYZ
// de 256 px. En los límites del mapa se usa la última tesela válida.
function teselaXYZ(lat,lon,zoom) {
  const n = 2**zoom;
  const eje = fraccion => n*Math.max(0,Math.min(1-Number.EPSILON/2,fraccion));
  const tx = eje((lon+180)/360);
  const ty = eje((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2);
  const x = Math.floor(tx), y = Math.floor(ty);
  return {z:zoom,x,y,pixel:{x:(tx-x)*256,y:(ty-y)*256}};
}

export function ubicarAzc(lat,lon,zoom,yLocal=0) {
  if (!Number.isFinite(lat) || Math.abs(lat)>limiteLat) throw Error('Latitud fuera de Web Mercator.');
  if (!Number.isFinite(lon) || Math.abs(lon)>180) throw Error('Longitud fuera de −180 a 180 grados.');
  // A zoom 45 el último píxel global es 2^53−1, límite entero exacto de JS.
  if (!Number.isInteger(zoom) || zoom<0 || zoom>45) throw Error('El zoom debe ser un entero entre 0 y 45.');
  if (!Number.isFinite(yLocal)) throw Error('yLocal debe ser una altura finita.');

  // Invertir la misma base afín de modelToGeo, sin suponer norte arriba.
  const [lat0,lon0] = geo.superiorIzquierda;
  const vector = ([a,b]) => [a-lat0,b-lon0];
  const [a,b] = vector(geo.superiorDerecha), [c,d] = vector(geo.inferiorIzquierda);
  const det = a*d-b*c;
  if (!Number.isFinite(det) || det===0) throw Error('Georreferencia sin inversa.');
  const u = ((lat-lat0)*d-(lon-lon0)*c)/det;
  const v = (a*(lon-lon0)-b*(lat-lat0))/det;
  const {xMin,xMax,zMin,zMax} = ROUTE_FRAME;
  const x = xMin+u*(xMax-xMin), z = zMin+v*(zMax-zMin);
  const vuelta = modelToGeo(x,z,geo);
  return {
    lat,lon,
    local:{x,y:yLocal,z},
    croquis:{x:895+x/escala,y:390+z/escala},
    png:{x:u*geo.ancho,y:v*geo.alto,dentro:u>=0 && u<=1 && v>=0 && v<=1},
    teselaXYZ:teselaXYZ(lat,lon,zoom),
    vuelta,
    // Mide el redondeo de la conversión, no el error del registro satelital.
    errorIdaVueltaMetros:geoDistance({lat,lon},vuelta),
  };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const args = process.argv.slice(2);
  if (args.length===1 && ['-h','--help'].includes(args[0])) console.log(uso);
  else try {
    if (args.length<3 || args.length>4) throw Error('Se necesitan latitud, longitud, zoom y, opcionalmente, yLocal.');
    const valores = args.map(valor => {
      if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(valor)) {
        throw Error('Usa números decimales con punto, sin unidades.');
      }
      return Number(valor);
    });
    console.log(JSON.stringify(ubicarAzc(...valores),null,2));
  } catch (error) {
    console.error(error.message+'\n'+uso);
    process.exitCode = 1;
  }
}
