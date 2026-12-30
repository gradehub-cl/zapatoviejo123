package cl.gradehub.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.regex.Pattern;

/**
 * El WebView de Android no trae navigator.share ni guarda descargas. La web
 * (experiencia-nativa.js) pasa por acá el texto o el archivo, y se abre la hoja
 * de compartir del sistema, que también ofrece guardarlo.
 */
@CapacitorPlugin(name = "GradeHubCompartir")
public final class GradeHubCompartir extends Plugin {
    private static final int BYTES_MAX = 15 * 1024 * 1024;
    // Sin barras ni punto inicial: el nombre nunca sale de su carpeta.
    private static final Pattern NOMBRE = Pattern.compile("[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}");
    private static final Pattern TIPO = Pattern.compile("[a-z]+/[a-z0-9.+-]{1,80}");

    static boolean nombreValido(String nombre) { return nombre != null && NOMBRE.matcher(nombre).matches(); }
    static boolean tipoValido(String tipo) { return tipo != null && TIPO.matcher(tipo).matches(); }

    @PluginMethod
    public void compartir(PluginCall call) {
        String texto = call.getString("texto", "");
        String titulo = call.getString("titulo", "");
        String base64 = call.getString("base64");
        Intent envio = new Intent(Intent.ACTION_SEND).setType("text/plain");
        if (!titulo.isEmpty()) envio.putExtra(Intent.EXTRA_SUBJECT, titulo);
        if (!texto.isEmpty()) envio.putExtra(Intent.EXTRA_TEXT, texto);
        if (base64 != null) {
            String nombre = call.getString("nombre");
            String tipo = call.getString("tipo");
            if (!nombreValido(nombre) || !tipoValido(tipo) || base64.length() / 4 * 3 > BYTES_MAX) {
                call.reject("No se puede compartir ese archivo.");
                return;
            }
            try {
                Uri uri = guardar(nombre, Base64.decode(base64, Base64.DEFAULT));
                envio.setType(tipo).putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                // El selector necesita el permiso para mostrar la vista previa.
                envio.setClipData(ClipData.newRawUri(null, uri));
            } catch (IOException | IllegalArgumentException e) {
                call.reject("No pudimos preparar el archivo.");
                return;
            }
        } else if (texto.isEmpty()) {
            call.reject("No hay nada que compartir.");
            return;
        }
        try {
            getActivity().startActivity(Intent.createChooser(envio, null));
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("No hay una app para compartir.");
        }
    }

    // Un solo archivo a la vez, en la caché: el sistema la limpia si falta espacio.
    private Uri guardar(String nombre, byte[] datos) throws IOException {
        File carpeta = new File(getContext().getCacheDir(), "compartir");
        if (!carpeta.isDirectory() && !carpeta.mkdirs()) throw new IOException();
        File[] anteriores = carpeta.listFiles();
        if (anteriores != null) for (File anterior : anteriores) anterior.delete();
        File archivo = new File(carpeta, nombre);
        try (FileOutputStream salida = new FileOutputStream(archivo)) { salida.write(datos); }
        return FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", archivo);
    }
}
