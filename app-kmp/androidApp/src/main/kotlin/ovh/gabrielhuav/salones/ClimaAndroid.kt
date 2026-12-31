package ovh.gabrielhuav.salones

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URI

internal suspend fun consultarClima(sede: Unidad): Boolean? = withContext(Dispatchers.IO) {
    val conexion = URI.create(urlClima(sede)).toURL().openConnection() as HttpURLConnection
    try {
        conexion.connectTimeout = 7000
        conexion.readTimeout = 7000
        if (conexion.responseCode != HttpURLConnection.HTTP_OK) return@withContext null
        val actual = conexion.inputStream.bufferedReader().use { JSONObject(it.readText()).getJSONObject("current") }
        esLluvia(actual.getDouble("rain"), actual.getDouble("showers"), actual.getInt("weather_code"))
    } catch (_: java.io.IOException) {
        null
    } catch (_: org.json.JSONException) {
        null
    } finally {
        conexion.disconnect()
    }
}
