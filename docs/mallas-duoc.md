# Mallas Duoc UC: fuentes y decisiones

Revisión del 2026-12-14. Antes Duoc UC se podía elegir como institución pero no
traía carreras: se escribía el nombre y los ramos a mano. Ahora trae **91
carreras declarables, 68 con malla** (2055 ramos).

## De dónde sale

Duoc publica un índice oficial de mallas en
[malla.duoc.cl](https://malla.duoc.cl/) (91 carreras en 9 escuelas). Cada malla
es una página HTML con una tarjeta por asignatura: código, nombre, semestre
(`data-sem`) y franja (Especialidades, Formación General, Formación Sello,
Formación Optativa). La ficha de cada carrera en duoc.cl abre esa misma página
(«Ver malla curricular»). Las páginas se bajaron con `curl` desde el Mac y se
leyeron con BeautifulSoup; no hubo que interpretar un PDF.

## Criterio

- **Fuera:** los casilleros que no nombran un curso (Formación Cristiana,
  Optativo/Electivo de capacidades y competencias globales, Optativo
  disciplinar, Optativo de carrera, «- Asignatura N°1 especialización»,
  «Vacante · Selecciona un diploma») y las prácticas sueltas (Práctica
  Profesional, Práctica Laboral, Proceso de Titulación y Práctica Profesional).
- Todo lo que en la malla abarca varios semestres («3°-4°-5° Semestre») es uno
  de esos casilleros o una práctica; queda fuera.
- **Quedan:** las prácticas con nombre (Práctica Clínica I, Práctica Inicial,
  Práctica Intermedia, Práctica de Turismo y Hospitalidad), los portafolios y
  talleres de título, Fundamentos de Antropología, Ética para el Trabajo, Ética
  Profesional, Inglés y Nivelación Matemática.
- Un ramo repetido va solo la primera vez. `semestres` es la cantidad de
  columnas de la malla.
- **No es transcripción literal:** las páginas escriben en MAYÚSCULAS. Van con
  mayúscula inicial, artículos y preposiciones en minúscula, números romanos y
  siglas en mayúscula (ERP, IA, MVP, BIM, UX/UI, IoT). Se conservan tal cual
  las faltas de tilde de la fuente («Ingles Intermedio II», «Auditoría
  Tributaría»).

## Sin malla (23)

Todas van por **bimestres** (5 al año), no por semestres: GradeHub sugiere
ramos por semestre y no hay una forma honesta de convertirlos. Se declaran igual
y los ramos se agregan a mano. 21 son online (FOL); Técnico en Trabajo Social y
Técnico en Prevención de Riesgos Laborales también son bimestrales.

- Ingeniería en Marketing Digital (online)
- Técnico en Operaciones Logísticas (online)
- Administración de Empresas (online)
- Contabilidad Tributaria (online)
- Administración Pública (online)
- Auditoría y Análisis de Negocios (online)
- Ingeniería en Gestión de Personas (online)
- Ingeniería en Administración de Seguridad Privada (online)
- Ingeniería en Control de Gestión (online)
- Relaciones Públicas y Comunicación Organizacional (online)
- Técnico en Trabajo Social
- Ingeniería en Prevención de Riesgos (online)
- Técnico en Prevención de Riesgos Laborales
- Desarrollo y Diseño Web (online)
- Desarrollo de Aplicaciones (online)
- Analista Programador Computacional (online)
- Ingeniería en Ciencia de Datos (online)
- Ingeniería en Ciberseguridad (online)
- Ingeniería en Desarrollo de Software (online)
- Técnico en Control y Monitoreo Remoto de Procesos Mineros (online)
- Ingeniería en Automatización y Control Industrial (online)
- Ingeniería Industrial (online)
- Ingeniería en Minas (online)

## Siglas

Revisión del 2026-12-26. Por ahora dos carreras, **74 ramos** con el código de
su tarjeta. Están en `SIGLAS_DUOC_EXTRA` de `mallas-duoc.js`, una tabla por
carrera, como en la UCN. Las otras 66 mallas siguen sin sigla y se agregan de a
una.

### Auditoría

**Auditoría** (`DUOC-AUDITORIA`): sus **41 ramos** (`TRA1100` Legislación
Tributaria, `CCA1101` Contabilidad I, `AUA1101` Fundamentos de Auditoría).

- **Fuente:** la misma página de la malla,
  [004-auditoria.html](https://malla.duoc.cl/mallas/administracion-negocios/004-auditoria.html),
  atributo `data-code` de cada tarjeta. `robots.txt` da 404 (visto de nuevo el
  2026-12-26). Se bajó con `curl` el 2026-12-26, una petición a la vez; respondió
  200 con SHA-256
  `bb9e8d1610aeee15459f35f3ac82d4edb53d309bfe4602216ce66625d2a79301`, el mismo
  de la tabla de abajo: la página no cambió desde que se cargó la malla.
- **42 `data-code`, 41 códigos.** Uno de los 42 está en el script de la página
  (`data-code="'+code+'"`), no en una tarjeta. Las cuatro tarjetas sin código
  son las que la malla deja fuera (Práctica Profesional, Formación Cristiana y
  las dos Formación Optativa).
- **El cruce es por nombre exacto:** el ramo de la malla, pasado a MAYÚSCULAS,
  tiene que ser idéntico al de la tarjeta. Los 41 calzan. Los nombres de la malla
  no se tocaron: siguen tal como los escribe la página «Auditoría Tributaría»,
  «Planificación Estrategica y Control de Gestión» y «Taller Aplicado:
  Auditoría , Control Interno y Riesgo».

### Ingeniería en Informática

**Ingeniería en Informática** (`DUOC-INGENIERIA-EN-INFORMATICA`): sus **33
ramos** (`FPY1101` Fundamentos de Programación, `BDY1101` Base de Datos Aplicada
I, `DSY1106` Desarrollo Full Stack III).

- **Fuente:** la misma página de la malla,
  [050-ing-informatica.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/050-ing-informatica.html),
  atributo `data-code` de cada tarjeta. `robots.txt` da 404. Se bajó con `curl`
  el 2026-12-26, una petición a la vez; respondió 200 con SHA-256
  `f3fa32e5fd11126bea38578765bf614a375d97d4b983fa9aaaa207e5fd8ff618`, el mismo
  de la tabla de abajo: la página no cambió desde que se cargó la malla.
- **35 `data-code`, 34 códigos.** Uno de los 35 está en el script de la página
  (`data-code="'+code+'"`), no en una tarjeta. La única tarjeta sin ramo en la
  malla es Práctica Profesional (`PPY4616`), que la malla deja fuera.
- **El cruce es por nombre exacto**, igual que en Auditoría. Los 33 calzan. Los
  nombres de la malla no se tocaron: siguen tal como los escribe la página
  «Gestion de Proyectos de Software» y «Taller de Tecnologias de Vanguardia».
- **Ramos transversales:** comparten código con Auditoría Nivelación Matemática
  (`MAT1111`), Habilidades de Comunicación (`PLC1110`) y Fundamentos de
  Antropología (`FCE1100`); en cambio Ética para el Trabajo (`EAY4470`) y Ética
  Profesional (`EAY4615`) tienen otro código que en Auditoría. Por eso cada
  carrera tiene su tabla.

### Las dos carreras

- **Lista confirmada:** una línea `malla;ramo;código` por ramo con sigla, de
  las dos carreras juntas, ordenada por bytes (UTF-8) y terminada en salto de
  línea. SHA-256:
  `7a5b959eb76be7cc45969ba625425e4e5d34e0cbeb64e41b105a5ff9a4e8fa94`
  (`tests/duoc-siglas.test.js` la recalcula desde la tabla).
- **Solo siglas:** ni créditos (`data-sct`), que cambiarían el promedio general
  de simple a ponderado, ni prerrequisitos (`data-prereq`). Eso es otra decisión.

### Sin sigla

Ni en Auditoría ni en Informática queda un ramo sin sigla.

<!-- duoc-sin-sigla:inicio -->
<!-- duoc-sin-sigla:fin -->

## Pendiente

- **Publicidad**: la página tiene 8 columnas pero solo trae asignaturas en las
  4 primeras. Va con esas 4 y `semestres:8`.
- **Gastronomía y Gastronomía Internacional**: el último semestre es solo
  «Proceso de Titulación y Práctica Profesional» y queda vacío.
- **Bimestres**: si llegan muchas cuentas de carreras online, ver cómo mostrar
  bimestres en vez de semestres.
- **Sedes**: la malla es la misma en todas las sedes; no se distingue sede.
- Vocabulario de evaluaciones y color de Duoc: sin fuente revisada.

## Mallas

| Opción en GradeHub | Escuela | Código | Página | Ramos | Sem. | SHA-256 de la página |
|---|---|---|---|---|---|---|
| Ingeniería en Administración, mención Innovación y Emprendimiento | Administración y Negocios | `DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-INNOVACION-Y-EMPRENDIMIENTO` | [001-ing-administracion-m-innovacion-emprendimiento.html](https://malla.duoc.cl/mallas/administracion-negocios/001-ing-administracion-m-innovacion-emprendimiento.html) | 39 | 8 | `84626ad9b8d151de93fe3ceee71d8e64753b7f60d3825b60252989c36e94dbb2` |
| Técnico en Gestión Logística | Administración y Negocios | `DUOC-TECNICO-EN-GESTION-LOGISTICA` | [002-tec-gestion-logistica.html](https://malla.duoc.cl/mallas/administracion-negocios/002-tec-gestion-logistica.html) | 19 | 5 | `a7c1d271e34f4c08ac981c4795f586fd0b38cf8c52817699eacc488f7729ef1f` |
| Técnico en Administración | Administración y Negocios | `DUOC-TECNICO-EN-ADMINISTRACION` | [003-tec-administracion.html](https://malla.duoc.cl/mallas/administracion-negocios/003-tec-administracion.html) | 20 | 4 | `6b8bd3d64d9551ea0eac32f2a04ae41cca1f80fc441baa9dd373382fc085bd55` |
| Auditoría | Administración y Negocios | `DUOC-AUDITORIA` | [004-auditoria.html](https://malla.duoc.cl/mallas/administracion-negocios/004-auditoria.html) | 41 | 8 | `bb9e8d1610aeee15459f35f3ac82d4edb53d309bfe4602216ce66625d2a79301` |
| Contabilidad General, mención Legislación Tributaria | Administración y Negocios | `DUOC-CONTABILIDAD-GENERAL-MENCION-LEGISLACION-TRIBUTARIA` | [005-contabilidad-general-m-legislacion-tributaria.html](https://malla.duoc.cl/mallas/administracion-negocios/005-contabilidad-general-m-legislacion-tributaria.html) | 23 | 5 | `331029263a85d9a51f6cc2a4d4352c4b607c90b2a1922a8f5ab02047bbc75153` |
| Ingeniería en Administración, mención Gestión de Personas | Administración y Negocios | `DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-GESTION-DE-PERSONAS` | [006-ing-administracion-m-gestion-personas.html](https://malla.duoc.cl/mallas/administracion-negocios/006-ing-administracion-m-gestion-personas.html) | 40 | 8 | `202fdaa9c60419cf7c87f2b17bead70aa5fe7196686629ec5670a91cd7ee5370` |
| Ingeniería en Administración, mención Finanzas | Administración y Negocios | `DUOC-INGENIERIA-EN-ADMINISTRACION-MENCION-FINANZAS` | [007-ing-administracion-m-finanzas.html](https://malla.duoc.cl/mallas/administracion-negocios/007-ing-administracion-m-finanzas.html) | 39 | 8 | `168324f21c84bc2f37ec132af4d6b69992253cd203767d9eb81b23818432186d` |
| Ingeniería en Gestión Logística | Administración y Negocios | `DUOC-INGENIERIA-EN-GESTION-LOGISTICA` | [008-ing-gestion-logistica.html](https://malla.duoc.cl/mallas/administracion-negocios/008-ing-gestion-logistica.html) | 33 | 8 | `bb47127fec3cc3b7a65913eec2061fba2e8dd7a883dc17695743935510fb4972` |
| Ingeniería en Marketing Digital | Administración y Negocios | `DUOC-INGENIERIA-EN-MARKETING-DIGITAL` | [009-ing-marketing-digital.html](https://malla.duoc.cl/mallas/administracion-negocios/009-ing-marketing-digital.html) | 40 | 8 | `89b1da352fd99ef4d9e2018a6ad7f08ec02a046e642ed2ca574ce5166214ff03` |
| Ingeniería en Comercio Exterior | Administración y Negocios | `DUOC-INGENIERIA-EN-COMERCIO-EXTERIOR` | [011-ing-comercio-exterior.html](https://malla.duoc.cl/mallas/administracion-negocios/011-ing-comercio-exterior.html) | 37 | 8 | `ab97a9f18c035aedc43059cb4daafd6e036a03aee30eef0bc5b30630eb8f8460` |
| Comercio Exterior | Administración y Negocios | `DUOC-COMERCIO-EXTERIOR` | [016-comercio-exterior.html](https://malla.duoc.cl/mallas/administracion-negocios/016-comercio-exterior.html) | 21 | 5 | `6e8f0070655561e0ea3c8f1f51ae9da7542186252179308efe36ec7c8fd3d505` |
| Publicidad | Comunicación | `DUOC-PUBLICIDAD` | [021-publicidad.html](https://malla.duoc.cl/mallas/comunicacion/021-publicidad.html) | 24 | 8 | `de2a75cb935286d8cc27ca25f8efd4951cf9f4721828b0e9935b03c387464516` |
| Relaciones Públicas y Comunicación Organizacional | Comunicación | `DUOC-RELACIONES-PUBLICAS-Y-COMUNICACION-ORGANIZACIONAL` | [022-relaciones-publicas-comunicacion-organizacional.html](https://malla.duoc.cl/mallas/comunicacion/022-relaciones-publicas-comunicacion-organizacional.html) | 36 | 8 | `26c9602935be5ebb0e987a4dfd8ab5c35c2d3c2f9c8a8d48e4bc42b5f937369c` |
| Comunicación Audiovisual | Comunicación | `DUOC-COMUNICACION-AUDIOVISUAL` | [024-comunicacion-audiovisual.html](https://malla.duoc.cl/mallas/comunicacion/024-comunicacion-audiovisual.html) | 41 | 8 | `e1e2a2a015655049dcc7413d6582d82e72c1dbbc30e72cf708396ef61d2e5fa2` |
| Ingeniería en Sonido | Comunicación | `DUOC-INGENIERIA-EN-SONIDO` | [025-ing-sonido.html](https://malla.duoc.cl/mallas/comunicacion/025-ing-sonido.html) | 44 | 8 | `c5ddef3613a8fa58096d7db0906d703e574ebebcc5c4ec01b9f8a7b67243ede0` |
| Animación Digital | Comunicación | `DUOC-ANIMACION-DIGITAL` | [026-animacion-digital.html](https://malla.duoc.cl/mallas/comunicacion/026-animacion-digital.html) | 40 | 8 | `d32522c68e290f4e9a5c71c6f37cde913abee7f194ff2b1eb0c4e7994431a38d` |
| Tecnología en Sonido e Iluminación | Comunicación | `DUOC-TECNOLOGIA-EN-SONIDO-E-ILUMINACION` | [027-tecnologia-sonido-iluminacion.html](https://malla.duoc.cl/mallas/comunicacion/027-tecnologia-sonido-iluminacion.html) | 23 | 5 | `b4c388afbee160beeef49763871fce281356e1b094a35aef9b10b85b2875fa1f` |
| Técnico Audiovisual | Comunicación | `DUOC-TECNICO-AUDIOVISUAL` | [028-tec-audiovisual.html](https://malla.duoc.cl/mallas/comunicacion/028-tec-audiovisual.html) | 26 | 5 | `3d437077806763b7cd6f0db877606d3543c219505b48e80c177da52fbd91be01` |
| Técnico en Construcción | Construcción | `DUOC-TECNICO-EN-CONSTRUCCION` | [031-tec-construccion.html](https://malla.duoc.cl/mallas/construccion/031-tec-construccion.html) | 22 | 5 | `dac6840b125076844e28af1c9483bac3e01f3332e148fc1584befbdf529e73da` |
| Restauración de Bienes Patrimoniales | Construcción | `DUOC-RESTAURACION-DE-BIENES-PATRIMONIALES` | [032-restauracion-bienes-patrimoniales.html](https://malla.duoc.cl/mallas/construccion/032-restauracion-bienes-patrimoniales.html) | 22 | 5 | `c070b2864d00ec54b2679dc20521f077e69ce4b7de6a32b38820c4fe9cf24325` |
| Dibujo y Modelamiento Arquitectónico y Estructural | Construcción | `DUOC-DIBUJO-Y-MODELAMIENTO-ARQUITECTONICO-Y-ESTRUCTURAL` | [033-dibujo-modelamiento-arquitectonico-estructural.html](https://malla.duoc.cl/mallas/construccion/033-dibujo-modelamiento-arquitectonico-estructural.html) | 21 | 5 | `0aec0ef2d8ca75cbb58cded3af7e1ecc8b7a3f1c710c999c753b8df142ae94a6` |
| Ingeniería en Prevención de Riesgos | Construcción | `DUOC-INGENIERIA-EN-PREVENCION-DE-RIESGOS` | [034-ing-prevencion-riesgos.html](https://malla.duoc.cl/mallas/construccion/034-ing-prevencion-riesgos.html) | 35 | 8 | `3b89845159ba81e0990420091e00a10a34c72127b8b851ef8d14e8ffe36f0de9` |
| Ingeniería en Construcción | Construcción | `DUOC-INGENIERIA-EN-CONSTRUCCION` | [036-ing-construccion.html](https://malla.duoc.cl/mallas/construccion/036-ing-construccion.html) | 38 | 8 | `1cd594f6c6b7d9b5030885fe41ae4c76968da4035078e3cb4290182551dc9340` |
| Técnico en Prevención de Riesgos | Construcción | `DUOC-TECNICO-EN-PREVENCION-DE-RIESGOS` | [037-tec-prevencion-riesgos.html](https://malla.duoc.cl/mallas/construccion/037-tec-prevencion-riesgos.html) | 20 | 5 | `79e712082c25a929d5e3fab626d4d4681b65d8fda5c9a4c30958ddacabf486ac` |
| Diseño Industrial e Innovación de Productos | Diseño | `DUOC-DISENO-INDUSTRIAL-E-INNOVACION-DE-PRODUCTOS` | [039-diseno-industrial-innovacion-productos.html](https://malla.duoc.cl/mallas/diseno/039-diseno-industrial-innovacion-productos.html) | 32 | 8 | `373538bfbbd01cf2d86735c399a9ad4256fd87d6341124e496c543e3e1c1af38` |
| Diseño Gráfico | Diseño | `DUOC-DISENO-GRAFICO` | [040-diseno-grafico.html](https://malla.duoc.cl/mallas/diseno/040-diseno-grafico.html) | 34 | 8 | `187f943073dfc346fa4dd09b092f5c07334cdd18097da12f2bd76d1769fb33ec` |
| Desarrollo y Diseño Web | Diseño | `DUOC-DESARROLLO-Y-DISENO-WEB` | [041-desarrollo-diseno-web.html](https://malla.duoc.cl/mallas/diseno/041-desarrollo-diseno-web.html) | 15 | 5 | `10bc503dbb1ea61914144efdaa788e10055b8b0b804415817c36f2ebba36b753` |
| Diseño de Ambientes | Diseño | `DUOC-DISENO-DE-AMBIENTES` | [042-diseno-ambientes.html](https://malla.duoc.cl/mallas/diseno/042-diseno-ambientes.html) | 34 | 8 | `fdb4afc65d9a599574271a64265e270a5d7f3462ba8c88a78d05c8f490160bad` |
| Diseño de Vestuario | Diseño | `DUOC-DISENO-DE-VESTUARIO` | [043-diseno-vestuario.html](https://malla.duoc.cl/mallas/diseno/043-diseno-vestuario.html) | 35 | 8 | `24324a93f876828f0e05ab02a13fb3072d06a39b833792b429023041f4dd733b` |
| Ilustración en Contextos Globales | Diseño | `DUOC-ILUSTRACION-EN-CONTEXTOS-GLOBALES` | [044-ilustracion-contextos-globales.html](https://malla.duoc.cl/mallas/diseno/044-ilustracion-contextos-globales.html) | 34 | 8 | `7cdab60409afcefb5cccf22a6bdc121ff6e04aef5a5b239a43057f4186b577c9` |
| Gastronomía Internacional | Gastronomía | `DUOC-GASTRONOMIA-INTERNACIONAL` | [045-gastronomia-internacional.html](https://malla.duoc.cl/mallas/gastronomia/045-gastronomia-internacional.html) | 37 | 8 | `14b402b2914f4a0459e16ed6fb3f9366233fcdb5afa405114ad4840fb2d187af` |
| Gastronomía | Gastronomía | `DUOC-GASTRONOMIA` | [046-gastronomia.html](https://malla.duoc.cl/mallas/gastronomia/046-gastronomia.html) | 23 | 5 | `ff648ace0f53d70f92847dc8caf15c27b37f34d94096630dccf9396eaa096a5d` |
| Analista Programador | Informática y Telecomunicaciones | `DUOC-ANALISTA-PROGRAMADOR` | [047-analista-programador.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/047-analista-programador.html) | 22 | 5 | `9d0c834b62b06196a351d25fb44497eb76c6d878379dde0270754c43ea153759` |
| Técnico en Redes y Telecomunicaciones | Informática y Telecomunicaciones | `DUOC-TECNICO-EN-REDES-Y-TELECOMUNICACIONES` | [048-tec-redes-telecomunicaciones.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/048-tec-redes-telecomunicaciones.html) | 23 | 5 | `463615fa410e57282da63e91f769108ec808a0fa72a307ac6b10e336d38980ae` |
| Ingeniería en Redes y Telecomunicaciones | Informática y Telecomunicaciones | `DUOC-INGENIERIA-EN-REDES-Y-TELECOMUNICACIONES` | [049-ing-redes-telecomunicaciones.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/049-ing-redes-telecomunicaciones.html) | 38 | 8 | `a7cb15e439c659bacd16e40218fbc8f5daa084c8b11d6ce0034490a4927f3f96` |
| Ingeniería en Informática | Informática y Telecomunicaciones | `DUOC-INGENIERIA-EN-INFORMATICA` | [050-ing-informatica.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/050-ing-informatica.html) | 33 | 8 | `f3fa32e5fd11126bea38578765bf614a375d97d4b983fa9aaaa207e5fd8ff618` |
| Ingeniería en Infraestructura Tecnológica | Informática y Telecomunicaciones | `DUOC-INGENIERIA-EN-INFRAESTRUCTURA-TECNOLOGICA` | [051-ing-infraestructura-tecnologica.html](https://malla.duoc.cl/mallas/informatica-telecomunicaciones/051-ing-infraestructura-tecnologica.html) | 32 | 8 | `f5ebbd2eda17eebb95e7fcb62dda3124b1b0eec143fc059f83d6cac8686a005a` |
| Técnico en Mantenimiento Industrial | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL` | [057-tec-mantenimiento-industrial.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/057-tec-mantenimiento-industrial.html) | 25 | 5 | `b3ffb5c4de90c3d0324b81cb6442a14d8868ab9d5d629ffb15a5224113651d66` |
| Técnico en Mantenimiento Industrial (Dual) | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-MANTENIMIENTO-INDUSTRIAL-DUAL` | [058-tec-mantenimiento-industrial-dual.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/058-tec-mantenimiento-industrial-dual.html) | 30 | 5 | `7a6886bda5ec2c825e721bfdb2f02ffe17af587516944169542ade5754dc84c9` |
| Ingeniería en Maquinaria y Vehículos Pesados | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-MAQUINARIA-Y-VEHICULOS-PESADOS` | [059-ing-maquinaria-vehiculos-pesados.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/059-ing-maquinaria-vehiculos-pesados.html) | 40 | 8 | `b63023e071ee39cfc35b7a208239080d0a9b40ec219d738115af0c87d62abaa2` |
| Técnico en Electricidad y Energías Renovables | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-ELECTRICIDAD-Y-ENERGIAS-RENOVABLES` | [060-tec-electricidad-energias-renovables.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/060-tec-electricidad-energias-renovables.html) | 26 | 5 | `5892edd35c7f9662ef02f66be4480c7888c72fb6fd71b1ab19a2ff88cb56f2e6` |
| Técnico en Geología | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-GEOLOGIA` | [061-tec-geologia.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/061-tec-geologia.html) | 26 | 5 | `1b53b2502cd68b0cbbaecfaf34a72cfc769dbd6963f267a30cd06a0b4e43e4fd` |
| Técnico en Electricidad y Automatización Industrial | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL` | [062-tec-electricidad-automatizacion-industrial.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/062-tec-electricidad-automatizacion-industrial.html) | 25 | 5 | `2eb120f80c4f731899b8f2d88bbe1e589d94e075dadf03690d27821e46623b43` |
| Técnico en Electricidad y Automatización Industrial (Dual) | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL-DUAL` | [063-tec-electricidad-automatizacion-industrial-dual.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/063-tec-electricidad-automatizacion-industrial-dual.html) | 28 | 5 | `72a059d1ab429e62cbcf6de2de7a39f3a5733d359b6c5d22a79508e72af95db5` |
| Técnico en Maquinaria y Vehículos Pesados | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-MAQUINARIA-Y-VEHICULOS-PESADOS` | [064-tec-maquinaria-vehiculos-pesados.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/064-tec-maquinaria-vehiculos-pesados.html) | 25 | 5 | `706ca2efcab84ef97f1f05436a8fecee39fd9caf88a06b65c2291b1747dfe412` |
| Ingeniería en Mecánica Automotriz y Autotrónica | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA` | [065-ing-mecanica-automotriz-autotronica.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/065-ing-mecanica-automotriz-autotronica.html) | 35 | 8 | `35901bace9897a86614671fa1d657a602ab510260447228e12be359fba280f45` |
| Ingeniería en Electricidad y Automatización Industrial | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-ELECTRICIDAD-Y-AUTOMATIZACION-INDUSTRIAL` | [066-ing-electricidad-automatizacion-industrial.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/066-ing-electricidad-automatizacion-industrial.html) | 40 | 8 | `8bff138911c75cdd6079a37d1c64742ef836aa965d9acdd9a7a7a0a76ab0e49a` |
| Ingeniería en Mantenimiento Industrial | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-MANTENIMIENTO-INDUSTRIAL` | [067-ing-mantenimiento-industrial.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/067-ing-mantenimiento-industrial.html) | 41 | 8 | `4fab9d6e89b78523445579cf678d0defe8593b5d6fed66c9a4cc262fc9089e6b` |
| Ingeniería en Medio Ambiente | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-MEDIO-AMBIENTE` | [068-ing-medio-ambiente.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/068-ing-medio-ambiente.html) | 42 | 8 | `f6c9e2d3e62cd61f9bba14eeb61a5d5634a49ce374a9c8f06c491ce56216c1f5` |
| Técnico en Mecánica Automotriz y Autotrónica | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA` | [069-tec-mecanica-automotriz-autotronica.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/069-tec-mecanica-automotriz-autotronica.html) | 24 | 5 | `0825fced3091daa5716cfe18df4b47b3a4ebd515979dcbc8ced3cd67894851b2` |
| Técnico en Mecánica Automotriz y Autotrónica (Dual) | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-MECANICA-AUTOMOTRIZ-Y-AUTOTRONICA-DUAL` | [070-tec-mecanica-automotriz-autotronica-dual.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/070-tec-mecanica-automotriz-autotronica-dual.html) | 27 | 5 | `aaea16ea0b82c90eedeb6b87a9a58fddf21a99893047a22f42757608c102cee1` |
| Técnico Veterinario Pecuario | Ingeniería y Recursos Naturales | `DUOC-TECNICO-VETERINARIO-PECUARIO` | [071-tec-veterinario-pecuario.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/071-tec-veterinario-pecuario.html) | 24 | 5 | `8fe953c9e56a9d0160fbae684f2ddd48397b25789f77922abd4960c6bb91bf5e` |
| Ingeniería Agrícola | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-AGRICOLA` | [073-ing-agricola.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/073-ing-agricola.html) | 43 | 8 | `fc9c387444da7895ca072d71c2087c57173662fd161b17b57ff3212e62a61fcd` |
| Técnico en Control de Calidad de Alimentos | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-CONTROL-DE-CALIDAD-DE-ALIMENTOS` | [074-tec-calidad-alimentos.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/074-tec-calidad-alimentos.html) | 19 | 5 | `f221647610dea95f2fb1b5bee1011d9c4e27f5e7bf74925ec539a2e02c33bddf` |
| Técnico Agrícola | Ingeniería y Recursos Naturales | `DUOC-TECNICO-AGRICOLA` | [075-tec-agricola.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/075-tec-agricola.html) | 26 | 5 | `40618828f45d3c5dea952f86d7750937fbeefda10dfea4ca26f3f7efb1df69f0` |
| Técnico en Operación y Supervisión de Procesos Mineros | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-OPERACION-Y-SUPERVISION-DE-PROCESOS-MINEROS` | [076-tec-operacion-supervision-procesos-mineros.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/076-tec-operacion-supervision-procesos-mineros.html) | 26 | 5 | `1d1f5e57ecdb483f3059d8fefa65c7c812eb32fe9e2c8f9c11e2d690cc92e0cc` |
| Técnico en Desabolladura y Pintura Automotriz | Ingeniería y Recursos Naturales | `DUOC-TECNICO-EN-DESABOLLADURA-Y-PINTURA-AUTOMOTRIZ` | [079-tec-desabolladura-pintura-automotriz.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/079-tec-desabolladura-pintura-automotriz.html) | 19 | 5 | `cc52872b2827230cf16841bae0b08ae2e73971e2eaf8217063562885c47e6480` |
| Ingeniería en Recursos Naturales y Sostenibilidad | Ingeniería y Recursos Naturales | `DUOC-INGENIERIA-EN-RECURSOS-NATURALES-Y-SOSTENIBILIDAD` | [080-ing-recursos-naturales-sostenibilidad.html](https://malla.duoc.cl/mallas/ingenieria-rrnn/080-ing-recursos-naturales-sostenibilidad.html) | 43 | 8 | `f326eb27d5ca70236269dbd0086222eb8ff3d6469d6cc0ac4747cc89e83e7fac` |
| Informática Biomédica | Salud | `DUOC-INFORMATICA-BIOMEDICA` | [082-informatica-biomedica.html](https://malla.duoc.cl/mallas/salud/082-informatica-biomedica.html) | 38 | 8 | `5c9268f1f5733a17516158e91a089c6003f5c4e08481dc9235875292e43ebf66` |
| Técnico en Enfermería | Salud | `DUOC-TECNICO-EN-ENFERMERIA` | [083-tec-enfermeria.html](https://malla.duoc.cl/mallas/salud/083-tec-enfermeria.html) | 27 | 5 | `baf31b96bddc033dc0b31e433ee6bb2a8665aadfd85a09d0e0997afd9e4ec825` |
| Técnico en Odontología | Salud | `DUOC-TECNICO-EN-ODONTOLOGIA` | [084-tec-odontologia.html](https://malla.duoc.cl/mallas/salud/084-tec-odontologia.html) | 28 | 5 | `0191f9f2958f7763295c14fa7febcd20e9dd8601c6c9e7f3e8ca21bd81a3918c` |
| Técnico en Laboratorio Clínico y Banco de Sangre | Salud | `DUOC-TECNICO-EN-LABORATORIO-CLINICO-Y-BANCO-DE-SANGRE` | [085-tec-laboratorio-clinico-banco-sangre.html](https://malla.duoc.cl/mallas/salud/085-tec-laboratorio-clinico-banco-sangre.html) | 27 | 5 | `9a24b946b278804178ad68ebb641876812adb0a2104a335fd828cb90e2440827` |
| Técnico en Química y Farmacia | Salud | `DUOC-TECNICO-EN-QUIMICA-Y-FARMACIA` | [086-tec-quimica-farmacia.html](https://malla.duoc.cl/mallas/salud/086-tec-quimica-farmacia.html) | 29 | 5 | `a2c0221cc90a9cf80c2131ae18d8b1f5a2d12da5934d481a30136dfe6d8e36e9` |
| Preparador Físico | Salud | `DUOC-PREPARADOR-FISICO` | [087-preparador-fisico.html](https://malla.duoc.cl/mallas/salud/087-preparador-fisico.html) | 24 | 5 | `7ab137951eb0746cb65468af5365247da0832236b0e7e1010c38d9955e692a70` |
| Técnico en Radiodiagnóstico y Radioterapia | Salud | `DUOC-TECNICO-EN-RADIODIAGNOSTICO-Y-RADIOTERAPIA` | [088-tec-radiodiagnostico-radioterapia.html](https://malla.duoc.cl/mallas/salud/088-tec-radiodiagnostico-radioterapia.html) | 22 | 4 | `77f7caf5323bb3105d7ef7bf3670c42139d270845e20789b4b397c5a81fb3cb2` |
| Técnico en Bioanálisis Clínico, Medicina Transfusional e Imagenología | Salud | `DUOC-TECNICO-EN-BIOANALISIS-CLINICO-MEDICINA-TRANSFUSIONAL-E-IMAGENOLOGIA` | [089-tec-bioanalisis-clinico-medicina-transfusional-imagenologia.html](https://malla.duoc.cl/mallas/salud/089-tec-bioanalisis-clinico-medicina-transfusional-imagenologia.html) | 26 | 4 | `9dbb5bd0f8bf6968b18a47ec49324bda1eb935e90d507359294e6fd0bafcbd3e` |
| Administración en Turismo y Hospitalidad | Turismo y Hospitalidad | `DUOC-ADMINISTRACION-EN-TURISMO-Y-HOSPITALIDAD` | [090-administracion-turismo-hospitalidad.html](https://malla.duoc.cl/mallas/turismo-hospitalidad/090-administracion-turismo-hospitalidad.html) | 42 | 8 | `08c95d9430fa26e4f874e5f45b2b8893ab6ab6b47fff4b973d35ecad1dac488f` |
| Técnico en Turismo y Hospitalidad | Turismo y Hospitalidad | `DUOC-TECNICO-EN-TURISMO-Y-HOSPITALIDAD` | [091-tec-turismo-hospitalidad.html](https://malla.duoc.cl/mallas/turismo-hospitalidad/091-tec-turismo-hospitalidad.html) | 22 | 4 | `5ce23e251a7f266fb2b366c42e8958f47e1fa484a2c4eaa445543ba1b517c9eb` |
