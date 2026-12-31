# Mapas web en GitHub Pages

En cada unidad pulsa **Ruta**, selecciona origen y destino y elige **Trazar**. El visor dibuja el camino en el PNG y el modelo 3D. El cálculo es local, con `rutas.mjs` y `rutas.json`. El navegador usa orígenes manuales. La app móvil en desarrollo permite además iniciar con el GPS. Las tiendas 0.6.1 solo ofrecen rutas en Azcapotzalco.

El [comparador de rutas](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/rutas/) lee `docs/auditoria-rutas/`. Si cambia una red, regenera sus datos con `node auditar-rutas.mjs --escribir` antes de construir. [Auditoría y reproducción](../docs/AUDITORIA_RUTAS.md)

La portada de [Mapas de la UAM](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/) abre el mapa completo de cada unidad, con tráfico, cámaras e interiores. **Buscar una ruta** lleva a la vista 2D y 3D de Salones UAM, que comparte con iPhone la georreferencia, la red peatonal y el entorno de la misma revisión. Pages muestra el plano y el GLB de campus con marca. Las apps móviles usan sus variantes sin marca repetida. Desde esa vista, **Visor completo** regresa al mapa de la unidad.

| Unidad | Visor 2D y 3D compartido | Visor completo |
|---|---|---|
| Azcapotzalco | `mapas/ios/azcapotzalco/` | `mapas/azcapotzalco/` |
| Cuajimalpa | `mapas/ios/cuajimalpa/` | `mapas/cuajimalpa/` |
| Iztapalapa | `mapas/ios/iztapalapa/` | `mapas/iztapalapa/` |
| Lerma | `mapas/ios/lerma/` | `mapas/lerma/` |
| Xochimilco | `mapas/ios/xochimilco/` | `mapas/xochimilco/` |

El sitio se sirve desde la rama `gh-pages`. Su raíz contiene la página de soporte, los botones de `tiendas/`, `privacidad.html` para Android y `privacidad-ios.html` para iOS. La publicación de los mapas sólo reemplaza la carpeta `mapas/`.

Xcode y GitHub Pages leen [el mismo manifiesto](../app-kmp/iosApp/recursos-campus.tsv) y copian los archivos canónicos byte a byte. La vista principal comparte también el renderizador 3D con iOS. Los cambios de modelo se distribuyen al reconstruir Pages y al instalar o publicar una nueva compilación de iOS.

En **Azcapotzalco → 3D**, toca un edificio o su etiqueta para entrar a pie. Hay 13 interiores repartidos en 10 edificios. En el visor completo puedes abrir directamente el [Auditorio Incalli](https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/azcapotzalco/?v=bfb1ccf&explorar=interior-incalli) o cambiar `explorar` por `parada` para comenzar en pausa. El [control de movimiento](../campus/paseo-visor.js) se incrusta en el HTML autónomo y se copia como `ios/visor/paseo-visor.mjs` en Pages.

En **Azcapotzalco → 3D → Recorrido**, pulsa **Parada ▾** para detenerte en cualquier toma. El [guion](../campus/recorrido-azc.json) alterna la maqueta con [los interiores](../campus/interiores-azc.glb). Las salas son aproximaciones y se dibujan por separado. Si el GLB de interiores no carga, el selector y el reloj conservan solo los exteriores. Al salir se recuperan el encuadre manual y la ruta. El verificador abre el GLB con el lector del paquete y comprueba el campo de visión en formato vertical y horizontal.

El [atlas de 500 zonas](../docs/AUDITORIA_500_ZONAS.md) conserva la evidencia de esa revisión. Cuando el plano canónico se actualiza, las comparaciones publicadas siguen usando los [PNG históricos de c7addca](../docs/auditoria-500-zonas/planos-c7addca), verificados contra los hashes del informe original.

## Aviso de copyright

En local, la casilla **Capas → Copyright en la maqueta** sigue funcionando como siempre. En la copia publicada:

- `construir.mjs` quita la casilla y marca la página con `<html data-copyright="fijo">`.
- `copyrightLocked()` en el `app.js` de cada unidad fija el aviso cuando encuentra esa marca o cuando la página se sirve desde un equipo que no es `localhost`, `127.0.0.1` o un archivo local.
- Con el aviso fijo, `showCopyright: false` en datos guardados o abiertos no lo apaga. Los visores completos mantienen la marca al abrir un enlace. El único parámetro que leen es `?parada=<id>` en Azcapotzalco, por ejemplo `mapas/azcapotzalco/?parada=interior-biblioteca` para la sala de lectura. Si el ID coincide con el guion se abre la toma pausada. Si se desconoce, queda disponible la vista manual.
- No se publican los archivos `*_sin_marca`. El visor de Azcapotzalco tampoco los exporta desde la copia publicada.

## Comprobar, ver y publicar

```powershell
node sitio-web/verificar.mjs
```

```powershell
node sitio-web/construir.mjs
```

```powershell
node sitio-web/servir.mjs
```

La vista previa queda en <http://127.0.0.1:8790/navegacion-uam-equipo-00/mapas/>, con la misma ruta base que el sitio publicado.

El código del sitio vive en `revision/xyz-cuatro-unidades` hasta que se fusione el PR 28 y después en `main`. Desde esa rama, comprueba que la copia de `origin/gh-pages` esté limpia y actualizada, ejecuta `node sitio-web/construir.mjs /ruta/a/la/copia/mapas` y revisa su diff. **El constructor vacía el destino**. Usa solo la subcarpeta `mapas/`.

Cuando se integre en `main`, el flujo [`pages.yml`](../.github/workflows/pages.yml) comprueba el sitio y actualiza `mapas/` en `gh-pages`. Si cambias el `app.js` de una unidad, reconstruye antes su visor autónomo con `node build.mjs`: el comprobador falla cuando no coinciden.
