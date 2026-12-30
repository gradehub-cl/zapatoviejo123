// Mallas curriculares UdeC, una por carrera. Se carga BAJO DEMANDA igual que las
// de las otras universidades: solo le sirve a quien estudia en la Universidad de
// Concepción.
//
// Trae seis carreras del Campus Concepción: Enfermería, Derecho, Psicología,
// Medicina, Odontología e Ingeniería Comercial.
// Enfermería sale del PDF «Malla Enfermería 2023» que enlaza su ficha de
// admisión (admision.udec.cl/enfermeria, pestaña «Malla Curricular», «Descarga
// la malla aquí»), leído el 2026-12-23.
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

// ─── Facultad de Ciencias Jurídicas y Sociales ────────────────────────────────
// Derecho del Campus Concepción. Sale del PDF «DERECHO · Facultad de Ciencias
// Jurídicas y Sociales» que enlaza su ficha de admisión (admision.udec.cl/derecho,
// «Descarga la malla aquí»), leído como imagen el 2026-12-25. «Derecho – Chillán»
// tiene su propia ficha y no se carga acá.
//
// Fuera «Complementario» (1.°) y los cuatro «Electivo» (10.°), que no nombran un
// curso. Fuera también «Memoria de Prueba»: según la nota al pie reemplaza a tres
// de esos electivos, es la titulación optativa y no un ramo fijo del semestre.
// El PDF escribe «Il» con ele en varios ramos; aquí va «II». El resto, tal cual.
MALLAS_UDEC_EXTRA['UDEC-DERECHO']={
  1:['Instituciones Políticas','Economía y Contabilidad','Introducción al Derecho I','Derecho Romano I'],
  2:['Fundamentos del Derecho Internacional Público','Persona y Acto Jurídico','Fundamentos del Derecho Procesal','Introducción al Derecho II','Derecho Romano II','Historia Constitucional de Chile'],
  3:['Fundamentos de Derecho Constitucional I','Derechos Reales','Derecho Procesal Orgánico','Régimen Económico','Teoría General del Derecho del Trabajo','Historia del Derecho'],
  4:['Fundamentos de Derecho Constitucional II','Teoría General de las Obligaciones','Normas Comunes a Todo Procedimiento','Introducción al Derecho Penal','Contrato de Trabajo','Expresión Jurídica I'],
  5:['Teoría General de los Derechos Fundamentales','Responsabilidad Civil y Prueba','Procedimientos Declarativos Comunes','Teoría del Delito','Derecho Colectivo del Trabajo','Negocios Jurídicos Mercantiles'],
  6:['Derecho Administrativo I','Contratos Civiles','Medios de Impugnación','Iter Crimen, Participación Criminal y Determinación de la Sanción Penal','Derecho Procesal del Trabajo','Derecho Societario'],
  7:['Derecho Administrativo II','Derecho de Familia','Ejecución y Procedimientos Especiales','Delitos Contra la Vida, la Integridad Corporal y la Libertad','Seguridad Social','Títulos de Crédito'],
  8:['Derecho Tributario I','Derecho Sucesorio','Proceso Penal','Delitos Contra la Propiedad','Expresión Jurídica II','Derecho Concursal'],
  9:['Derecho Tributario II','Derecho Internacional Privado y Comparado','Litigación','Derecho Ambiental','Investigación Jurídica','Derecho Urbano'],
  10:['Resolución Alternativa de Conflictos','Filosofía del Derecho'],
};

