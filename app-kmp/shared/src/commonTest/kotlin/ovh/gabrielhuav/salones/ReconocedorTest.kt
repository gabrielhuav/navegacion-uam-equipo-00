package ovh.gabrielhuav.salones

import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertNull

class ReconocedorTest {
    @Test
    fun azcapotzalcoReconoceElEdificioT() {
        assertEquals("T", reconocedorDe(Unidad.AZCAPOTZALCO)?.objetivo)
    }

    @Test
    fun lasUnidadesSinGaleriaNoReconocen() {
        listOf(Unidad.CUAJIMALPA, Unidad.IZTAPALAPA, Unidad.LERMA, Unidad.XOCHIMILCO).forEach { assertNull(reconocedorDe(it)) }
    }

    @Test
    fun laGaleriaDeAzcapotzalcoUsaElPrefijoDelCampus() {
        assertEquals("uam_azcapotzalco", reconocedorDe(Unidad.AZCAPOTZALCO)?.prefijo)
    }
}
