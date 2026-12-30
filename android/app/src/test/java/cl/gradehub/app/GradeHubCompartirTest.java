package cl.gradehub.app;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class GradeHubCompartirTest {
    @Test
    public void elNombreNoSaleDeSuCarpeta() {
        assertTrue(GradeHubCompartir.nombreValido("gradehub-evaluaciones.ics"));
        for (String malo : new String[] { null, "", "../x.png", "a/b.png", ".oculto", "a\\b", "a b.png" }) {
            assertFalse(String.valueOf(malo), GradeHubCompartir.nombreValido(malo));
        }
    }

    @Test
    public void elTipoEsUnMimeSimple() {
        assertTrue(GradeHubCompartir.tipoValido("image/png"));
        assertTrue(GradeHubCompartir.tipoValido("text/calendar"));
        for (String malo : new String[] { null, "", "*/*", "image/png;x=1", "png" }) {
            assertFalse(String.valueOf(malo), GradeHubCompartir.tipoValido(malo));
        }
    }

    @Test
    public void aLaGaleriaSoloVanImagenes() {
        assertTrue(GradeHubCompartir.imagenValida("image/png"));
        for (String malo : new String[] { null, "text/calendar", "application/pdf", "image/*" }) {
            assertFalse(String.valueOf(malo), GradeHubCompartir.imagenValida(malo));
        }
    }
}