// ─── Facultad de Ciencias Sociales ────────────────────────────────────────────
// Psicología del Campus Concepción. Sale del PDF «PSICOLOGÍA · Facultad de
// Ciencias Sociales» que enlaza su ficha de admisión (admision.udec.cl/psicologia,
// «Descarga la malla aquí»), leído como imagen el 2026-12-25.
//
// Fuera «Complementaria 1» (5.°) y «Electiva 1», «Electiva 2» y «Electiva 3»
// (7.°, 9.° y 10.°), que no nombran un curso. Quedan «Práctica Profesional I» y
// «Práctica Profesional II» (9.° y 10.°): son los únicos ramos con nombre de esos
// semestres y llevan nota, como los internados de Enfermería. El resto, tal cual,
// con el guion de «Bases Biológicas del Comportamiento-Psicología».
MALLAS_UDEC_EXTRA['UDEC-PSICOLOGIA']={
  1:['Bases Biológicas del Comportamiento-Psicología','Epistemología','Procesos Psicológicos','Bases Sociales del Comportamiento','Introducción a la Psicología'],
  2:['Neurociencia','Ciclo Vital I','Introducción a la Psicología Social','Enfoques Psicológicos I','Taller de Desarrollo Personal','Inglés Comunicativo I Nivel Básico'],
  3:['Salud Mental y Psicopatología I','Ciclo Vital II','Psicología de los Grupos','Psicología de la Personalidad','Enfoques Psicológicos II','Inglés Comunicativo II Nivel Elemental'],
  4:['Salud Mental y Psicopatología II','Metodología Cualitativa de la Investigación','Problemas Psicosociales','Evaluación Psicológica','Psicología de la Familia y Pareja','Proyecto Integrativo'],
  5:['Clínica Psicológica Cognitivo Conductual','Metodología Cuantitativa de la Investigación','Psicología Comunitaria','Evaluación en Niñez y Adolescencia','Psicología Organizacional y del Trabajo'],
  6:['Clínica Psicológica Psicodinámica','Clínica Psicológica Humanista','Diseño de Proyectos de Investigación en Psicología','Evaluación Psicológica en Adultez','Psicología de los Recursos Humanos y Cambio Organizacional','Psicología Educacional I'],
  7:['Clínica Psicológica Sistémica','Clínica Psicológica Infanto Juvenil','Seminario I','Psicología de la Salud','Psicología Educacional II'],
  8:['Seminario II','Taller de Competencias de Investigación Aplicada','Asignatura Integradora I','Asignatura Integradora II'],
  9:['Práctica Profesional I'],
  10:['Práctica Profesional II'],
};

// ─── Facultad de Medicina ─────────────────────────────────────────────────────
// Medicina del Campus Concepción. Sale del PDF «MEDICINA · Facultad de Medicina»
// que enlaza su ficha de admisión (admision.udec.cl/medicina, «Descarga la malla
// aquí»), leído como imagen el 2026-12-26. Dura 14 semestres (SEM I a SEM XIV).
//
// Fuera los dos «Electivo» (7.° y 9.°) y «Complementario» (8.°), que no nombran un
// curso. Quedan los internados (11.° a 14.°), que tienen nota; «Internado de
// Especialidades» es un solo ramo: su lista (Dermatología, Medicina Legal…) son
// rotaciones dentro de él. Los casilleros que abarcan dos semestres van en el
// primero: «Anatomía Integrada» (I-II) en 1.° y «Especialidades Médicas» (IX-X)
// en 9.°. Los tres «Integrado» son trimestrales con rotación de grupo: van donde
// los dibuja el PDF (1.er y 2.° trimestre en 9.°, 3.er trimestre en 10.°); quien
// rote en otro orden los mueve a mano. Sin los asteriscos de nota al pie. El
// resto, tal cual, con «Inglés comunicativo 1…» en minúscula y con número.
MALLAS_UDEC_EXTRA['UDEC-MEDICINA']={
  1:['Química General y Orgánica Básica','Biología Celular','Introducción a la Práctica Médica','Anatomía Integrada','Autocuidado y Desarrollo para el Rol Profesional'],
  2:['Bioquímica y Biología Molecular','Histología Humana','Salud Pública y Promoción de la Salud'],
  3:['Fisiología I','Embriología Humana','Bioética I: Relación Clínica','Herramientas Básicas para la Investigación','Microbiología','Inglés comunicativo 1 Nivel Básico'],
  4:['Fisiología II','Inmunología','Investigación en Salud','Desarrollo Biopsicosocial y Salud Mental','Inglés comunicativo 2 Nivel Básico Alto'],
  5:['Fisiopatología Medicina','Farmacología','Semiología','Patología General','Inglés comunicativo 3 Nivel Preintermedio'],
  6:['Medicina Interna I','Anatomía Patológica','Taller de Integración Biomédica','Prevención Clínica y Salud Familiar'],
  7:['Medicina Interna II','Geriatría y Gerontología','Epidemiología'],
  8:['Administración en Salud','Patología Quirúrgica','Bioética II: Problemas Bioéticos al Final y al Inicio de la Vida'],
  9:['Especialidades Médicas','Integrado de Obstetricia y Ginecología','Integrado de Pediatría'],
  10:['Integrado de Salud Mental'],
  11:['Internado de Especialidades'],
  12:['Internado de Pediatría','Internado de Obstetricia y Ginecología'],
  13:['Internado de Cirugía','Internado de Salud Pública y Medicina Familiar'],
  14:['Internado de Medicina Interna','Internado de Neurología'],
};

