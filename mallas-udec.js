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

// Bioquímica: https://admision.udec.cl/wp-content/uploads/2024/08/Bioquimica.pdf
MALLAS_UDEC_EXTRA['UDEC-BIOQUIMICA']={
  1:['Química General I','Matemática I','Biología Celular Básica','Física I','Taller I: Orientación Universitaria'],
  2:['Química General II','Matemática II','Biología Integral','Física II','Español Académico'],
  3:['Química Orgánica I','Química Inorgánica I','Histología Humana','Termodinámica y Cinética Básica','Inglés Comunicativo 1 Nivel Básico'],
  4:['Química Orgánica II','Química Analítica','Taller II: Bioquímica y Biotecnología','Seminario de Investigación','Inglés Comunicativo 2 Nivel Básico'],
  5:['Química Orgánica III','Análisis Instrumental I','Fisiología Humana','Bioestadística','Inglés Comunicativo 3'],
  6:['Biofísica','Análisis Instrumental II','Fisiopatología Humana','Bioseguridad y Garantía de Calidad'],
  7:['Bioquímica I: Enzimología y Metabolismo','Inmunología','Microbiología','Orientación Profesional'],
  8:['Bioquímica II: Biología Molecular','Bioquímica Clínica I','Microbiología Diagnóstica y Aplicada','Bioinformática','Administración de Empresas','Internado I'],
  9:['Unidad de Investigación','Bioquímica Clínica II','Farmacología','Metodología de la Investigación'],
  10:['Formulación de Proyecto de Investigación','Hematología','Bioprocesos Industriales','Internado II'],
};

// Arquitectura: https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Arquitectura.pdf
MALLAS_UDEC_EXTRA['UDEC-ARQUITECTURA']={
  1:['Arquitectura Contemporánea','Análisis de Proyecto','Expresión Arquitectónica I','Arquitectura y Estructuras','Orientación Profesional','Comunicación'],
  2:['Arquitectura en Chile','Introducción al Proyecto','Expresión Arquitectónica II','Arquitectura y Medio Ambiente','Matemática Aplicada','TIC'],
  3:['Conceptos Básicos de Ciudad','Proyecto 1 Hombre, Arquitectura y Ciudad','Expresión Arquitectónica III','Arquitectura y Energías','Inglés I','Física de los Materiales'],
  4:['Ciudad y Territorio','Proyecto 2 Hombre, Arquitectura y Territorio','Sistemas I: La Estructura','Principios de Administración y Contratos','Inglés II'],
  5:['Teoría de la Arquitectura','Proyecto 3 Arquitectura, Barrio y Espacio Público','Sistemas II: La Envolvente','Conceptos Estructurales I','Legislación y Normativas'],
  6:['Teoría del Urbanismo','Proyecto 4 Arquitectura, Ciudad y Sistemas','Sistemas III: Instalaciones','Conceptos Estructurales II','Gestión de Proyectos'],
  7:['Metodologías de la Investigación','Proyecto 5 Arquitectura y Estándares Ambientales I','Proyecto Constructivo I: La Estructura','Materiales, Cálculos y Costos'],
  8:['Seminario de Investigación','Proyecto 6 Arquitectura y Estándares Ambientales II','Proyecto Constructivo II: La Envolvente'],
};

// Ciencias Físicas: https://admision.udec.cl/wp-content/uploads/2025/05/Ciencias-Fisicas.pdf
MALLAS_UDEC_EXTRA['UDEC-CIENCIAS-FISICAS']={
  1:['Física Computacional I','Mecánica I','Álgebra I','Cálculo I'],
  2:['Laboratorio de Mecánica I','Mecánica II','Álgebra II','Cálculo II'],
  3:['Física Ondulatoria','Laboratorio de Mecánica II','Ecuaciones Diferenciales Ordinarias','Cálculo III'],
  4:['Electromagnetismo','Física Computacional II','Termodinámica','Tópicos en Física I'],
  5:['Física Matemática I','Laboratorio de Óptica y Termodinámica','Óptica','Teoría de Circuitos'],
  6:['Física Matemática II','Laboratorio de Electromagnetismo y Circuitos','Laboratorio de Instrumentación','Mecánica Clásica I','Filosofía de las Ciencias'],
  7:['Electrodinámica I','Física Computacional III','Laboratorio de Física Contemporánea','Mecánica Cuántica I','Mecánica de Fluidos'],
  8:['Física del Estado Sólido','Física Estadística I','Laboratorio de Investigación','Tópicos en Física II'],
};

