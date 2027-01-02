# Carreras UTEM: fuente y decisiones

Revisión del 2026-12-25 (#1445). Antes la UTEM (Universidad Tecnológica
Metropolitana) se podía elegir como institución pero no traía carreras: quien
la elegía escribía su carrera a mano. Ahora trae **32 carreras declarables,
ninguna con malla** (llegaron después: ver «Mallas cargadas»).

## De dónde sale

- Página: [utem.cl/oferta-academica/pregrado/carreras](https://www.utem.cl/oferta-academica/pregrado/carreras/),
  leída el 2026-12-25 con `curl -sL -A "Mozilla/5.0"` desde el Mac (respondió 200).
- `robots.txt` de www.utem.cl, mirado el mismo día antes de leer: no nombra a
  Claude; para `*` solo cierra `/wp-admin/`, `/wp-login.php` y las búsquedas
  (`/?s=`). Las rutas leídas quedan abiertas.
- SHA-256 del HTML leído: `0fd6f23b4eaa46ee4a10fb534656605d2ee3c7c4535b035c2030059ae43f4eeb`
  (la página cambia con cualquier edición; el hash dice qué versión se leyó,
  no sirve para comparar).
- Cada carrera es una tarjeta (`article--carrera`) agrupada por facultad, con
  su título (`<h3>`) enlazado a su ficha `www.utem.cl/carreras/<slug>/`. Hay
  34 tarjetas y 34 fichas distintas: el conteo cierra.

## Criterio

- El nombre es **el título de la tarjeta, tal cual**, con sus mayúsculas
  (por ejemplo «Ingeniería Civil en Computación mención Informática», con
  «mención» en minúscula). Ninguna de las que entran viene en mayúsculas, así
  que no hubo que cambiar ninguna. No se agregaron alias.
- **Fuera:** las dos tarjetas «PROSECUCIÓN DE ESTUDIOS» (Ingeniería Civil en
  Computación Mención Informática e Ingeniería Civil Industrial), que son
  continuidad de estudios para quien ya tiene un título y la página también
  lista en el menú de admisión de prosecución. Por eso 34 − 2 = 32. La página
  no lista postgrado ni vespertinos entre las tarjetas (postgrado solo sale en
  el menú del sitio), así que no hubo nada más que sacar.
- **Sedes.** La página no separa sedes: cada carrera tiene **una sola ficha**,
  así que va una vez y sin sede en el nombre, como en la UV (#2480) y no como
  en la UdeC (#2439). Si una malla resulta distinta por sede o jornada, la PR
  de esa malla separa la opción.
- «Bachillerato en Ciencias de la Ingeniería» va como una carrera más porque
  la página la lista así.
- Al principio, sin `malla` ni `semestres`: cada malla va en su propia PR, con su
  `mallas-utem.js` y la fuente de cada PDF.
- Quien estudia algo que no está (prosecución, vespertinos, ingresos
  especiales) sigue pudiendo escribir su carrera a mano.

## Cuando se cargó la lista, sin malla

Todas las 32, en el orden de la página:

- Ingeniería Civil Matemática
- Ingeniería Civil Química
- Ingeniería en Biotecnología
- Química Industrial
- Química y Farmacia
- Diseño en Comunicación Visual
- Diseño Industrial
- Trabajo Social
- Bachillerato en Ciencias de la Ingeniería
- Ingeniería Civil Biomédica
- Ingeniería Civil Electrónica
- Ingeniería Civil en Ciencia de Datos
- Ingeniería Civil en Computación mención Informática
- Ingeniería Civil en Mecánica
- Ingeniería en Geomensura
- Ingeniería en Informática
- Ingeniería Civil Industrial
- Ingeniería Industrial
- Administración Pública
- Derecho
- Psicología
- Ingeniería en Información y Control de Gestión
- Bibliotecología y Documentación
- Contador Público y Auditor
- Ingeniería Comercial
- Ingeniería en Comercio Internacional
- Ingeniería en Gestión Turística
- Ingeniería Civil en Minas
- Arquitectura
- Ingeniería Civil en Obras Civiles
- Ingeniería en Construcción
- Ingeniería Civil en Prevención de Riesgos y Medioambiente

## Mallas cargadas el 2027-01-02

Transcritas con un script desde la ficha pública de cada carrera y revisadas por
semestre (cantidad de ramos, nombres raros, mayúsculas y tildes). La columna
«Fuera» dice qué casilleros no se cargaron: los que no nombran un curso
(electivos, optativos, formación general) y los repetidos («[rep]»), que van solo
la primera vez. No se cargaron créditos ni ponderaciones.

| Opción | Código | Semestres | Ramos | Fuera |
|---|---|---|---|---|
| [Administración Pública](https://www.utem.cl/carreras/administracion-publica/) | `UTEM-ADMINISTRACION-PUBLICA` | 10 de 10 | 47 | 6.°: Electivo de Formación en la Especialidad I; 8.°: Electivo de Formación en la Especialidad II; 9.°: Electivo de Formación en la Especialidad III, Electivo de Formación en la Especialidad IV; 10.°: Electivo de Formación en la Especialidad V |
| [Arquitectura](https://www.utem.cl/carreras/arquitectura/) | `UTEM-ARQUITECTURA` | 12 de 12 | 64 | nada |
| [Bachillerato en Ciencias de la Ingeniería](https://www.utem.cl/carreras/bachillerato-en-ciencias-de-la-ingenieria/) | `UTEM-BACHILLERATO-CIENCIAS-INGENIERIA` | 4 de 4 | 20 | nada |
| [Bibliotecología y Documentación](https://www.utem.cl/carreras/bibliotecologia-y-documentacion/) | `UTEM-BIBLIOTECOLOGIA-DOCUMENTACION` | 10 de 10 | 55 | 8.°: Electivo de Profundización Profesional I; 9.°: Electivo de Profundización Profesional II, Electivo de Profundización Profesional III |
| [Contador Público y Auditor](https://www.utem.cl/carreras/contador-publico-y-auditor/) | `UTEM-CONTADOR-PUBLICO-AUDITOR` | 10 de 10 | 49 | 5.°: Electivo de Formación General I; 8.°: Electivo de Formación Específica I, Electivo Formación General II; 9.°: Electivo de Formación Específica II, Electivo de Formación General III |
| [Derecho](https://www.utem.cl/carreras/derecho/) | `UTEM-DERECHO` | 10 de 10 | 47 | 7.°: Optativo de Profundización I; 8.°: Optativo de Profundización II; 9.°: Optativo de Profundización III; 10.°: Optativo de Profundización IV |
| [Diseño en Comunicación Visual](https://www.utem.cl/carreras/diseno-en-comunicacion-visual/) | `UTEM-DISENO-COMUNICACION-VISUAL` | 10 de 10 | 63 | 9.°: Electivo Área Historia y Teoría; 10.°: Electivo Área de Expresión y Tecnología |
| [Diseño Industrial](https://www.utem.cl/carreras/diseno-industrial/) | `UTEM-DISENO-INDUSTRIAL` | 10 de 10 | 58 | 6.°: Electivo Formación Especializada; 8.°: Electivo Formación Especializada; 9.°: Electivo Formación Especializada, Electivo Formación Especializada; 10.°: Electivo de Formación Especializada |
| [Ingeniería Civil Biomédica](https://www.utem.cl/carreras/ingenieria-civil-biomedica/) | `UTEM-INGENIERIA-CIVIL-BIOMEDICA` | 11 de 11 | 51 | 10.°: Electivo de Profundización Profesional I, Electivo de Profundización Profesional II; 11.°: Electivo Profundización Profesional III |
| [Ingeniería Civil Electrónica](https://www.utem.cl/carreras/ingenieria-civil-electronica/) | `UTEM-INGENIERIA-CIVIL-ELECTRONICA` | 11 de 11 | 60 | 9.°: Electivo de la Especialidad I, Electivo de la Especialidad II; 10.°: Electivo de la Especialidad III, Electivo de la Especialidad IV |
| [Ingeniería Civil en Ciencia de Datos](https://www.utem.cl/carreras/ingenieria-civil-en-ciencia-de-datos/) | `UTEM-INGENIERIA-CIVIL-CIENCIA-DATOS` | 11 de 11 | 60 | 9.°: Electivo de Formación Especializada 1; 10.°: Electivo de Formación Especializada 2 |
| [Ingeniería Civil en Computación mención Informática](https://www.utem.cl/carreras/ingenieria-civil-en-computacion-mencion-informatica/) | `UTEM-INGENIERIA-CIVIL-COMPUTACION-INFORMATICA` | 11 de 11 | 61 | 10.°: Electivo de Formación Especializada I, Electivo de Formación Especializada II |
| [Ingeniería Civil en Mecánica](https://www.utem.cl/carreras/ingenieria-civil-en-mecanica/) | `UTEM-INGENIERIA-CIVIL-MECANICA` | 11 de 11 | 62 | 9.°: Electivo de Formación Especializada I; 10.°: Electivo de Formación Especializada II, Electivo de Formación Especializada III |
| [Ingeniería Civil en Minas](https://www.utem.cl/carreras/ingenieria-civil-en-minas/) | `UTEM-INGENIERIA-CIVIL-MINAS` | 10 de 10 | 56 | 7.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado I; 9.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado II; 10.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado III |
| [Ingeniería Civil en Obras Civiles](https://www.utem.cl/carreras/ingenieria-civil-en-obras-civiles/) | `UTEM-INGENIERIA-CIVIL-OBRAS-CIVILES` | 11 de 11 | 63 | 10.°: Electivo de Formación Especializada I, Electivo de Formación Especializada II |
| [Ingeniería Civil en Prevención de Riesgos y Medioambiente](https://www.utem.cl/carreras/ingenieria-civil-en-prevencion-de-riesgos-y-medioambiente/) | `UTEM-INGENIERIA-CIVIL-PREVENCION-RIESGOS-MEDIOAMBIENTE` | 11 de 11 | 62 | 1.°: Formación Integral 1; 10.°: Electivo de Especialidad I, Electivo de Especialidad II |
| [Ingeniería Civil Industrial](https://www.utem.cl/carreras/ingenieria-civil-industrial/) | `UTEM-INGENIERIA-CIVIL-INDUSTRIAL` | 11 de 11 | 63 | 10.°: Electivo de Formación Especializada I, Electivo de Formación Especializada II |
| [Ingeniería Civil Química](https://www.utem.cl/carreras/ingenieria-civil-quimica/) | `UTEM-INGENIERIA-CIVIL-QUIMICA` | 11 de 11 | 50 | 9.°: Electivo Profundización I; 10.°: Electivo Profundización II; 11.°: Electivo Profundización III |
| [Ingeniería Comercial](https://www.utem.cl/carreras/ingenieria-comercial/) | `UTEM-INGENIERIA-COMERCIAL` | 10 de 10 | 55 | 8.°: Electivo de Especialidad I, Electivo de Especialidad II; 9.°: Electivo de Especialidad III, Electivo de Especialidad IV |
| [Ingeniería en Biotecnología](https://www.utem.cl/carreras/ingenieria-en-biotecnologia/) | `UTEM-INGENIERIA-BIOTECNOLOGIA` | 10 de 10 | 59 | nada |
| [Ingeniería en Comercio Internacional](https://www.utem.cl/carreras/ingenieria-en-comercio-internacional/) | `UTEM-INGENIERIA-COMERCIO-INTERNACIONAL` | 10 de 10 | 57 | nada |
| [Ingeniería en Construcción](https://www.utem.cl/carreras/ingenieria-en-construccion/) | `UTEM-INGENIERIA-CONSTRUCCION` | 8 de 8 | 37 | nada |
| [Ingeniería en Geomensura](https://www.utem.cl/carreras/ingenieria-en-geomensura/) | `UTEM-INGENIERIA-GEOMENSURA` | 8 de 8 | 38 | 6.°: Electivo de Profundización Profesional I; 7.°: Electivo de Profundización Profesional II, Electivo de Profundización Profesional III |
| [Ingeniería en Gestión Turística](https://www.utem.cl/carreras/ingenieria-en-gestion-turistica/) | `UTEM-INGENIERIA-GESTION-TURISTICA` | 10 de 10 | 53 | 3.°: Electivo de Especialidad; 7.°: Electivo II (Especialidad); 8.°: Electivo III (Especialidad) |
| [Ingeniería en Información y Control de Gestión](https://www.utem.cl/carreras/ingenieria-en-informacion-y-control-de-gestion/) | `UTEM-INGENIERIA-INFORMACION-CONTROL-GESTION` | 10 de 10 | 59 | 7.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado I; 8.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado II; 9.°: Electivo de Profundización Profesional – Articulación Pregrado-Postgrado III, Electivo de Profundización Profesional – Articulación Pregrado-Postgrado IV |
| [Ingeniería en Informática](https://www.utem.cl/carreras/ingenieria-en-informatica/) | `UTEM-INGENIERIA-INFORMATICA` | 8 de 8 | 35 | 6.°: Electivo de Profundización Profesional I -Articulación Pregrado Postgrado; 7.°: Electivo de Profundización Profesional II – Articulación Pregrado Postgrado, Electivo de Profundización Profesional III – Articulación Pregrado Postgrado |
| [Ingeniería Industrial](https://www.utem.cl/carreras/ingenieria-industrial/) | `UTEM-INGENIERIA-INDUSTRIAL` | 8 de 8 | 37 | 7.°: Electivo de Profundización Profesional I, Electivo de Profundización Profesional II, Electivo de Profundización Profesional III |
| [Psicología](https://www.utem.cl/carreras/psicologia/) | `UTEM-PSICOLOGIA` | 10 de 10 | 51 | 7.°: Electivo de Formación Especializada I en Psicología Emergente; 8.°: Electivo de Formación Especializada II en Psicología Emergente; 9.°: Electivo de Formación Especializada III en Psicología Emergente |
| [Química Industrial](https://www.utem.cl/carreras/quimica-industrial/) | `UTEM-QUIMICA-INDUSTRIAL` | 10 de 10 | 47 | 4.°: Electivo de Formación General 1; 5.°: Electivo de Formación General 2, Electivo de Formación General 3; 8.°: Diploma: Asignatura I; 9.°: Diploma: Asignatura II; 10.°: Diploma: Asignatura III |
| [Química y Farmacia](https://www.utem.cl/carreras/quimica-y-farmacia/) | `UTEM-QUIMICA-FARMACIA` | 10 de 10 | 45 | 8.°: Electivo de Profundización – Articulación I; 9.°: Electivo de Profundización – Articulación II; 10.°: Electivo Profundización – Articulación III |
| [Trabajo Social](https://www.utem.cl/carreras/trabajo-social/) | `UTEM-TRABAJO-SOCIAL` | 10 de 10 | 42 | 9.°: Electivo Profundización Profesional I, Electivo Profundización Profesional II; 10.°: Electivo Profundización Profesional III |

## Prerrequisitos (2027-01-02)

- **Química y Farmacia:** 30, de la
  [Resolución 2558-2024](https://transparencia.utem.cl/wp-content/uploads/2024/08/RES2558DE2024.pdf),
  que trae los mismos ramos que la malla cargada.
- La UTEM publica sus planes en
  [Transparencia](https://transparencia.utem.cl/actos-y-resoluciones-con-efectos-sobre-terceros/actos-administrativos-que-aprueba-o-modifican-planes-de-estudios/actos-que-aprueban-o-modifican-planes-de-pregrado/),
  pero casi todos son de 2000 a 2019 o están escaneados sin texto. Los de Ciencia de
  Datos (3241-2019) y Biotecnología (49-2019) no se pueden leer, y el de Civil en
  Computación (552-2024) solo muestra dos niveles.