// ─── Facultad de Odontología ──────────────────────────────────────────────────
// Odontología del Campus Concepción. Sale del PDF «ODONTOLOGÍA · Facultad de
// Odontología» que enlaza su ficha de admisión (admision.udec.cl/odontologia,
// «Descarga la malla aquí»), leído el 2026-12-26. Dura 11 semestres (SEM I a
// SEM XI). Fuera los ocho «Electivos/Complementarios» (3.° a 10.°), que no
// nombran un curso. Queda el «Internado en Salud Familiar y Comunitaria» (11.°).
// Los números romanos van con I mayúscula, como se ven en la imagen (la capa de
// texto del PDF trae varios con «l» minúscula). El resto, tal cual.
MALLAS_UDEC_EXTRA['UDEC-ODONTOLOGIA']={
  1:['Biología Celular','Introducción a la Odontología','Innovación y Emprendimiento','Anatomía Descriptiva','Física Aplicada a la Odontología','Química General','Inglés Comunicativo I Nivel Básico'],
  2:['Histología Humana','Odontología Integrada I','Salud Pública I','Fundamentos de Bioseguridad y Calidad en la Atención Clínica Odontológica','Anatomía Topográfica Cabeza y Cuello','Química Orgánica Básica','Inglés Comunicativo II Nivel Básico Alto'],
  3:['Embriología e Histología Bucodentaria','Bioquímica en Odontología','Fisiología Celular y Neurociencia','Fundamentos de Materiales Dentales','Odontología Integrada II','Salud Pública II'],
  4:['Fisiología de Sistemas','Microbiología e Inmunología','Odontología Integrada III','Fisiología Oral','Imagenología','Crecimiento y Desarrollo Craneofacial','Metodología de la Investigación'],
  5:['Fisiopatología','Odontología Integrada IV','Oclusión I','Cariología','Fundamentos para el Diagnóstico de Salud Oral','Seguridad y Calidad en la Atención Clínica Odontológica'],
  6:['Farmacología en Odontología','Odontología Integrada V','Oclusión II','Fundamentos de Patología','Anestesiología Oral','Diagnóstico Integrado'],
  7:['Rehabilitación Oral','Endodoncia','Patología Oral I','Odontopediatría I','Proyecto de Investigación I','Periodoncia','Urgencias Odontológicas'],
  8:['Patología Oral II','Odontología Legal y Forense','Ortodoncia','Odontopediatría II','Cirugía Oral I','Clínica Integrada I'],
  9:['Clínica Integrada II','Odontopediatría III','Proyecto de Investigación II','Cirugía Oral II','Cuidados Paliativos y Odontogeriatría'],
  10:['Clínica Integrada III','Odontopediatría IV','Cirugía Oral III','Gestión y Administración'],
  11:['Internado en Salud Familiar y Comunitaria'],
};

// ─── Facultad de Ciencias Económicas y Administrativas ────────────────────────
// Ingeniería Comercial del Campus Concepción. Sale del PDF «INGENIERÍA
// COMERCIAL · Facultad de Ciencias Económicas y Administrativas» que enlaza su
// ficha de admisión (admision.udec.cl/ingenieria-comercial, «Descarga la malla
// aquí»), leído el 2026-12-26. Dura 10 semestres. Desde el 7.° el PDF se parte
// en dos líneas (Administración de Empresas y Ciencias Económicas): solo va el
// tronco común, que en el 7.° son los dos ramos que ambas repiten; del 8.° al
// 10.° no hay ramos comunes. Fuera «Formación General I» y «II» y los electivos
// de licenciatura y profesionales, que no nombran un curso.
MALLAS_UDEC_EXTRA['UDEC-INGENIERIA-COMERCIAL']={
  1:['Gestión de Empresas','Cálculo I','Economía I','Álgebra I','Derecho Corporativo I'],
  2:['Gestión de Personas I','Cálculo II','Economía II','Álgebra II','Contabilidad I'],
  3:['Microeconomía I','Cálculo III','Tecnologías de la Información I','Estadística I','Contabilidad II'],
  4:['Macroeconomía I','Cálculo Financiero','Tecnologías de la Información II','Contabilidad de Costos','Inglés Comunicativo I Nivel Principiante','Estadística II'],
  5:['Finanzas I','Gestión de Marketing I','Derecho Corporativo II','Microeconomía II','Inglés Comunicativo II Nivel Elemental','Métodos Cuantitativos'],
  6:['Finanzas II','Gestión de Operaciones','Econometría I','Macroeconomía II','Inglés Comunicativo III Nivel Básico','Administración Estratégica I'],
  7:['Evaluación de Proyectos','Inglés Comunicativo IV Nivel Básico Alto'],
};
