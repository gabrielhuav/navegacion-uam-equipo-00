# Mapas web en GitHub Pages

Los cinco visores de la UAM se publican en <https://gabrielhuav.github.io/navegacion-uam-equipo-00/mapas/>. Cada página es el `Visor_UAM_autonomo.html` de su unidad, el mismo que se abre en local, con el aviso **copyright @gabrielhuav** fijo.

| Dirección | Origen |
|---|---|
| `mapas/` | [`portada.html`](portada.html) |
| `mapas/azcapotzalco/` | [`campus/`](../campus/README.md) |
| `mapas/cuajimalpa/` | [`campus-cuajimalpa/`](../campus-cuajimalpa/README.md) |
| `mapas/iztapalapa/` | [`campus-iztapalapa/`](../campus-iztapalapa/README.md) |
| `mapas/lerma/` | [`campus-lerma/`](../campus-lerma/README.md) |
| `mapas/xochimilco/` | [`campus-xochimilco/`](../campus-xochimilco/README.md) |

El sitio se sirve desde la rama `gh-pages`. Su raíz tiene la página de la app y `privacidad.html`, que es la política enlazada desde Google Play. La publicación de los mapas sólo reemplaza la carpeta `mapas/`.

**Vista de iOS** abre el plano y el modelo esquemático empaquetados en Xcode, con los mismos archivos de georreferencia y entorno. La maqueta detallada corresponde a las exportaciones canónicas de Android. El [atlas de 500 zonas](../docs/AUDITORIA_500_ZONAS.md) enlaza las comparaciones antes y después.

## Aviso de copyright

En local, la casilla **Capas → Copyright en la maqueta** sigue funcionando como siempre. En la copia publicada:

- `construir.mjs` quita la casilla y marca la página con `<html data-copyright="fijo">`.
- `copyrightLocked()` en el `app.js` de cada unidad fija el aviso cuando encuentra esa marca o cuando la página se sirve desde un equipo que no es `localhost`, `127.0.0.1` o un archivo local.
- Con el aviso fijo, `showCopyright: false` en datos guardados o abiertos no lo apaga. Los visores no leen parámetros de la URL ni el almacenamiento del navegador.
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

Al integrar un cambio en `main`, el flujo [`pages.yml`](../.github/workflows/pages.yml) comprueba el sitio y actualiza `mapas/` en `gh-pages`. Si cambias el `app.js` de una unidad, reconstruye antes su visor autónomo con `node build.mjs`: el comprobador falla cuando no coinciden.
