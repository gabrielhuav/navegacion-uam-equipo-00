# Cartografía esquemática de las cinco unidades UAM para iOS

> La representación esquemática corresponde a la compilación 14. La versión 21 recuperó los modelos detallados de `campus*`. Se conservan los extractos como fuentes de contraste para las redes peatonales y su atribución. El [manifiesto](../recursos-campus.tsv) determina qué se instala.

Datos © OpenStreetMap contributors. Los extractos GeoJSON incluidos se distribuyen bajo
la [Open Data Commons Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
Consulta también [créditos y licencia de OpenStreetMap](https://www.openstreetmap.org/copyright).

Cada extracto conserva los IDs, versiones, etiquetas empleadas, perímetros, huellas y vías
públicas que se utilizaron para dibujar. Incluye la URL, el recuadro en coordenadas WGS84
y la fecha UTC de consulta. El importador reúne las relaciones multipolígono, conserva
sus patios, excluye los elementos que quedan fuera del plano y selecciona las capas
cartográficas. Las coordenadas GeoJSON siguen el orden longitud y latitud.

| Unidad | Predio OSM | Archivo de datos |
| --- | --- | --- |
| Azcapotzalco | [33918473](https://www.openstreetmap.org/way/33918473) | `azcapotzalco.geojson` |
| Cuajimalpa | [370898699](https://www.openstreetmap.org/way/370898699) | `cuajimalpa.geojson` |
| Iztapalapa | [970515008](https://www.openstreetmap.org/way/970515008) | `iztapalapa.geojson` |
| Lerma | [374595630](https://www.openstreetmap.org/way/374595630) | `lerma.geojson` |
| Xochimilco | [317456019](https://www.openstreetmap.org/way/317456019) | `xochimilco.geojson` |

## Alcance

El dibujo de las huellas, vías y suelos proviene de estos vectores, incluidos los rótulos
de OSM disponibles. Algunos edificios y andadores pueden faltar o tener nombres distintos
de los usados por la UAM. La cartografía conserva los marcos de los PNG canónicos, incluida
la calibración histórica de las esquinas. La red peatonal de Azcapotzalco se carga por
separado desde el grafo del proyecto, con sus destinos y aproximaciones interiores.
El archivo descargable ofrece los datos cartográficos usados en los planos y el modelo
esquemático bajo su licencia ODbL. En Azcapotzalco, el vado V2 y la pintura de las
bahías de motos proceden de la geometría propia del proyecto. El archivo
`campus/entorno-movil.json` contiene esos elementos, las posiciones aproximadas de
luminarias y la trayectoria esquemática del Metrobús para la simulación.

## Regeneración desde macOS

Con Python 3 y Pillow instalados en un entorno virtual, ejecuta:

```sh
node campus/exportar-entorno-movil.mjs
python app-kmp/iosApp/planos-osm/generar.py
python app-kmp/iosApp/planos-osm/renderizar.py
node app-kmp/iosApp/planos-osm/generar-modelos.mjs
```

El script de Python vuelve a crear los PNG y el ZIP desde los GeoJSON locales. Su
opción `--actualizar` pide una actualización puntual a la API de OpenStreetMap.
El script de Node.js genera las dos variantes GLB de cada unidad usando Three.js
incluido en el repositorio. Usa las alturas de OSM cuando están disponibles y
alturas esquemáticas en el resto. La compilación y la app leen los archivos locales.