// Bachillerato en Humanidades: https://admision.udec.cl/wp-content/uploads/2026/08/Bachillerato-en-Humanidades.pdf
MALLAS_UDEC_EXTRA['UDEC-BACHILLERATO-HUMANIDADES']={
  1:['Problemas del Mundo Clásico','Metodología de la Investigación Cualitativa I','Filosofía Antigua','Lógica','Obras Clásicas de la Humanidad','Inglés Comunicativo 1 Nivel Principiante'],
  2:['Historia Cultural de Occidente Medieval','Metodología de la Investigación Cualitativa II','Pensamiento Filosófico Político Medieval','Español Académico','Literatura Española Medieval','Inglés Comunicativo 2 Nivel Elemental'],
};

// Astronomía: https://admision.udec.cl/wp-content/uploads/2026/10/Astronomia.pdf
MALLAS_UDEC_EXTRA['UDEC-ASTRONOMIA']={
  1:['Mecánica I','Astronomía I','Cálculo I','Álgebra I'],
  2:['Mecánica II','Astronomía II','Cálculo II','Álgebra II'],
  3:['Física Ondulatoria','Astronomía Práctica','Cálculo III','Ecuaciones Diferenciales Ordinarias'],
  4:['Electromagnetismo','Termodinámica','Programación Astronómica','Estadística para Astronomía','Inglés Comunicativo Nivel Básico I'],
  5:['Física-Matemática I','Óptica','Astronomía Observacional','Análisis de Datos Astronómicos','Inglés Comunicativo Nivel Básico II'],
  6:['Física-Matemática II','Mecánica Clásica I','Astrofísica Galáctica','Astrofísica Estelar','Escritura Académica y Profesional para Astronomía'],
  7:['Electrodinámica I','Mecánica Cuántica I','Filosofía de las Ciencias','Inglés Comunicativo Nivel Intermedio I','Seminario'],
  8:['Física Estadística I','Radioastronomía','Astrofísica Extragaláctica','Inglés Comunicativo Nivel Intermedio II'],
  9:['Proyecto de Tesis','Cosmología','Física Atómica y Nuclear'],
  10:['Tesis'],
};

// Auditoría: https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Auditoria.pdf
MALLAS_UDEC_EXTRA['UDEC-AUDITORIA']={
  1:['Tecnologías de la Información','Matemática Elemental','Administración de Empresas I','Microeconomía','Derecho Civil y Comercial'],
  2:['Álgebra','Administración de Empresas II','Contabilidad Elemental','Macroeconomía','Derecho Laboral y Previsional','Comunicación Oral y Escrita'],
  3:['Sistemas de Información I','Cálculo','Administración de Recursos Humanos','Contabilidad General I','Derecho Tributario I','Cálculo Financiero'],
  4:['Estadística I','Marketing','Contabilidad General II','Comercio Exterior','Derecho Tributario II'],
  5:['Sistemas de Información II','Estadística II','Derecho Tributario III','Contabilidad General III','Costos I','Ética en las Empresas'],
  6:['Auditoría I','Administración Pública','Contabilidad Superior','Finanzas I','Costos II'],
  7:['Auditoría II','Contabilidad Aplicada','Control de Gestión','Finanzas II','Metodología de la Información'],
  8:['Auditoría de Sistemas','Auditoría de Estados Financieros','Evaluación de Proyectos','Auditoría Tributaria','Seminario de Título'],
};

// Biología: https://admision.udec.cl/wp-content/uploads/2020/09/Malla-Biologia-1.pdf
MALLAS_UDEC_EXTRA['UDEC-BIOLOGIA']={
  1:['Comunicación y Orientación Profesional y Personal','Introducción a las Ciencias de la Biología','Química General','Matemática I','Inglés Comunicativo I Nivel Principiante'],
  2:['Biología, Ambiente y Vida','Biología Celular','Bioinorgánica','Matemática II','Inglés Comunicativo II Nivel Elemental'],
  3:['Diversidad Vegetal I','Diversidad Animal I','Química Orgánica Básica','Física I','Bioestadística'],
  4:['Diversidad Vegetal II','Diversidad Animal II','Taller Integrado de Biodiversidad','Física II (Campos y Ondas)','Bioestadística Computacional Aplicada','Bioquímica'],
  5:['Microbiología General','Diversidad Animal III','Genética','Fundamentos de Geociencias'],
  6:['Biología Molecular','Diversidad Vegetal III','Ecología','Fisiología Vegetal','Fisiología Animal'],
  7:['Diseño y Gestión de Proyectos','Filosofía de la Investigación Biológica','Práctica Profesional','Evolución'],
  8:['Biogeografía','Legislación y Normativa Ambiental','Unidad de Investigación','Campaña de Terreno'],
  9:['Evaluación de Impacto Ambiental sobre el Sistema Natural','Manejo y Conservación de Recursos Naturales','El Sistema de Información Geográfica (SIG)','Proyecto de Seminario de Título'],
  10:['Seminario de Título'],
};

