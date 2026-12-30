// Cuándo se lee Buscacursos. Horas de Chile (America/Santiago).
// - diaria: una lectura al día a esta hora o, si GitHub atrasa o se salta el
//   cron, en el primer arranque posterior. No depende de caer en una hora UTC.
// - tomas: bloques oficiales de inscripción (los «banners»). Se lee antes del
//   primer bloque de cada día y al terminar cada bloque.
// Al agregar una toma, el test exige que algún cron del workflow arranque en
// los 10 minutos siguientes a cada lectura de toma.
// - pausa: con un motivo escrito, ninguna lectura programada consulta a la UC
//   (ni la diaria ni las de toma). Para reanudar, dejarla en null.
module.exports={
 pausa:'La UC responde 403 desde el 2026-12-21. Pausado el 2026-12-23 hasta tener su permiso.',
 diaria:'03:17',antesMin:30,despuesMin:2,
 tomas:[
  {
   periodo:'2027-1',
   // Tabla «Grupos y fechas de inscripción», revisada el 2026-12-17. Coincide
   // con el Calendario Académico 2027 (Inscripción de Cursos 4 al 18-ene-2027).
   fuente:'https://registrosacademicos.uc.cl/informacion-para-estudiantes/inscripcion-y-retiro-de-cursos/como-se-define-los-horarios-de-inscripcion/',
   // Días con grupos de pregrado (1 a 16): primera etapa 4-5, segunda 6-7,
   // primer reajuste 12-13, segundo 15 y último 18. Los días 8, 11 y 14 son
   // solo del grupo 17 (postgrado): quedan con la lectura diaria.
   dias:['2027-01-04','2027-01-05','2027-01-06','2027-01-07','2027-01-12','2027-01-13','2027-01-15','2027-01-18'],
   bloques:[['08:00','09:00'],['09:10','10:10'],['10:20','11:20'],['11:30','12:30'],['13:30','14:30'],['14:40','15:40'],['15:50','16:50'],['17:00','18:00']],
  },
  // Toma 2027-2 (21 al 31-jul-2027 según el calendario): la UC publica la
  // tabla de bloques cerca del 17 de junio. Agregarla aquí y su cron.
 ],
};
