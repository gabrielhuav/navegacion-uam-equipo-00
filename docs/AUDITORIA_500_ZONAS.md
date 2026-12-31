# Auditoría de las 500 zonas UAM

> Este informe conserva la evidencia de su fecha. La [auditoría de rutas del 26 de diciembre](AUDITORIA_RUTAS.md) vuelve a contrastar las 500 referencias UAM y añade una cuadrícula por plano.

Abre el [atlas interactivo](auditoria-500-zonas/index.html) desde una copia local del repositorio. Se pueden elegir las 100 zonas de cada sede, filtrar por resultado y compartir un enlace directo a una zona. El [registro CSV](auditoria-500-zonas/zonas.csv) reúne los 500 ordinales, las anclas originales y las fuentes de cada observación. El [resumen JSON](auditoria-500-zonas/resumen.json) conserva las huellas SHA-256 de todos los archivos comparados y el resultado de cada corte interior.

| Sede | Zonas | Pares cenitales | Zonas con corte del visor | Sólo referencia documental |
| --- | ---: | ---: | ---: | ---: |
| Azcapotzalco | 100 | 83 | 15 | 2 |
| Cuajimalpa | 100 | 100 | 0 | 0 |
| Iztapalapa | 100 | 100 | 0 | 0 |
| Lerma | 100 | 100 | 0 | 0 |
| Xochimilco | 100 | 100 | 0 | 0 |
| **Total** | **500** | **483** | **15** | **2** |

Se tomó `df8e0e8` como base del trabajo. Se conservaron las cinco georreferencias, los encuadres de los planos, los identificadores y las huellas de los edificios. Azcapotzalco conserva la red completa. En Cuajimalpa, Iztapalapa, Lerma y Xochimilco, los dos GLB y los dos PNG de cada sede son idénticos byte por byte a la base. Los efectos y ajustes del visor se comprobaron por separado. [Pruebas del entorno web](ENTORNO_UAM_WEB.md)

Al reexportar la base de Azcapotzalco con Chromium y los mismos parámetros del plano actual, quedaron **231 píxeles RGBA distintos y cero cambios de alfa**. En 208 píxeles el cambio máximo por canal fue de un nivel. El PNG histórico de Git difiere del actual en 97 337 píxeles y de esa misma reexportación de la base en 97 106. El atlas usa la [base reexportada](auditoria-500-zonas/azc-antes.png) y conserva ambas huellas para que las diferencias del renderizado anterior no se cuenten como cambios del diseño.

En el entorno de Puerta 5 y V2 se solapan los recortes de [AZC-005](auditoria-500-zonas/index.html#AZC-005) y [AZC-095](auditoria-500-zonas/index.html#AZC-095), con 213 píxeles distintos en cada uno. El grupo de la cámara de Puerta 5 conserva su geometría y el nuevo vado figura en el GLB actual. [AZC-049](auditoria-500-zonas/index.html#AZC-049), junto a Puerta 7, registra cuatro píxeles distintos y conserva la geometría de su objeto. Los otros 480 pares cenitales del atlas son idénticos.

## Cómo leer el atlas

- El recorte compara hasta 100 × 100 píxeles RGBA de los planos diurnos sin marca. Cuando el ancla cae cerca del borde, ambos recortes terminan en el mismo límite del PNG. En Azcapotzalco se usaron las 50 cámaras históricas, los objetivos de las cámaras de sector y los anclajes comprobables de la escena, el croquis y la red. En las otras sedes se usaron las posiciones calibradas del inventario. El recorte muestra lo que la proyección cenital alcanza a representar de cada zona.
- Los resultados de geometría comparan los vértices, los índices y las transformaciones de un grupo o malla cuando el nombre o ID del inventario permite resolverlo en el GLB. Si el objeto se reconoce en una sola versión, se indica explícitamente. Una diferencia de píxeles puede proceder del entorno, de la proyección o del renderizado. Las comprobaciones 3D localizadas de los estacionamientos están en su informe. [Estacionamientos de Azcapotzalco](REVISION_ESTACIONAMIENTOS_AZC.md)
- En Azcapotzalco se abrieron los mismos 13 cortes esquemáticos en ambos visores autónomos, en Chromium con ANGLE Metal. Las capturas del área del visor fueron de 730 × 660 píxeles, con el clima desactivado y la misma cámara. Los 13 pares coinciden píxel por píxel. Los casilleros de CyAD y las gradas de R comparten el corte de su recinto. Quedaron con evidencia documental AZC-083, Laboratorio de Plasma Frío, y AZC-089, sala de pesas Q, porque el visor carece de un corte específico para ellos.

## Reproducción

El verificador lee los activos de la base desde Git y los archivos canónicos desde la copia actual. Requiere Python con NumPy y Pillow. Sin `--salida` sólo escribe el resumen en la terminal.

```sh
python verificar-auditoria-500-zonas.py --base df8e0e8 --salida /tmp/uam-auditoria
```

Para repetir la comparación controlada, pasa `--plano-azc-antes-controlado docs/auditoria-500-zonas/azc-antes.png`. Ese PNG se obtuvo exportando la versión base con el mismo Chromium y opciones del plano final.

Para incluir los cortes, ejecuta `campus/validacion/capturar-cortes-auditoria.mjs` con Playwright y Chromium en los dos visores. El script admite `UAM_PLAYWRIGHT_MODULE` con la ruta de una instalación externa de Playwright y `UAM_ANGLE=metal` en macOS.

```sh
git show df8e0e8:campus/Visor_UAM_autonomo.html > /tmp/Visor_UAM_base.html
node campus/validacion/capturar-cortes-auditoria.mjs /tmp/Visor_UAM_base.html /tmp/cortes-antes
node campus/validacion/capturar-cortes-auditoria.mjs campus/Visor_UAM_autonomo.html /tmp/cortes-despues
python verificar-auditoria-500-zonas.py --base df8e0e8 --salida /tmp/uam-auditoria \
  --plano-azc-antes-controlado docs/auditoria-500-zonas/azc-antes.png \
  --cortes-antes /tmp/cortes-antes --cortes-despues /tmp/cortes-despues
```
