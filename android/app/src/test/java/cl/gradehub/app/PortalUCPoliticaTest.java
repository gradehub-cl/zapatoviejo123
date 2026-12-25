package cl.gradehub.app;

import static org.junit.Assert.*;

import org.junit.Test;

public class PortalUCPoliticaTest {
    @Test public void destinosCerrados() {
        assertEquals("https://portal.uc.cl/web/comunidad-uc/carga-academica", PortalUCPolitica.destino("miuc"));
        assertEquals("https://portal.uc.cl/web/comunidad-uc/inscripcion-de-cursos", PortalUCPolitica.destino("tomas"));
        assertEquals("https://seguimientocurricular.uc.cl/", PortalUCPolitica.destino("avance"));
        assertEquals("https://cursos.canvas.uc.cl/", PortalUCPolitica.destino("canvas"));
        assertTrue(PortalUCPolitica.esCanvas("https://cursos.canvas.uc.cl/?login_success=1"));
        assertFalse(PortalUCPolitica.esCanvas("https://cursos.canvas.uc.cl/login/saml"));
        assertFalse(PortalUCPolitica.esCanvas("https://sso.uc.cl/cas/login"));
        assertFalse(PortalUCPolitica.esCanvas("http://cursos.canvas.uc.cl/"));
        assertNull(PortalUCPolitica.destino("https://evil.com"));
        assertNull(PortalUCPolitica.destino(null));
    }

    @Test public void navegacion() {
        assertTrue(PortalUCPolitica.navegacionPermitida("https://sso.uc.cl/cas/login"));
        assertTrue(PortalUCPolitica.navegacionPermitida("https://experience.elluciancloud.com/pcdcp/"));
        assertFalse(PortalUCPolitica.navegacionPermitida("https://uc.cl.evil.com/"));
        assertFalse(PortalUCPolitica.navegacionPermitida("http://portal.uc.cl/"));
        assertFalse(PortalUCPolitica.navegacionPermitida("https://user:pw@portal.uc.cl/"));
        assertFalse(PortalUCPolitica.navegacionPermitida("javascript:alert(1)"));
        assertTrue(PortalUCPolitica.subMarcoPermitido("about:blank"));
        assertTrue(PortalUCPolitica.subMarcoPermitido("https://bucket.s3.amazonaws.com/x"));
        assertFalse(PortalUCPolitica.subMarcoPermitido("http://bucket.s3.amazonaws.com/x"));
    }

    @Test public void lectura() {
        assertFalse(PortalUCPolitica.lecturaPermitida("https://sso.uc.cl/cas/login"));
        assertFalse(PortalUCPolitica.lecturaPermitida("https://cambiaclave.uc.cl/"));
        assertTrue(PortalUCPolitica.lecturaPermitida("https://portal.uc.cl/web/comunidad-uc/carga-academica"));
        assertTrue(PortalUCPolitica.esCargaAcademica("https://portal.uc.cl/web/comunidad-uc/carga-academica?p=1"));
        assertFalse(PortalUCPolitica.esCargaAcademica("https://portal.uc.cl/web/comunidad-uc/otra"));
        assertTrue(PortalUCPolitica.esAvance("https://seguimientocurricular.uc.cl/avance/avancecurricular.xhtml"));
        assertTrue(PortalUCPolitica.pareceCargaAcademica("MAT1620-2 Cálculo II"));
        assertFalse(PortalUCPolitica.pareceCargaAcademica("Bienvenido a Mi UC"));
        assertEquals("sso.uc.cl/cas/login", PortalUCPolitica.rutaVisible("https://sso.uc.cl/cas/login?ticket=ST-1"));
        // El identificador de la sesión puede venir en la ruta: no sale, y la página se reconoce igual.
        String conSesion = "https://seguimientocurricular.uc.cl/avance/avancecurricular.xhtml;jsessionid=ABC123.nodo1";
        assertTrue(PortalUCPolitica.esAvance(conSesion));
        assertEquals("seguimientocurricular.uc.cl/avance/avancecurricular.xhtml", PortalUCPolitica.rutaVisible(conSesion));
        assertEquals(PortalUCPolitica.TEXTO_MAX, PortalUCPolitica.recortar("x".repeat(PortalUCPolitica.TEXTO_MAX + 5)).length());
        String envuelto = PortalUCPolitica.envolver("__gh1", PortalUCPolitica.SCRIPT_AVANCE, true);
        assertTrue(envuelto.contains("const consultar=true;"));
        assertTrue(envuelto.contains("window.__gh1={ok:v}"));
    }
}
