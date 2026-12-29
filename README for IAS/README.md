# Salones UAM · continuidad del trabajo

## Piloto visual de Azcapotzalco

Lee primero la [guía para IAs](../README_PARA_IAS.md) y sigue la [metodología de campus](../campus/METODOLOGIA_MEJORA_IA.md). Las otras cuatro unidades quedan en espera.

1. Ubica [AZC-439](../docs/revision-2500/index.html#AZC-439) y sus vecinos. En Edge consulta el mapa base y el satélite de Google Maps, además de Street View y fotos cuando existan.
2. Anota en el [registro por zona](../docs/revision-2500/maps-azc.md) el ID, la vista, el enlace, las fechas conocidas y los límites de lo visible. Distingue cada consulta nueva de lo que confirmó Gabriel, los documentos previos, los controles del modelo y las mediciones de campo.
3. Comprueba la continuidad de ida y vuelta en el plano y en 3D. Indica qué se probó en móvil y qué queda pendiente. No infieras aforos, accesos ni posiciones precisas a partir de fotos.

El 28 de diciembre de 2026 se cotejaron las [500 zonas de AZC](../docs/revision-2500/azc/maps.csv) por franjas. Hay 310 rasgos visibles, 164 vistas parciales y 26 ubicaciones para revisar. Empieza por el filtro **Vialidad** y consulta [el frente de Puerta 7](../docs/revision-2500/azc/puerta-7.png). El paso central se modeló a partir de la señal visible. Falta confirmar la conexión peatonal interior antes de modificar el grafo.

## Historial privado de Salones UAM

En Windows, `Salones-UAM.zip` y `Salones-UAM.sha256` están en esta carpeta y se excluyen de Git. Comprueba el archivo local con `Get-FileHash -Algorithm SHA256 '.\Salones-UAM.zip'` y compara el resultado con el archivo de control. El ZIP contiene el inventario con huellas SHA-256, las dos conversaciones en JSONL y 109 sesiones auxiliares vinculadas. En cada línea, `timestamp` indica la fecha e `item.content` contiene el mensaje completo. Tres auxiliares interrumpidas sin respuesta propia tienen un registro de actividad. Se recuperó el adjunto de imagen disponible.

El inventario cubre 112 segmentos de Codex, con 115 mensajes de usuario y 801 mensajes de asistentes. Incluye los cambios de archivos registrados. Se conservan los mensajes de la conversación y se excluyen la caché de ejecución, los registros internos y las salidas temporales de herramientas. No incluye la conversación actual ni hilos de otros proyectos. Los tres chats antiguos de ChatGPT ya no estaban disponibles. Consulta los acuerdos vigentes en la [guía para IAs](../README_PARA_IAS.md).
