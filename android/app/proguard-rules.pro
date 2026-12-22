# R8 achica y ofusca la versión de Play. pdfbox y okhttp traen sus reglas.

# Capacitor lee sus anotaciones en ejecución y sus reglas no alcanzan: sin esto
# LocalNotifications.checkPermissions() responde vacío y no hay recordatorios.
-keep class com.getcapacitor.** { *; }

# Deja las líneas en los errores; Play recupera los nombres con el mapa que va
# dentro del .aab.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# pdfbox decodifica JPEG 2000 solo si está esta librería, que nunca trajimos.
# Leemos el texto de los programas, no sus imágenes.
-dontwarn com.gemalto.jp2.**