// Artes Visuales: https://admision.udec.cl/wp-content/uploads/2025/10/Artes-Visuales.pdf
MALLAS_UDEC_EXTRA['UDEC-ARTES-VISUALES']={
  1:['Taller de Iniciación al Dibujo','Taller de Iniciación en Color','Taller de Iniciación en Volumen','Introducción a la Teoría del Arte','Español Académico para Humanidades'],
  2:['Taller de Croquis','Taller de Color','Taller de Volumen','Taller de Procesamiento Digital de la Imagen','Introducción a la Historia del Arte','Nociones Proyectuales'],
  3:['Taller de Ejercicios de Aplicación','Teorías del Análisis Visual','Arte Moderno','Arte Chileno y Latinoamericano','Recursos Proyectuales'],
  4:['Taller de Proyectos de Aplicación','Arte Contemporáneo','Arte Chileno Contemporáneo'],
  5:['Taller de Producción Visual 1','Teoría de la Producción Visual','Metodología de la Investigación'],
  6:['Taller de Producción Visual 2','Seminario de Teoría 1','Museología y Mediación'],
  7:['Taller de Grado 1','Seminario de Teoría 2'],
  8:['Taller de Grado 2','Discurso Escrito de la Producción Artístico-Visual','Bases para la Gestión Cultural','Comunicación y Circulación del Arte'],
};

// Bioingeniería: https://admision.udec.cl/wp-content/uploads/2025/05/Bioingenieria.pdf
MALLAS_UDEC_EXTRA['UDEC-BIOINGENIERIA']={
  1:['Introducción a la Bioingeniería','Bioseguridad','Física I','Álgebra','Química General','Inglés Comunicativo 1 Nivel Básico'],
  2:['Biología Celular','Comunicación Estratégica','Física II','Cálculo en una Variable','Química Orgánica I','Inglés Comunicativo 2 Nivel Básico Alto'],
  3:['Métodos Bioestadísticos para Bioingeniería','Histología y Embriología','Métodos Numéricos para Bioingeniería','Química Orgánica II','Principios de Economía'],
  4:['Bioquímica','Bioética','Innovación y Emprendimiento en Ciencias','Gestión Organizacional','Programación','Fisicoquímica Macromolecular'],
  5:['Análisis Instrumental','Bioinformática Estructural y Evolución Molecular','Biología Molecular','Microbiología I','Evaluación de Proyectos Económicos'],
  6:['Biotecnología Ambiental','Ingeniería Genética y Teoría de Ciencias Ómicas','Inteligencia Artificial y Ciencia de Datos','Fisiología de Sistemas','Microbiología II','Introducción a los Bioprocesos'],
  7:['Bioinformática de Ciencias Ómicas','Farmacología Aplicada','Fisiopatología para Bioingeniería','Gestión Operacional','Operaciones de Bioingeniería I'],
  8:['Ecosistema Emprendedor y Proyectos de Inversión','Unidad de Investigación','Operaciones de Bioingeniería II','Aspectos Ambientales de Procesos Productivos Alternativos'],
  9:['Habilitación Profesional I','Práctica Profesional de Verano'],
  10:['Habilitación Profesional II'],
};

// Bachillerato en Ciencias e Innovación: https://admision.udec.cl/wp-content/uploads/2025/08/Bachillerato-en-Ciencias-1.pdf
MALLAS_UDEC_EXTRA['UDEC-BACHILLERATO-CIENCIAS-INNOVACION']={
  1:['Matemáticas I','Química General I','Biología General','TIC e IA para la Ciencia e Innovación','Liderazgo Transformacional'],
  2:['Matemáticas II','Química General II','Física General','Coaching Vocacional','Metodologías de Innovación y Creatividad'],
  3:['Innovación y Emprendimiento en Ciencias'],
  4:['Ecosistema Emprendedor y Proyectos de Innovación'],
};
