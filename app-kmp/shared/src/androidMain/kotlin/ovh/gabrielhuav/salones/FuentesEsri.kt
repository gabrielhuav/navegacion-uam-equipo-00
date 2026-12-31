package ovh.gabrielhuav.salones

/** Respaldo de copyrightText de cada MapServer, consultado el 27 de diciembre de 2026. */
internal fun fuentesEsri(servicio: String): String = when (servicio.substringBeforeLast("/MapServer").substringAfterLast('/')) {
    "World_Imagery" -> "Esri, Vantor, Earthstar Geographics, and the GIS User Community"
    "World_Street_Map" -> "Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, " +
        "Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, (c) OpenStreetMap contributors, and the GIS User Community"
    "World_Topo_Map" -> "Esri, HERE, Garmin, Intermap, increment P Corp., GEBCO, USGS, FAO, NPS, NRCAN, GeoBase, IGN, " +
        "Kadaster NL, Ordnance Survey, Esri Japan, METI, Esri China (Hong Kong), (c) OpenStreetMap contributors, and the GIS User Community"
    "World_Light_Gray_Base", "World_Dark_Gray_Base" ->
        "Esri, HERE, Garmin, (c) OpenStreetMap contributors, and the GIS user community"
    else -> error("Agrega las fuentes de este servicio de Esri antes de habilitarlo")
}
