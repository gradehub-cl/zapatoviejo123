package cl.gradehub.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;

import androidx.core.content.FileProvider;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.regex.Pattern;

/**
 * El WebView de Android no trae navigator.share ni guarda descargas. La web
 * (experiencia-nativa.js) pasa por acá el texto o el archivo, y se abre la hoja
 * de compartir del sistema. Una imagen además se puede dejar en la galería: la
 * hoja no siempre trae una opción para guardarla en el teléfono.
 */
@CapacitorPlugin(name = "GradeHubCompartir")
public final class GradeHubCompartir extends Plugin {
    private static final int BYTES_MAX = 15 * 1024 * 1024;
    // Sin barras ni punto inicial: el nombre nunca sale de su carpeta.
    private static final Pattern NOMBRE = Pattern.compile("[A-Za-z0-9_-][A-Za-z0-9._-]{0,99}");
    private static final Pattern TIPO = Pattern.compile("[a-z]+/[a-z0-9.+-]{1,80}");

    static boolean nombreValido(String nombre) { return nombre != null && NOMBRE.matcher(nombre).matches(); }
    static boolean tipoValido(String tipo) { return tipo != null && TIPO.matcher(tipo).matches(); }
    static boolean imagenValida(String tipo) { return tipoValido(tipo) && tipo.startsWith("image/"); }
    private static boolean cabe(String base64) { return base64.length() / 4 * 3 <= BYTES_MAX; }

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
            if (!nombreValido(nombre) || !tipoValido(tipo) || !cabe(base64)) {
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

    /**
     * Deja una imagen en Imágenes/GradeHub, a la vista de la galería. Desde
     * Android 10 agregar una imagen propia no pide permiso; antes sí, y ahí se
     * rechaza para que la web abra la hoja de compartir.
     */
    @PluginMethod
    public void guardarImagen(PluginCall call) {
        String nombre = call.getString("nombre");
        String tipo = call.getString("tipo");
        String base64 = call.getString("base64");
        if (base64 == null || !nombreValido(nombre) || !imagenValida(tipo) || !cabe(base64)) {
            call.reject("No se puede guardar esa imagen.");
            return;
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("Esta versión de Android no guarda sin permiso.");
            return;
        }
        ContentResolver galeria = getContext().getContentResolver();
        Uri uri = null;
        try {
            byte[] datos = Base64.decode(base64, Base64.DEFAULT);
            ContentValues ficha = new ContentValues();
            ficha.put(MediaStore.MediaColumns.DISPLAY_NAME, nombre);
            ficha.put(MediaStore.MediaColumns.MIME_TYPE, tipo);
            ficha.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/GradeHub");
            // Pendiente hasta terminar de escribirla: la galería no muestra una a medias.
            ficha.put(MediaStore.MediaColumns.IS_PENDING, 1);
            uri = galeria.insert(MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY), ficha);
            if (uri == null) throw new IOException();
            try (OutputStream salida = galeria.openOutputStream(uri)) {
                if (salida == null) throw new IOException();
                salida.write(datos);
            }
            ContentValues lista = new ContentValues();
            lista.put(MediaStore.MediaColumns.IS_PENDING, 0);
            galeria.update(uri, lista, null, null);
            call.resolve();
        } catch (IOException | RuntimeException e) {
            if (uri != null) {
                try { galeria.delete(uri, null, null); } catch (RuntimeException ignorada) { /* El sistema borra las pendientes. */ }
            }
            call.reject("No pudimos guardar la imagen.");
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
