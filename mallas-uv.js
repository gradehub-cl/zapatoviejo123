// Mallas curriculares UV, una por carrera. Se carga BAJO DEMANDA igual que las
// de las otras universidades: solo le sirve a quien estudia en la Universidad de
// Valparaíso.
//
// Trae una carrera. Derecho sale del PDF «Derecho-UV.pdf» que enlaza su ficha
// de admisión (admision.uv.cl/carreras/derecho, «Plan de estudios», «Descargar
// en PDF»), leído el 2026-12-26: «Derecho · Valparaíso, jornada diurna,
// presencial», Semestre 1 a 10. Las demás carreras de la UV se declaran
// eligiendo el nombre y agregando los ramos a mano.
//
// La malla solo SUGIERE los ramos del semestre: el estudiante confirma y edita.
//
// Mismo criterio que las otras universidades: fuera los «Curso Electivo I*» a
// «VI*», que no nombran un curso, y el «Examen de Integración / Taller Remedial
// de Integración» de 6.°, que es un hito con alternativa y no un ramo.
// «Clínica Jurídica» sale en 9.° y en 10.°: va una vez, en 9.°. Quedan los
// talleres y seminarios con nombre. Sin siglas ni créditos: el PDF no los trae.
//
// Lo que NO es transcripción literal: el PDF escribe todo en mayúsculas; acá va
// con mayúscula inicial en cada palabra con contenido, conservando los dos
// puntos y «UV».
//
// Fuente, SHA-256 y decisiones: docs/mallas-uv.md.
var MALLAS_UV_EXTRA={};

// ─── Facultad de Derecho y Ciencias Sociales ──────────────────────────────────
MALLAS_UV_EXTRA['UV-DERECHO']={
  1:['Derecho Romano','Economía','Introducción al Derecho: Órdenes Normativos y Fuentes del Derecho','Teoría Política','Taller de Comunicación y Competencias de Autorregulación','Introducción a la Filosofía Jurídica y Moral','Taller de Inglés I'],
  2:['Historia del Derecho','Derecho Económico: Regulación Económica','Introducción al Derecho: Ordenamiento Jurídico e Interpretación','Historia Institucional de Chile','Lectura Crítica y Autorregulación','Taller de Derecho y Tecnología','Taller de Inglés II','Taller de Integración I'],
  3:['Derecho Civil: Teoría del Acto Jurídico','Derecho Económico: Orden Público Económico','Derecho Procesal Civil: Introducción al Derecho Procesal','Derecho Constitucional: Principios Constitucionales y Derechos Fundamentales','Derecho Internacional Público: La Sociedad Internacional y su Ordenamiento Jurídico','Taller de Inglés III'],
  4:['Derecho Civil: Bienes','Resolución Alternativa de Conflictos','Derecho Procesal Civil: Instituciones Básicas del Procedimiento','Derecho Constitucional Orgánico','Derecho Penal: Introducción al Derecho Penal y a la Teoría del Delito','Derecho Internacional Público: Derecho de la Cooperación Internacional','Taller de Integración II'],
  5:['Derecho Civil: Obligaciones','Derecho Individual del Trabajo','Derecho Procesal Civil: Procedimientos Declarativos','Derecho Administrativo: Organización y Actividad Administrativa','Derecho Penal: Teorías del Delito y de la Pena','Taller de Técnicas en Elaboración de Normas'],
  6:['Derecho Civil: Fuentes de las Obligaciones','Derecho Colectivo del Trabajo','Derecho Procesal Civil: Recursos y Ejecución','Derecho Administrativo: Control y Responsabilidad de la Administración','Derecho Penal: Delitos contra Bienes Jurídicos del Individuo','Sociología Jurídica'],
  7:['Derecho Civil: Derecho de Familia','Derecho Comercial: Actos Mercantiles y Organización Jurídica de la Empresa','Derecho Procesal Penal','Derecho Tributario: Los Tributos','Derecho Penal: Delitos contra Bienes Jurídicos de la Sociedad y del Estado'],
  8:['Derecho Civil: Derecho Sucesorio','Derecho Comercial: Contratos Mercantiles y Títulos de Crédito','Litigación Oral','Derecho Tributario: Impuestos a la Renta y a las Ventas y Servicios','Taller de Integración III','Taller de Integración Perfil Sello UV I'],
  9:['Seminario de Licenciatura I','Filosofía del Derecho','Clínica Jurídica','Taller de Integración Perfil Sello UV II'],
  10:['Seminario Integración','Taller de Inserción Profesional','Seminario de Licenciatura II'],
};
