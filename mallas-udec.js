// Mallas curriculares UdeC, una por carrera. Se carga BAJO DEMANDA igual que las
// de las otras universidades: solo le sirve a quien estudia en la Universidad de
// Concepción.
//
// Hoy trae una carrera, Enfermería del Campus Concepción. Sale del PDF «Malla
// Enfermería 2023» que enlaza su ficha de admisión (admision.udec.cl/enfermeria,
// pestaña «Malla Curricular», «Descarga la malla aquí»), leído el 2026-12-23.
// Enfermería de Chillán y de Los Ángeles tienen su propia ficha y no se cargan
// acá aunque se parezcan. Las demás carreras de la UdeC se declaran eligiendo el
// nombre y agregando los ramos a mano.
//
// El PDF dice «Información referencial. Podría ser modificada.» Por eso la malla
// solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los dos casilleros
// «Complementario» (3.° y 5.°), que no nombran un curso. Quedan los internados,
// que tienen nota. Sin siglas ni créditos: el PDF no los trae.
//
// Lo que NO es transcripción literal: «Enfermería en Salud Familiar y
// Comunitaria I» va con mayúsculas como su continuación de 7.°; el PDF la
// escribe en minúscula («salud familiar y comunitaria I»).
//
// Fuente, SHA-256 y decisiones: docs/mallas-udec.md.
var MALLAS_UDEC_EXTRA={};

// ─── Facultad de Enfermería ───────────────────────────────────────────────────
MALLAS_UDEC_EXTRA['UDEC-ENFERMERIA']={
  1:['Biología Celular Básica Enfermería','Psicología General y Evolutiva','Socioantropología I','Fundamentos de Enfermería','Promoción de la Salud','Inglés Comunicativo I Nivel Principiante'],
  2:['Histología Humana-Enfermería','Química General y Orgánica Básica','Socioantropología II','Prevención en Salud','Anatomía Descriptiva Enfermería','Inglés Comunicativo II Nivel Elemental'],
  3:['Fisiología Enfermería','Bioquímica Enfermería','Enfermería en Salud Familiar y Comunitaria I','Fundamentos de la Gestión del Cuidado de Enfermería','Fundamentos de Ética en Enfermería'],
  4:['Fisiopatología Enfermería','Farmacología Enfermería','Gestión del Cuidado de Enfermería en el Adulto I','Enfermería en el Adulto','Interacción Humana','Microbiología Enfermería Obstetricia'],
  5:['Gerencia en Salud y Enfermería','Gestión del Cuidado de Enfermería en el Adulto II','Metodología de la Investigación Cuantitativa','Comunicación y Liderazgo'],
  6:['Gestión de Proyecto','Enfermería y Gestión del Cuidado en el Adulto Mayor','Metodología de la Investigación Cualitativa','Enfermería y Gestión del Cuidado en el Niño y Adolescente I','Enfermería en Salud Mental','Bioética y Enfermería'],
  7:['Enfermería en Urgencias y Desastres','Enfermería Basada en la Evidencia','Enfermería en Salud Familiar y Comunitaria II','Enfermería y Gestión del Cuidado en el Niño y Adolescente II','Gestión del Cuidado de Enfermería en Salud Mental'],
  8:['Gestión del Cuidado de Enfermería en Urgencias y Desastres','Calidad y Seguridad en Salud','Gestión del Cuidado Enfermería en Salud Familiar y Comunitaria'],
  9:['Internado Extramural'],
  10:['Internado Intramural'],
};
