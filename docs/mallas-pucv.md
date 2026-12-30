# Mallas PUCV: fuentes y decisiones

Revisión del 2026-12-14, vuelta a comparar el 2026-12-22 (los 82 PDF tenían el
mismo SHA-256). Entra toda la oferta de pregrado de
[pucv.cl/pucv/pregrado](https://www.pucv.cl/pucv/pregrado): 90 opciones
declarables, 86 con malla. Las menciones y
especializaciones con plan propio (Agronomía, Educación Básica, Educación
Especial, Física, Artes Musicales, Tecnología Médica) son opciones aparte, con
alias al nombre de la carrera para que el buscador las junte.

Ingeniería Civil sigue con la malla del 2026-11-27, sacada de su escuela
(eic.pucv.cl); no se tocó porque ya hay cuentas con ella. Detalle al final.

## De dónde sale

Cada ficha de carrera en pucv.cl enlaza un PDF «Plan de Estudio» con la malla
vigente y su decreto (DRA). `www.pucv.cl` responde 403 a un `curl` del HTML,
así que la lista de fichas y enlaces se sacó con el navegador; los PDF sí se
bajan con `curl` desde el Mac. Se leyeron con `pdftotext -bbox`: cada casillero
va a la columna del encabezado «N Semestre» más cercana y las líneas de un
mismo casillero se juntan.

## Criterio

Mismo que las otras universidades:

- **Fuera:** Formación Fundamental N, Optativo N (y sus variantes «Optativo de
  Presentación», «Científico Técnico o Artístico Humanista»), Electivo, las
  prácticas sueltas (Práctica Profesional, Práctica 1 Laboral, Práctica 2
  Profesional) y los rótulos que no son ramo («Ciclo del Oficio»,
  «Licenciatura», «Título Profesional»).
- **Quedan:** Antropología Cristiana, Ética Cristiana, Inglés 1 a 4, las
  prácticas con nombre (Práctica Docente Inicial/Intermedia/Final, Práctica
  Integrada N, Práctica Coral N), las pasantías clínicas, talleres y seminarios
  de título, memoria y tesis.
- Un ramo repetido va solo la primera vez.
- `semestres` es la duración del PDF, aunque el último semestre quede sin ramos
  (por ejemplo Kinesiología, con prácticas profesionales en 9.º y 10.º).
- En Tecnología Médica el PDF marca con «*» los requisitos debajo de cada ramo;
  esas líneas no son ramos y quedan fuera.

**No es transcripción literal:** los PDF escriben en MAYÚSCULAS. Van con
mayúscula inicial, artículos y preposiciones en minúscula y siglas (BIM, EEFF,
PYMES) y números romanos en mayúscula. «ESTADIS- TICA» (corte de línea) se unió.

## Mallas

| Opción en GradeHub | Código | Documento | Decreto | Ramos | Sem. | SHA-256 |
|---|---|---|---|---|---|---|
| Ingeniería Civil | `PUCV-INGENIERIA-CIVIL` | [`plan_de_estudios_ingenieria_civil_pucv_2021.pdf`](https://eic.pucv.cl/wp-content/uploads/2022/12/plan_de_estudios_ingenieria_civil_pucv_2021.pdf) | DRA 2/2020 | 49 | 11 | `1aaaa6fbbaa31952de47b0708cb9579ff53419f6fb81ca1351ba65170c9c4a75` |
| Arquitectura | `PUCV-ARQUITECTURA` | [`arquitectura_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608153026/arquitectura_act__1_.pdf) | DRA 35/2017 mod. por DRA 9/2023 | 41 | 11 | `3d26f03ed80efc03ef7442cf4d38da13e91142e3b2adfbffed0b7ef181cf89ba` |
| Diseño | `PUCV-DISENO` | [`diseno_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608161054/diseno_act__1_.pdf) | DRA 37/2017 mod. por DRA 10/2023 | 32 | 10 | `f216bef9663edaf59161af7bc19d121bc9fdf823fe5edb01aad24a9ddd3668bb` |
| Licenciatura en Filosofía | `PUCV-LICENCIATURA-EN-FILOSOFIA` | [`licenciatura_en_filosofia_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611141119/licenciatura_en_filosofia_act__1_.pdf) | DRA 53/2021 | 40 | 8 | `e738e926eeeae0ef4c7895401d8f7ea0e2e7b810b29bcf9ac957c0b4325534d4` |
| Licenciatura en Lingüística y Literatura Hispanoamericana | `PUCV-LICENCIATURA-EN-LINGUISTICA-Y-LITERATURA-HISPANOAMERICANA` | [`licenciatura_en_linguistica_y_literatura_hispanoamericana_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611144523/licenciatura_en_linguistica_y_literatura_hispanoamericana_act.pdf) | DRA 44/2024 mod. por DRA 52/2025 | 38 | 8 | `9c7f965a06f0d09917e1aca91d30e382f60d5bd9e1c742684cca6f70b985a0bc` |
| Licenciatura en Lingüística Aplicada | `PUCV-LICENCIATURA-EN-LINGUISTICA-APLICADA` | [`licenciatura_en_linguistica_aplicada_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611144523/licenciatura_en_linguistica_aplicada_act.pdf) | DRA 35/2024 mod. por DRA 51/2025 | 38 | 8 | `d7eefa5586d0b1b7e178db9f35457364bda005b6ddc829fbc81d675197a01c40` |
| Licenciatura en Arte | `PUCV-LICENCIATURA-EN-ARTE` | [`licenciatura_en_arte_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608163933/licenciatura_en_arte_act__1_.pdf) | DRA 65/2016 mod por DRA 8/2023 | 46 | 8 | `f2a08d3fb988da9de1b614f325b22aa3077b6b84bfe3395da3fb2aa355c2502e` |
| Bachillerato en Ciencias | `PUCV-BACHILLERATO-EN-CIENCIAS` | [`bachillerato_en_ciencias_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609231856/bachillerato_en_ciencias_act.pdf) | DRA 62/2004 mod. por DRA 4/2011, DRA 29/2014, DRA 24/2017, DRA 50/2018 y DRA 36/2021 | 6 | 4 | `2da71b839c0451ae14060b4f60c73b03a0f3c2bd9f1b79e6e8fe23c9b8a9aaf9` |
| Pedagogía en Matemáticas | `PUCV-PEDAGOGIA-EN-MATEMATICAS` | [`pedagogia_en_matematicas_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608174905/pedagogia_en_matematicas_act.pdf) | DRA 52/2021 | 44 | 10 | `540847216f16745ff8fb92aa130f70a158f3ffffc76e90fde13d59f7e5124eeb` |
| Licenciatura en Matemáticas | `PUCV-LICENCIATURA-EN-MATEMATICAS` | [`licenciatura_en_matematicas_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150709/20150709172149/licenciatura_en_matematicas_act__1_.pdf) | DRA 55/2021 mod. por DRA 27/2022 y DRA 7/2025 | 33 | 8 | `ae29375bea281276629ee3e42ddbfbfe611054d7fed1d5ba3f9e5599f25c7528` |
| Pedagogía en Física y Ciencias Naturales | `PUCV-PEDAGOGIA-EN-FISICA-Y-CIENCIAS-NATURALES` | [`pedagogia_en_fisica_y_ciencias_naturales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609215532/pedagogia_en_fisica_y_ciencias_naturales_act.pdf) | — | 57 | 10 | `25b41f872c673b9aa8aa4aad89288f3cde01a2976d7d65f12a43c8ff71c1a18e` |
| Licenciatura en Física | `PUCV-LICENCIATURA-EN-FISICA` | [`licenciatura_en_fisica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609221514/licenciatura_en_fisica_act.pdf) | DRA 73/2015 mod. por DRA 55/2020 | 36 | 8 | `17ff29bf8bd81db97ecfca190f7a3192445841d62191bc100c3d392a377a4a24` |
| Licenciatura en Física mención Astronomía | `PUCV-LICENCIATURA-EN-FISICA-MENCION-ASTRONOMIA` | [`licenciatura_en_fisica___mencion_astronomia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609221514/licenciatura_en_fisica___mencion_astronomia_act.pdf) | DRA 75/2015 mod. por DRA 56/2020 (MENCION ASTRONOMIA) | 39 | 8 | `75e46e5e25c59b8124b0e8c4d7fa40e9405c35811cef838463cf6b2df46e44a1` |
| Pedagogía en Biología y Ciencias Naturales | `PUCV-PEDAGOGIA-EN-BIOLOGIA-Y-CIENCIAS-NATURALES` | [`pedagogia_en_biologia_y_ciencias_naturales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608172458/pedagogia_en_biologia_y_ciencias_naturales_act.pdf) | DRA 32/2024 | 58 | 10 | `a56c328ff769e74cebc715a55589f1de083197a0ffff616f1307eb1a57cd0c9c` |
| Licenciatura en Biología | `PUCV-LICENCIATURA-EN-BIOLOGIA` | [`licenciatura_en_biologia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608173605/licenciatura_en_biologia_act.pdf) | — | 35 | 8 | `3e030872e64056c4a9e3313f95530fe664136c746ba90ddb8a5b4993ed9dd23c` |
| Pedagogía en Química y Ciencias Naturales | `PUCV-PEDAGOGIA-EN-QUIMICA-Y-CIENCIAS-NATURALES` | [`pedagogia_en_quimica_y_ciencias_naturales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609223127/pedagogia_en_quimica_y_ciencias_naturales_act.pdf) | DRA 33/2024 | 54 | 10 | `50b8c114f14da93f97957d3d417e6249a10b8b71c6a00a3156d0cc61c2e71331` |
| Bioquímica | `PUCV-BIOQUIMICA` | [`bioquimica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609225712/bioquimica_act.pdf) | DRA 1/2013 mod. por DRA 24/2014 | 40 | 10 | `47dc77640299ab4202f5c1af3a75f75edf637a4606070da87769c9e9d57a815a` |
| Química Industrial | `PUCV-QUIMICA-INDUSTRIAL` | [`quimica_industrial_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150609/20150609224530/quimica_industrial_act.pdf) | — | 40 | 10 | `7400061eebf118b323cec9b476794f2a4de91b6e14fafb624a89f173cb632f69` |
| Química y Farmacia | `PUCV-QUIMICA-Y-FARMACIA` | [`quimica_y_farmacia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20250819/20250819211350/quimica_y_farmacia_act.pdf) | — | 48 | 11 | `83c7482afee42e26e13f05d29f4c578bc69848916199696d84a5cdaeb482cef4` |
| Tecnología Médica mención Bioanálisis Clínico | `PUCV-TECNOLOGIA-MEDICA-MENCION-BIOANALISIS-CLINICO` | [`malla_bioanalisis_2025__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_bioanalisis_2025__1_.pdf) | — | 46 | 10 | `17a45bec4e65c0583060c6d11ba4cfdd5fc94e07172cdbccd32eb49bf1eaeb98` |
| Tecnología Médica mención Imagenología | `PUCV-TECNOLOGIA-MEDICA-MENCION-IMAGENOLOGIA` | [`malla_imagenologia_2025__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_imagenologia_2025__1_.pdf) | — | 47 | 10 | `0433bdb9325d995633346eafbf40ee1b59f5fc1a5e91017d5023fec42b0fecf1` |
| Tecnología Médica mención Oftalmología | `PUCV-TECNOLOGIA-MEDICA-MENCION-OFTALMOLOGIA` | [`malla_oftalmologia_2025__2_.pdf`](https://www.pucv.cl/pucv/site/docs/20150615/20150615183242/malla_oftalmologia_2025__2_.pdf) | — | 47 | 10 | `98c618e9afbabc59b9e7efff7be3dfbbab412b7ba9f21959c9c19780d93f1b89` |
| Kinesiología | `PUCV-KINESIOLOGIA` | [`kinesiologia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150608/20150608171004/kinesiologia_act.pdf) | DRA 42/2016 mod. por DRA 7/2022 | 44 | 10 | `684e27ae4863628a30cb012b9552c75bdbbb4620b063ce000907aa5a978b73f5` |
| Agronomía especialización Fruticultura | `PUCV-AGRONOMIA-ESPECIALIZACION-FRUTICULTURA` | [`agronomia___especializacion_fruticultura_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_fruticultura_act.pdf) | DRA 2/2013 mod. por DRA 5/2014, DRA 63/2014, DRA 65/2015, DRA 27/2018 y DRA 24/2023 | 56 | 10 | `1a62662225e7caba3ca10d2f9c1ecf8056fb1545f2aa7fad7873b7ef55e26bf0` |
| Agronomía especialización Gestión Ambiental | `PUCV-AGRONOMIA-ESPECIALIZACION-GESTION-AMBIENTAL` | [`agronomia___especializacion_gestion_ambiental_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_gestion_ambiental_act.pdf) | DRA 2/2013 mod. por DRA 5/2014, DRA 63/2014, DRA 65/2015, DRA 27/2018 y DRA 24/2023 | 56 | 10 | `5bcff6c1038aad6610bc80c4e85a24b21cf852a582729e593404b3f59d639031` |
| Agronomía especialización Hortalizas y Flores | `PUCV-AGRONOMIA-ESPECIALIZACION-HORTALIZAS-Y-FLORES` | [`agronomia___especializacion_hortalizas_y_flores_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_hortalizas_y_flores_act.pdf) | DRA 2/2013 mod. por DRA 5/2014, DRA 63/2014, DRA 65/2015, DRA 27/2018 y DRA 24/2023 | 56 | 10 | `f79165980c135e0ca0b25e5b23334d1b1d3701e88f1aa02a70325130087c34a4` |
| Agronomía especialización Viticultura y Enología | `PUCV-AGRONOMIA-ESPECIALIZACION-VITICULTURA-Y-ENOLOGIA` | [`agronomia___especializacion_viticultura_y_enologia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150529/20150529162022/agronomia___especializacion_viticultura_y_enologia_act.pdf) | DRA 2/2013 mod. por DRA 5/2014, DRA 63/2014, DRA 65/2015, DRA 27/2018 y DRA 24/2023 | 56 | 10 | `2aa5d4df01a96bf0a48046968ddaf2811952ae29fbd2c6375ab9f10620b80e8e` |
| Geografía | `PUCV-GEOGRAFIA` | [`geografia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610180920/geografia_act.pdf) | DRA 19/2016 | 47 | 10 | `7b2e22e8221c777af6103d27419d921b0b22b0a31a07b45bd6d2de3fc5ac2a8f` |
| Oceanografía | `PUCV-OCEANOGRAFIA` | [`oceanografia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610182037/oceanografia_act.pdf) | DRA 36/2024 | 44 | 10 | `b165cc5d0aa0d136ca0d1613b6ee5effed3ef56d0f1ff755e36bc7f9c2bc71b6` |
| Biología Marina | `PUCV-BIOLOGIA-MARINA` | [`biologia_marina_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610182037/biologia_marina_act.pdf) | DRA 37/2024 | 44 | 10 | `589983f2dfb72a523f11a12c53b4575c4d36a3534e215c7022161f2059e9380d` |
| Contador Auditor | `PUCV-CONTADOR-AUDITOR` | [`contador_auditor_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610184130/contador_auditor_act__1_.pdf) | DRA 1/2023 mod. por DRA 11/2024 | 57 | 10 | `957bf5336d313bb8523edc7ce679290467684f05f35376a554bf2719ab24f23d` |
| Ingeniería Comercial | `PUCV-INGENIERIA-COMERCIAL` | [`ingenieria_comercial_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610184940/ingenieria_comercial_act__1_.pdf) | DRA 32/2022 | 53 | 10 | `48d0d04ae5ee303c6bc196f24526a3283839a648e3c53053bb63a495074e46cc` |
| Ingeniería en Administración de Negocios | `PUCV-INGENIERIA-EN-ADMINISTRACION-DE-NEGOCIOS` | [`ingenieria_en_administracion_de_negocios_act.pdf`](https://www.pucv.cl/pucv/site/docs/20200922/20200922155442/ingenieria_en_administracion_de_negocios_act.pdf) | DRA 40/2020 | 37 | 8 | `b5f6656a61469dd0f33cff79fae99aa72da5f308d0e7aa65384f9b9c938fc0c6` |
| Periodismo | `PUCV-PERIODISMO` | [`periodismo_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610185743/periodismo_act.pdf) | DRA 3/2022 | 46 | 9 | `185fa1be84e75cc33ab7701483db87f093d26f15f7a1fa9e2659b6030f16c126` |
| Trabajo Social | `PUCV-TRABAJO-SOCIAL` | [`trabajo_social_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610190544/trabajo_social_act.pdf) | DRA 5/2022 | 49 | 10 | `f9c396544579be9f54cf7b8fd1b0615d8b06a556812818f95ef533964d149642` |
| Derecho | `PUCV-DERECHO` | [`derecho_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610191112/derecho_act.pdf) | DRA 20/2021 mod. por DRA 27/2024 y DRA 45/2024 | 59 | 10 | `fcd6baffce05908ebe5f90b0eb4f0b956a44ba3c7af2308a65e81ceef85de730` |
| Bachiller Canónico en Teología | `PUCV-BACHILLER-CANONICO-EN-TEOLOGIA` | [`bachillerato_canonico_en_teologia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612171924/bachillerato_canonico_en_teologia_act.pdf) | DRA 8/2022 (Bachiller Canónico en Teología - Licenciado en Teologia) | 63 | 10 | `83a220ec73e274a00dba09991b604bbca93ec2ba6254cc838b6f93fb54f347da` |
| Licenciatura en Ciencias Religiosas y Estudios Pastorales | `PUCV-LICENCIATURA-EN-CIENCIAS-RELIGIOSAS-Y-ESTUDIOS-PASTORALES` | [`licenciatura_en_ciencias_religiosas_y_estudios_pastorales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612173351/licenciatura_en_ciencias_religiosas_y_estudios_pastorales_act.pdf) | DRA 42/2023 | 48 | 8 | `f75f7f0f05a1eda05ac933b7abeac4fd67fbf17919ce99a3803a0b91b6830909` |
| Educación Parvularia | `PUCV-EDUCACION-PARVULARIA` | [`educacion_parvularia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610210524/educacion_parvularia_act.pdf) | DRA 45/2021 mod. por DRA 48/2025 | 58 | 10 | `068f8fab1d91d2dbe8e0c5411ef00f3aaf987d8b69f28f4314fa5b471ced1bbe` |
| Pedagogía en Educación Básica mención Ciencias Naturales | `PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-CIENCIAS-NATURALES` | [`pedagogia_en_educacion_basica___mencion_ciencias_naturales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_ciencias_naturales_act.pdf) | DRA 10/2022 mod. por DRA 45/2025 | 62 | 10 | `cf2d7e14fa0f6605288d1a5a867b590c158e402cf1244310289f796739abe71c` |
| Pedagogía en Educación Básica mención Historia y Ciencias Sociales | `PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-HISTORIA-Y-CIENCIAS-SOCIALES` | [`pedagogia_en_educacion_basica___mencion_historia_y_cs_sociales_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_historia_y_cs_sociales_act.pdf) | DRA 10/2022 mod. por DRA 45/2025 | 62 | 10 | `bf50899dabd867992d875493c90db0ebb2b3913f4a7602f0701fdc7b02790e77` |
| Pedagogía en Educación Básica mención Lenguaje y Comunicación | `PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-LENGUAJE-Y-COMUNICACION` | [`pedagogia_en_educacion_basica___mencion_lenguaje_y_comunicacion_act_1.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_lenguaje_y_comunicacion_act_1.pdf) | DRA 10/2022 mod. por DRA 45/2025 | 62 | 10 | `c6049f74283d3c52936e8a3b427f145ac7eb03fb6d6f4dc8929a7bf72a0a137c` |
| Pedagogía en Educación Básica mención Matemáticas | `PUCV-PEDAGOGIA-EN-EDUCACION-BASICA-MENCION-MATEMATICAS` | [`pedagogia_en_educacion_basica___mencion_matematicas_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610193528/pedagogia_en_educacion_basica___mencion_matematicas_act.pdf) | DRA 10/2022 mod. por DRA 45/2025 | 62 | 10 | `189562515955c096b6fe14bc8d19ac5bcfdac3e323f54481f61f013d603ec0d7` |
| Pedagogía en Educación Especial mención Dificultades del Aprendizaje | `PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DIFICULTADES-DEL-APRENDIZAJE` | [`pedagogia_en_educacion_especial___m_dificultades_del_aprendizaje_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610191901/pedagogia_en_educacion_especial___m_dificultades_del_aprendizaje_act.pdf) | DRA 46/2021 mod. por DRA 47/2025 | 53 | 10 | `698967cbf875e3adf00b171cb0dfd9933dcb310192e917f14f18154588f74bb2` |
| Pedagogía en Educación Especial mención Discapacidad Intelectual | `PUCV-PEDAGOGIA-EN-EDUCACION-ESPECIAL-MENCION-DISCAPACIDAD-INTELECTUAL` | [`pedagogia_en_educacion_especial___m_discapacidad_intelectual_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610191901/pedagogia_en_educacion_especial___m_discapacidad_intelectual_act.pdf) | DRA 46/2021 mod. por DRA 47/2025 | 53 | 10 | `a2c748b8a3dcb457a47e9e0482c842e91b59cfb26b79ef56e2751f601d9e515a` |
| Pedagogía en Inglés | `PUCV-PEDAGOGIA-EN-INGLES` | [`pedagogia_en_ingles_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611164106/pedagogia_en_ingles_act.pdf) | DRA 49/2021 | 46 | 10 | `4b420cc80e1710c66f45a9a024e8964277690798e1497bdd8c37bbaeb67ce97c` |
| Interpretación Inglés-Español | `PUCV-INTERPRETACION-INGLES-ESPANOL` | [`interpretacion_ingles_espanol_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611165234/interpretacion_ingles_espanol_act__1_.pdf) | DRA 18/2016 mod. por DRA 17/2021 | 39 | 9 | `f998819e38b64f6ce2e2d171bc7acd88b7e3c4e21ca25b460d2b5ef0fbeb171e` |
| Traducción Inglés-Español | `PUCV-TRADUCCION-INGLES-ESPANOL` | [`traduccion_ingles___espanol_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611165754/traduccion_ingles___espanol_act__1_.pdf) | DRA 11/2016 mod. por DRA 18/2021 | 39 | 9 | `1acbd112ef599deeb9c8e31203616b8036bc82edff6199419bd2f85116f778f4` |
| Pedagogía en Música | `PUCV-PEDAGOGIA-EN-MUSICA` | [`pedagogia_en_musica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610211153/pedagogia_en_musica_act.pdf) | DRA 37/2023 | 67 | 10 | `e151a2753c0d90f833e5c0b90175c6a0cab13e14074fec141b2551d3990bebed` |
| Licenciatura en Ciencias y Artes Musicales | `PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES` | [`licenciatura_en_ciencias_y_artes_musicales_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20170609/20170609093546/licenciatura_en_ciencias_y_artes_musicales_act__1_.pdf) | DRA 43/2023 | 54 | 8 | `1e362ae2e8d55c3000a4c81e7c766fb46ba1229addac9bccd5763dbf533a68ee` |
| Licenciatura en Ciencias y Artes Musicales mención Composición | `PUCV-LICENCIATURA-EN-CIENCIAS-Y-ARTES-MUSICALES-MENCION-COMPOSICION` | [`licenciatura_en_ciencias_y_artes_musicales___mencion_composicion_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20170609/20170609093546/licenciatura_en_ciencias_y_artes_musicales___mencion_composicion_act__1_.pdf) | DRA 44/2023 (Mención Composición) | 62 | 8 | `fe896f56455bd8f195f998a696563badbd5d52cd2775af6fb3bacd6dac27ce8e` |
| Interpretación Musical mención Instrumento Principal | `PUCV-INTERPRETACION-MUSICAL-MENCION-INSTRUMENTO-PRINCIPAL` | [`interpretacion_musical___mencion_instrumento_principal_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150610/20150610211857/interpretacion_musical___mencion_instrumento_principal_act.pdf) | DRA 45/2023 | 47 | 9 | `9b995ad426dba5f3197996a945866f7a83b542ae5a92b98729142a80c65e94e0` |
| Pedagogía en Filosofía | `PUCV-PEDAGOGIA-EN-FILOSOFIA` | [`pedagogia_en_filosofia_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611140207/pedagogia_en_filosofia_act__1_.pdf) | DRA 57/2021 | 55 | 10 | `c1c9d43a25851983c3096da25de96858bfc0042e1e004da8933308eda7ac225d` |
| Pedagogía en Historia, Geografía y Ciencias Sociales | `PUCV-PEDAGOGIA-EN-HISTORIA-GEOGRAFIA-Y-CIENCIAS-SOCIALES` | [`pedagogia_en_historia__geografia_y_ciencias_sociales_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611142531/pedagogia_en_historia__geografia_y_ciencias_sociales_act__1_.pdf) | DRA 38/2021 mod. por DRA 34/2025 | 53 | 10 | `fcbf70c6f3ecda294d64f052363f732968bb02fd73ca8d78b570476a08513cff` |
| Licenciatura en Historia | `PUCV-LICENCIATURA-EN-HISTORIA` | [`licenciatura_en_historia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20210830/20210830153636/licenciatura_en_historia_act.pdf) | DRA 37/2021 | 35 | 8 | `86951fd285d3ac3c98c0bd0fd5c5215af4d6a8f1ebd67711e061031080eecc13` |
| Pedagogía en Castellano y Comunicación | `PUCV-PEDAGOGIA-EN-CASTELLANO-Y-COMUNICACION` | [`pedagogia_en_castellano_y_comunicacion_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611143721/pedagogia_en_castellano_y_comunicacion_act.pdf) | DRA 56/2021 mod. por DRA 50/2025 | 52 | 10 | `5703b5be63f5df6bf852525411beb640119fce51aaf0459ed09cf531549684be` |
| Pedagogía en Educación Física | `PUCV-PEDAGOGIA-EN-EDUCACION-FISICA` | [`pedagogia_en_educacion_fisica_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611163450/pedagogia_en_educacion_fisica_act__1_.pdf) | DRA 54/2021 | 56 | 10 | `3f6747211298ef71ee95795cbfd080c30d75d6630620127ad9833404f1c6c628` |
| Psicología | `PUCV-PSICOLOGIA` | [`psicologia_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611170334/psicologia_act.pdf) | DRA 34/2015 | 45 | 10 | `70ac845cbe6061ca01f0d407aeb151398f1b03f81b2aadacc03991d8c78e146b` |
| Prosecución de Estudios Profesor en Educación Media | `PUCV-PROSECUCION-DE-ESTUDIOS-PROFESOR-EN-EDUCACION-MEDIA` | [`prosecucion_de_pedagogia_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20241113/20241113161432/prosecucion_de_pedagogia_act__1_.pdf) | DRA 25/2025 | 21 | 3 | `5c4f0187ab7fa783f70a39f185f18f5e53e1998f47d6f4e764baafc8675452c0` |
| Bachillerato en Ingeniería | `PUCV-BACHILLERATO-EN-INGENIERIA` | [`bachillerato_en_ingenieria_act.pdf`](https://www.pucv.cl/pucv/site/docs/20230817/20230817092646/bachillerato_en_ingenieria_act.pdf) | DRA 46/2023 | 18 | 4 | `fd69e8622f907baa41566f918c8644eeda9e6b957384bea08ec91c49cbb121b9` |
| Ingeniería Civil Bioquímica | `PUCV-INGENIERIA-CIVIL-BIOQUIMICA` | [`ingenieria_civil_bioquimica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611171709/ingenieria_civil_bioquimica_act.pdf) | DRA 64/2020 mod. por DRA 38/2025 | 52 | 11 | `cb15217053b35425ed6351a87b0fae225fd3a816e3a760033a9b3f576c1e8a4d` |
| Ingeniería Civil de Minas | `PUCV-INGENIERIA-CIVIL-DE-MINAS` | [`ingenieria_civil_de_minas_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611172344/ingenieria_civil_de_minas_act.pdf) | — | 52 | 11 | `53735cb901e52908d127813e4792f843beae32f62d1bf18ea515de2c18b815ce` |
| Ingeniería Civil Eléctrica | `PUCV-INGENIERIA-CIVIL-ELECTRICA` | [`ingenieria_civil_electrica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611173022/ingenieria_civil_electrica_act.pdf) | DRA 62/2020 | 48 | 11 | `ea51b0e546654f6ad41813d7892833e00e8fb4d153181c118809da4804ec5e5c` |
| Ingeniería Civil Electrónica | `PUCV-INGENIERIA-CIVIL-ELECTRONICA` | [`ingenieria_civil_electronica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611173524/ingenieria_civil_electronica_act.pdf) | DRA 63/2020 | 47 | 11 | `0ce6ca81ad54f0bc162f1000310202a7728df7576d305a831cdaaec120062c01` |
| Ingeniería Civil en Ciencia de Datos | `PUCV-INGENIERIA-CIVIL-EN-CIENCIA-DE-DATOS` | [`ingenieria_civil_en_ciencia_de_datos_act.pdf`](https://www.pucv.cl/pucv/site/docs/20200811/20200811161102/ingenieria_civil_en_ciencia_de_datos_act.pdf) | DRA 58/2020 mod. por DRA 9/2021 y DRA 30/2021 | 51 | 11 | `3c67c9a54add01c7d0545ba78148a372bd09371ae93f0ac036d983c9e9e73859` |
| Ingeniería Civil en Construcción | `PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION` | [`ingenieria_civil_en_construccion_act.pdf`](https://www.pucv.cl/pucv/site/docs/20200811/20200811162900/ingenieria_civil_en_construccion_act.pdf) | DRA 44/2020 mod. por DRA 47/2021 y DRA 15/2024 | 56 | 11 | `2423317b0beec578def2979f241dd8930fb06bff22c6ab1b0f5508c7716e01df` |
| Ingeniería Civil en Telecomunicaciones | `PUCV-INGENIERIA-CIVIL-EN-TELECOMUNICACIONES` | [`ingenieria_civil_en_telecomunicaciones_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20200811/20200811154402/ingenieria_civil_en_telecomunicaciones_act__1_.pdf) | DRA 66/2020 | 47 | 11 | `9b342aa63e4ed6ec3d0a49f00fcbe6bde4fa4df5e548dc71af07ef33334314b8` |
| Ingeniería Civil Industrial | `PUCV-INGENIERIA-CIVIL-INDUSTRIAL` | [`ingenieria_civil_industrial_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611174752/ingenieria_civil_industrial_act.pdf) | DRA 65/2020 mod. por DRA 21/2025 | 52 | 11 | `a868fd49f79bae27a2958bed5c628b083de0aab47ebaa456c393e6f7bdaf4519` |
| Ingeniería Civil Informática | `PUCV-INGENIERIA-CIVIL-INFORMATICA` | [`ingenieria_civil_informatica_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150611/20150611175606/ingenieria_civil_informatica_act__1_.pdf) | DRA 61/2020 mod. por DRA 10/2021 y DRA 31/2021 | 51 | 11 | `e6f278bec5643370093506dce94202067f9bcfb19e8e8ecc2395d7858cc709b6` |
| Ingeniería Civil Mecánica | `PUCV-INGENIERIA-CIVIL-MECANICA` | [`ingenieria_civil_mecanica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612150640/ingenieria_civil_mecanica_act.pdf) | DRA 3/2020 mod. por DRA 17/2022, DRA 3/2024 y DRA 8/2025 | 49 | 11 | `c558fb5e2afc91b3d3bfe5316816f9fcd332d12f39431c1a0bc6e9f64a895dbc` |
| Ingeniería Civil Química | `PUCV-INGENIERIA-CIVIL-QUIMICA` | [`ingenieria_civil_quimica_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612151745/ingenieria_civil_quimica_act__1_.pdf) | DRA 41/2020 mod. por DRA 13/2024 y DRA 40/2025 | 47 | 11 | `8cb8f9b09477c8c4b0483110f1acb4a0d614966177ebef8e31b72bfdfab0ed2b` |
| Ingeniería Eléctrica | `PUCV-INGENIERIA-ELECTRICA` | [`ingenieria_electrica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612163515/ingenieria_electrica_act.pdf) | DRA 16/2021 | 40 | 8 | `cac6e4874348169f25d891e565f3220ced2cda8a0a1172cc9d6b326b54805f20` |
| Ingeniería Electrónica | `PUCV-INGENIERIA-ELECTRONICA` | [`ingenieria_electronica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612164228/ingenieria_electronica_act.pdf) | DRA 15/2021 | 41 | 8 | `946996671380501fd38c1a99ecf9d787c014ee89bd2775824ab435d606ff9363` |
| Ingeniería en Construcción | `PUCV-INGENIERIA-EN-CONSTRUCCION` | [`ingenieria_en_construccion_act.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612162210/ingenieria_en_construccion_act.pdf) | DRA 33/2021 mod. por DRA 16/2024 | 45 | 9 | `443e4d7f9666a80755573a32ba022753730b22be40a52777a388717d82c1ffa1` |
| Ingeniería en Informática | `PUCV-INGENIERIA-EN-INFORMATICA` | [`ingenieria_informatica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20210830/20210830165011/ingenieria_informatica_act.pdf) | DRA 61/2020 mod. por DRA 10/2021 y DRA 31/2021 | 37 | 8 | `e88f0676f0c2559bb167f16d5bf238d04c7df94249c3ffd4c671c489b9861403` |
| Ingeniería Mecánica | `PUCV-INGENIERIA-MECANICA` | [`ingenieria_mecanica_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20150612/20150612170922/ingenieria_mecanica_act__1_.pdf) | DRA 19/2021 mod. por DRA 2/2024 | 42 | 9 | `6686d98a1d45ce106462fca163f080ed136a015d6fab3e4930134afa4227d8b3` |
| Ingeniería Civil en Construcción Plan Complementario | `PUCV-INGENIERIA-CIVIL-EN-CONSTRUCCION-PLAN-COMPLEMENTARIO` | [`ingenieria_civil_en_construccion___plan_complementario_act.pdf`](https://www.pucv.cl/pucv/site/docs/20221115/20221115150412/ingenieria_civil_en_construccion___plan_complementario_act.pdf) | DRA 4/2023 pro. por DRA 42/2025 | 8 | 2 | `689e6fe581ebb586c2c2ae46ad934022f3f95fcfba85dc4b4576f84c526a50b5` |
| Ingeniería en Bioprocesos Plan Complementario | `PUCV-INGENIERIA-EN-BIOPROCESOS-PLAN-COMPLEMENTARIO` | [`ingenieria_en_bioprocesos___plan_complementario_act.pdf`](https://www.pucv.cl/pucv/site/docs/20240816/20240816102142/ingenieria_en_bioprocesos___plan_complementario_act.pdf) | DRA 41/2024 | 5 | 2 | `70826b6e946d910778b19fdd93a81fb93d15751ed1a5a643e4c9c430795e1caf` |
| Administración Pública | `PUCV-ADMINISTRACION-PUBLICA` | [`administracion_publica_act.pdf`](https://www.pucv.cl/pucv/site/docs/20240816/20240816105538/administracion_publica_act.pdf) | DRA 4/2025 | 52 | 8 | `90caeeae1e77037a2ad3ac84a9a02b1764c193b5e3ffc5d7f50cd49f71c7ee8a` |
| Administración Pública Vespertina | `PUCV-ADMINISTRACION-PUBLICA-VESPERTINA` | [`administracion_publica_vespertina_act.pdf`](https://www.pucv.cl/pucv/site/docs/20250826/20250826142745/administracion_publica_vespertina_act.pdf) | DRA 4/2025 | 52 | 8 | `3e0dd59064559086d16a190ab3df9170b57ba78d67ebee8486ce70bd4ab646f0` |
| Animación Digital | `PUCV-ANIMACION-DIGITAL` | [`animacion_digital_act.pdf`](https://www.pucv.cl/pucv/site/docs/20240816/20240816104634/animacion_digital_act.pdf) | DRA 2/2025 | 48 | 8 | `c6167e1720e8e0c87bac405a7b03c6f7fdc0fc6ef69fe6eeec5138e793dcf85d` |
| Desarrollo de Videojuegos y Simulación Virtual | `PUCV-DESARROLLO-DE-VIDEOJUEGOS-Y-SIMULACION-VIRTUAL` | [`desarrollo_de_videojuegos_y_simulacion_virtual_act.pdf`](https://www.pucv.cl/pucv/site/docs/20261111/20261111100958/desarrollo_de_videojuegos_y_simulacion_virtual_act.pdf) | DRA 3/2025 | 44 | 8 | `81db3ed7b06d77c2416d3b88a4eed6973e27ea9bee909f0a8bffd282593e6da4` |
| Fotografía Profesional | `PUCV-FOTOGRAFIA-PROFESIONAL` | [`fotografia_profesional_act.pdf`](https://www.pucv.cl/pucv/site/docs/20241111/20241111133458/fotografia_profesional_act.pdf) | DRA 12/2025 | 50 | 8 | `7907f69d623fd208d04a52d4033b4635a3157f8e364b93946988da1596e178f5` |
| Ilustración | `PUCV-ILUSTRACION` | [`ilustracion_act__1_.pdf`](https://www.pucv.cl/pucv/site/docs/20241111/20241111131145/ilustracion_act__1_.pdf) | DRA 11/2025 | 51 | 8 | `b09755b6c1c8ee69128485383b6c2950120bbe0cfa3c60dd847893a9664743d5` |
| Producción Musical | `PUCV-PRODUCCION-MUSICAL` | [`produccion_musical_act.pdf`](https://www.pucv.cl/pucv/site/docs/20241111/20241111132639/produccion_musical_act.pdf) | DRA 14/2025 | 51 | 8 | `3a00875973f1927bc58c34518bd11137dcab3275d7b879feda77ab3c55fdddc6` |
| Publicidad | `PUCV-PUBLICIDAD` | [`publicidad_act.pdf`](https://www.pucv.cl/pucv/site/docs/20240816/20240816111630/publicidad_act.pdf) | DRA 1/2025 | 45 | 8 | `ff940a02e2f4844da4a220b76b37dc7b66b82ef01cd9e7b9736b565c359b93b4` |

## Ingeniería Civil (2026-11-27)

### Cómo se leyó Ingeniería Civil

- La página «Plan de estudios» lista los 11 semestres con sus ramos. El PDF
  «Malla curricular actual» que enlaza trae texto y lista **los mismos 56 ramos**;
  se comprobó nombre por nombre que no falta ni sobra ninguno.
- La página enlaza además el programa en PDF de 41 ramos. En los 40 que traen el
  dato, el semestre del programa coincide con el de la página.
- Es el plan publicado como «2021» (decreto de programa de estudio 2/2020 en
  los programas), sin atribuirle una cohorte que el documento no declara. La
  misma página enlaza la malla 2004–2016, que no se cargó.

### Qué quedó fuera de Ingeniería Civil

Mismo criterio que las otras universidades: los casilleros que no nombran un
curso.

- **Electivo 1 a 4** (semestres 9, 10 y 11).
- **Formación Fundamental 1 a 3** (semestres 6, 7 y 8): son cursos a elegir.

Inglés 1 a 4, Antropología Cristiana y Ética Cristiana nombran un ramo y van,
aunque la página no publica su programa. Las prácticas profesionales aparecen
como nota al pie de la malla, no como ramo.

### Lo que no es transcripción literal en Ingeniería Civil

- **Mayúsculas.** La página y la malla escriben «Álgebra lineal», «Cálculo
  diferencial e integral», «Cálculo en varias variables», «Física General
  Termodinámica y ondas» e «Innovación y emprendimiento». Van con mayúsculas
  como el resto de los ramos.
- **«Diseño en Acero»** es como lo escriben la página y la malla. El programa
  del ramo (CIV4035) dice «Diseño de Acero». Va el de la malla.

## Pendiente

- **Siglas.** Ingeniería Civil tiene las de sus programas
  (`investigacion/programas-universidades/pucv/programas.tsv`) en
  `SIGLAS_PUCV_EXTRA`. El programa de Economía dice CIV024 y el de Preparación y
  Evaluación de Proyectos lo cita como CIV-3024: va CIV3024. Las demás carreras
  no publican siglas en su plan.
- **Créditos y requisitos.** Los programas los traen, pero cargar créditos en
  una carrera cambiaría el promedio de sus cuentas de simple a ponderado.
- **Pautas.** Solo 11 de los 41 programas nombran porcentajes; el resto dice
  «según las disposiciones del profesor». No se cargó ninguna. El detalle está
  en la [PR #1381](https://github.com/gradehub-cl/zapatoviejo123/pull/1381).
- **Regla de nota.** No se leyó el reglamento de la PUCV: rige la regla común.
  Varios programas usan `NF = 0,67 NP + 0,33 NE` con eximición, que es compuerta
  de cada pauta, no regla del tenant.
- **Sin malla (4 opciones):** Ingeniería Civil Metalúrgica, Ingeniería Civil en
  Transporte, Ingeniería Civil Mecánica Vespertina y Licenciatura en Estudios
  Teológicos, que ya no están en la lista de carreras. Se declaran igual, por
  las cuentas que las tengan, y los ramos se agregan a mano.
- **Diseño** se leyó como imagen. **Licenciatura en Filosofía** repite «Historia
  de la Filosofía Contemporánea 1» en 7.º y 8.º: en 8.º va como 2, igual que las
  demás series del plan. «Licenciatura en Lingüística y Literatura» son dos
  planes, con ese nombre como alias.
- **Tecnología Médica mención Oftalmología:** en la capa de texto del PDF los
  requisitos se intercalan con los ramos, así que la grilla se leyó como imagen
  (casillero por casillero). Trabajo de Título cruza 9.º y 10.º y va en 9.º,
  como en Bioanálisis.
- **Arquitectura:** los semestres 8 a 11, que el PDF comprime, se revisaron como
  imagen el 2026-12-22 y están bien.
- **Desarrollo de Videojuegos acceso directo** tiene su propio PDF desde
  noviembre de 2026, con el mismo texto que la carrera regular: no es opción aparte; su alias «Videojuegos» la encuentra.
- **Licencia:** no se localizó una licencia de reutilización.
