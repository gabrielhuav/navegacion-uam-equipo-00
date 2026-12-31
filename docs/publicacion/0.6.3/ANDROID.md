# Salones UAM para Android · 0.6.3 (15)

La entrega del 31 de diciembre de 2026 corresponde a `ovh.gabrielhuav.salones` y al canal de producción de México. [Código de esta compilación](https://github.com/gabrielhuav/navegacion-uam-equipo-00/commit/4e9bb4f722a155bad675290c0f0bf814622ea8ac) · [Notas de versión](notas-es-419.txt)

Play Console recibió la compilación 15 para el lanzamiento completo en México el 31 de diciembre. El único cambio enviado apareció en «Cambios en la etapa de revisión», con las verificaciones rápidas en curso. La publicación administrada estaba desactivada. La publicación efectiva queda sujeta a la aprobación de Google. El aviso sobre el archivo de desofuscación corresponde a una compilación sin ofuscación.

## Qué probar

1. En cualquiera de las cinco unidades abre **2D → Tráfico 3D** o **3D → Tráfico 3D**. El acceso desde 2D evita cargar antes el modelo nativo. **Mostrar controles** permite elegir las vistas y ajustar la simulación.
2. Usa **Volver** para regresar a la unidad y la ruta. El visor carga los módulos y recursos incluidos en el paquete. Necesita WebGL 2 en Android System WebView. Si falla, se puede volver al plano o a la maqueta nativa.
3. En Azcapotzalco elige **3D → Recorrido**. Hay 31 paradas y 13 interiores. En la parada 4, **Caminar** abre D-102 en primera persona. La ruta de G al CICTE indica 337 m y 5 min. Las capturas históricas de la compilación 14 muestran 430 m.

## Reproducir las pruebas

En Windows usa Node 22 y una copia con los finales de línea de `.gitattributes`. Gradle empaqueta los 37 recursos nativos y otros 15 archivos del visor. La simulación arranca en calidad ligera y permite cambiar de calidad. El visor local sólo sirve el HTML, las rutas y la georreferencia de la unidad seleccionada. La marca de autoría queda fija.

```powershell
node carros/verificar.mjs
node campus/validacion/verificar_contrato_actual.mjs
node verificar-campus-lerma.mjs
node verificar-rutas.mjs
node sitio-web/verificar.mjs
Set-Location app-kmp
.\gradlew.bat :shared:testAndroidHostTest :androidApp:assembleRelease :androidApp:bundleRelease :androidApp:lintRelease
Set-Location ..
py -3.12 verificar-apk-uam.py kmp app-kmp/androidApp/build/outputs/apk/release/androidApp-release.apk
py -3.12 verificar-apk-uam.py kmp app-kmp/androidApp/build/outputs/bundle/release/androidApp-release.aab
```

Se aprobaron las 57 pruebas de Android y las comprobaciones de los 52 archivos en ambos paquetes. Los 23 módulos de tráfico coinciden con los de Pages en las cinco unidades. El catálogo pasó la prueba de 1,359 diseños. Lint registró cero errores y un aviso por conservar el nivel objetivo 36. Se mantiene el mínimo 24. Queda probar el rendimiento en teléfonos físicos, especialmente la primera carga de Azcapotzalco.

En un emulador con Android API 36, sin Wi-Fi ni datos móviles, se abrió Tráfico 3D desde el plano de Azcapotzalco, se seleccionó D, se entró a D-102 y se volvió al plano. La primera carga tardó alrededor de 45 segundos en ese emulador.

## Archivo entregado

El archivo `Salones-UAM-0.6.3-15.aab` pesa 86,089,042 bytes. Se validó con bundletool 1.18.3 y jarsigner. El certificado de subida coincide con el del AAB 14. El binario y las credenciales quedan fuera del repositorio.

SHA-256 del AAB `39355411582898f67160b0200aab9ab8a040b83ceeb06b39de7511b3498bd0e3`
