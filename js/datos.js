// ============================================================================
// K — PERFORMANCE SYSTEM · Catálogos fijos (músculos, rangos, ejercicios...)
// Aquí no hay lógica: si quieres cambiar una referencia o un texto, es este fichero.
// ============================================================================

// Trazado oficial de la K (misma geometría en todas las versiones)
const TRAZO_K = "M19 483V150C19 80 98 16 201 15C187 27 178 42 178 62V298C178 317 188 321 199 311L284 230C291 223 299 223 306 230L511 425C518 431 525 433 533 431C508 466 460 482 408 482C356 482 324 470 295 440L191 340C184 332 175 332 167 340ZM287 15H487L340 165C356 104 338 44 287 15Z";

// peso: importancia en el IGF · series: rango semanal recomendado (series efectivas)
// recup: horas base de recuperación
const MUSCULOS = {
  pectoral:   { nombre: "Pectoral",            peso: 10, series: [10, 20], recup: 60, tren: "sup" },
  dorsal:     { nombre: "Dorsal",              peso: 10, series: [10, 20], recup: 60, tren: "sup" },
  cuadriceps: { nombre: "Cuádriceps",          peso: 10, series: [8, 18],  recup: 72, tren: "inf" },
  isquios:    { nombre: "Isquiosurales",       peso: 8,  series: [6, 16],  recup: 72, tren: "inf" },
  gluteo:     { nombre: "Glúteo mayor",        peso: 8,  series: [6, 16],  recup: 72, tren: "inf" },
  hombros:    { nombre: "Hombros (ant. y lat.)", peso: 7, series: [8, 20], recup: 48, tren: "sup" },
  trapecio:   { nombre: "Trapecio",            peso: 5,  series: [6, 18],  recup: 48, tren: "sup" },
  deltpost:   { nombre: "Deltoides posterior", peso: 4,  series: [6, 18],  recup: 48, tren: "sup" },
  biceps:     { nombre: "Bíceps",              peso: 5,  series: [6, 18],  recup: 48, tren: "sup" },
  triceps:    { nombre: "Tríceps",             peso: 5,  series: [6, 18],  recup: 48, tren: "sup" },
  abdomen:    { nombre: "Abdominales",         peso: 5,  series: [4, 16],  recup: 36, tren: "sup" },
  lumbar:     { nombre: "Lumbar",              peso: 4,  series: [3, 10],  recup: 72, tren: "inf" },
  gemelos:    { nombre: "Gemelos",             peso: 4,  series: [6, 16],  recup: 48, tren: "inf" },
  aductores:  { nombre: "Aductores",           peso: 3,  series: [3, 12],  recup: 48, tren: "inf" },
  abductores: { nombre: "Abductores (glúteo medio)", peso: 3, series: [3, 12], recup: 48, tren: "inf" },
  oblicuos:   { nombre: "Oblicuos y serrato",  peso: 3,  series: [3, 12],  recup: 36, tren: "sup" },
  antebrazo:  { nombre: "Antebrazo",           peso: 2,  series: [3, 12],  recup: 36, tren: "sup" },
  manguito:   { nombre: "Manguito rotador",    peso: 2,  series: [3, 10],  recup: 48, tren: "sup" },
  tibial:     { nombre: "Tibial anterior",     peso: 1,  series: [3, 10],  recup: 36, tren: "inf" },
  cuello:     { nombre: "Cuello",              peso: 1,  series: [3, 10],  recup: 48, tren: "sup" }
};

// Parejas que conviene mantener equilibradas
const PAREJAS = [["pectoral", "dorsal"], ["cuadriceps", "isquios"], ["hombros", "deltpost"], ["biceps", "triceps"]];

// Escala definitiva. sub: límite inferior de cada subrango
const RANGOS = [
  { n: "I",   color: "#8A8F98", texto: "Gris",   sub: [0, 4, 8, 12, 16],      fin: 20,  desc: "Nivel inicial de clasificación" },
  { n: "II",  color: "#22A652", texto: "Verde",  sub: [20, 24, 28, 32, 36],   fin: 40,  desc: "Nivel inicial en desarrollo" },
  { n: "III", color: "#3563FF", texto: "Azul",   sub: [40, 45, 50, 55, 60],   fin: 65,  desc: "Nivel intermedio de rendimiento" },
  { n: "IV",  color: "#E3293F", texto: "Rojo",   sub: [65, 69, 73, 77, 81],   fin: 85,  desc: "Nivel avanzado de rendimiento" },
  { n: "V",   color: "#9447F5", texto: "Morado", sub: [85, 89, 93, 97],       fin: 100, desc: "Nivel muy elevado de rendimiento" },
  { n: "VI",  color: "#FFFFFF", texto: "Blanco", sub: [100],                  fin: 101, desc: "Excelencia y progresión superior" }
];

// ---------------------------------------------------------------------------
// Ejercicios. Claves:
//  prim: músculos principales (cuentan 1 serie) · sec: secundarios (0,5 series)
//  ref: 1RM de nivel avanzado (80 puntos) como múltiplo del peso corporal, hombre.
//       Son referencias orientativas y se pueden ajustar por ejercicio en la app.
//  modo: "kg" carga total · "mano" kg por mancuerna o por lado · "lastre" peso
//        corporal × coef + kg añadidos
//  reps: rango previsto · desc: descanso en segundos · inc: salto de carga
// ---------------------------------------------------------------------------
const EJERCICIOS = {
  press_mancuernas: { nombre: "Press plano con mancuernas", prim: ["pectoral"], sec: ["triceps", "hombros"], estab: "Serrato, manguito rotador, abdomen", tipo: "Compuesto", equipo: "Mancuernas y banco", dif: "Intermedio", ref: .60, modo: "mano", reps: [6, 10], series: 4, desc: 150, inc: 2, tecnica: "Escápulas juntas y hacia abajo. Baja hasta notar el estiramiento del pecho, con el codo a unos 45-60° del tronco.", variantes: "Press de banca, press inclinado, press en máquina" },
  fondos: { nombre: "Fondos lastrados", prim: ["pectoral", "triceps"], sec: ["hombros"], estab: "Serrato, trapecio inferior", tipo: "Compuesto", equipo: "Paralelas y cinturón de lastre", dif: "Avanzado", ref: 1.7, modo: "lastre", coef: 1, reps: [6, 10], series: 3, desc: 150, inc: 2.5, tecnica: "Tronco algo inclinado hacia delante. Baja hasta que el brazo quede paralelo al suelo y sin hundir los hombros.", variantes: "Fondos sin lastre, en máquina asistida" },
  cruce_poleas: { nombre: "Cruce de poleas (de abajo arriba)", prim: ["pectoral"], sec: ["hombros"], estab: "Abdomen, serrato", tipo: "Aislado", equipo: "Poleas", dif: "Intermedio", ref: .34, modo: "mano", reps: [10, 15], series: 3, desc: 75, inc: 1.25, tecnica: "Codo ligeramente flexionado y fijo. Sube en diagonal hasta juntar las manos a la altura del mentón.", variantes: "Cruce alto, aperturas inclinadas" },
  aperturas_maquina: { nombre: "Aperturas en máquina", prim: ["pectoral"], sec: [], estab: "Deltoides anterior", tipo: "Aislado", equipo: "Máquina contractora", dif: "Básico", ref: 1.1, modo: "kg", reps: [10, 15], series: 3, desc: 75, inc: 5, tecnica: "Espalda pegada al respaldo. Controla la vuelta y no rebotes al final del recorrido.", variantes: "Aperturas con mancuernas" },
  elev_laterales: { nombre: "Elevaciones laterales", prim: ["hombros"], sec: ["trapecio"], estab: "Manguito rotador", tipo: "Aislado", equipo: "Mancuernas o polea", dif: "Básico", ref: .24, modo: "mano", reps: [12, 20], series: 4, desc: 60, inc: 1, tecnica: "Lleva el codo hacia fuera, no la mano hacia arriba. Para a la altura del hombro y baja lento.", variantes: "En polea, en máquina" },
  ext_triceps: { nombre: "Extensión de tríceps", prim: ["triceps"], sec: [], estab: "Dorsal, abdomen", tipo: "Aislado", equipo: "Polea", dif: "Básico", ref: .65, modo: "kg", reps: [10, 15], series: 3, desc: 75, inc: 2.5, tecnica: "Codos quietos junto al cuerpo. Extiende del todo y aguanta un instante abajo.", variantes: "Por encima de la cabeza, press francés" },
  dominadas: { nombre: "Dominadas lastradas", prim: ["dorsal"], sec: ["biceps", "trapecio", "antebrazo"], estab: "Abdomen, manguito rotador", tipo: "Compuesto", equipo: "Barra y cinturón de lastre", dif: "Avanzado", ref: 1.62, modo: "lastre", coef: 1, reps: [5, 8], series: 4, desc: 180, inc: 2.5, tecnica: "Empieza bajando las escápulas. Pecho hacia la barra y bajada controlada hasta extender los brazos.", variantes: "Jalón al pecho, dominadas neutras" },
  remo_polea: { nombre: "Remo bajo en polea", prim: ["dorsal", "trapecio"], sec: ["biceps", "deltpost"], estab: "Lumbar, abdomen", tipo: "Compuesto", equipo: "Polea baja", dif: "Intermedio", ref: 1.25, modo: "kg", reps: [8, 12], series: 4, desc: 120, inc: 5, tecnica: "Tronco estable. Lleva el agarre al ombligo juntando las escápulas, sin balancearte.", variantes: "Remo con barra, remo en máquina" },
  face_pull: { nombre: "Face pull", prim: ["deltpost"], sec: ["trapecio", "manguito"], estab: "Abdomen", tipo: "Aislado", equipo: "Polea y cuerda", dif: "Básico", ref: .52, modo: "kg", reps: [12, 20], series: 3, desc: 60, inc: 2.5, tecnica: "Tira hacia la frente separando la cuerda y termina con rotación externa del hombro.", variantes: "Con goma" },
  pajaritos: { nombre: "Pajaritos", prim: ["deltpost"], sec: ["trapecio"], estab: "Lumbar", tipo: "Aislado", equipo: "Mancuernas", dif: "Básico", ref: .2, modo: "mano", reps: [12, 20], series: 3, desc: 60, inc: 1, tecnica: "Tronco inclinado y espalda neutra. Abre con los codos, sin encoger el cuello.", variantes: "Contractora inversa" },
  curl_predicador: { nombre: "Curl predicador", prim: ["biceps"], sec: ["antebrazo"], estab: "—", tipo: "Aislado", equipo: "Barra Z y banco Scott", dif: "Básico", ref: .56, modo: "kg", reps: [8, 12], series: 3, desc: 90, inc: 2.5, tecnica: "Axila apoyada en el banco. Baja casi hasta extender, sin dejar caer el peso.", variantes: "En máquina, a una mano" },
  curl_martillo: { nombre: "Curl martillo", prim: ["biceps"], sec: ["antebrazo"], estab: "Abdomen", tipo: "Aislado", equipo: "Mancuernas", dif: "Básico", ref: .33, modo: "mano", reps: [8, 12], series: 3, desc: 75, inc: 2, tecnica: "Agarre neutro y codo fijo. No te ayudes con la espalda.", variantes: "Con cuerda en polea" },
  sentadilla: { nombre: "Sentadilla a 90°", prim: ["cuadriceps"], sec: ["gluteo", "aductores", "lumbar"], estab: "Abdomen, erectores", tipo: "Compuesto", equipo: "Barra y rack", dif: "Avanzado", ref: 2.0, modo: "kg", reps: [5, 8], series: 4, desc: 180, inc: 5, tecnica: "Pies firmes y rodillas en la línea de los pies. Baja hasta 90° con la espalda neutra y el abdomen tenso.", variantes: "Hack, prensa, sentadilla frontal" },
  bulgaras_cuad: { nombre: "Búlgaras de cuádriceps", prim: ["cuadriceps"], sec: ["gluteo", "aductores"], estab: "Glúteo medio, abdomen", tipo: "Compuesto", equipo: "Mancuernas y banco", dif: "Avanzado", ref: .44, modo: "mano", reps: [8, 12], series: 3, desc: 120, inc: 2, tecnica: "Paso corto y tronco vertical. Deja que la rodilla avance sin levantar el talón.", variantes: "En multipower, zancadas" },
  ext_rodilla: { nombre: "Extensión de rodilla", prim: ["cuadriceps"], sec: [], estab: "—", tipo: "Aislado", equipo: "Máquina", dif: "Básico", ref: 1.2, modo: "kg", reps: [10, 15], series: 3, desc: 75, inc: 5, tecnica: "Rodilla alineada con el eje de la máquina. Aprieta un segundo arriba.", variantes: "A una pierna" },
  aduccion: { nombre: "Aducción en máquina", prim: ["aductores"], sec: [], estab: "—", tipo: "Aislado", equipo: "Máquina", dif: "Básico", ref: 1.2, modo: "kg", reps: [12, 15], series: 3, desc: 60, inc: 5, tecnica: "Recorrido completo, sin que las placas choquen.", variantes: "En polea baja" },
  peso_muerto_rumano: { nombre: "Peso muerto rumano", prim: ["isquios"], sec: ["gluteo", "lumbar", "antebrazo"], estab: "Dorsal, abdomen", tipo: "Compuesto", equipo: "Barra", dif: "Avanzado", ref: 1.9, modo: "kg", reps: [6, 10], series: 4, desc: 180, inc: 5, tecnica: "Cadera hacia atrás y barra pegada a la pierna. Baja hasta donde aguante la espalda neutra.", variantes: "Con mancuernas, a una pierna" },
  bulgaras_gluteo: { nombre: "Búlgaras de glúteo", prim: ["gluteo"], sec: ["cuadriceps", "abductores"], estab: "Glúteo medio, abdomen", tipo: "Compuesto", equipo: "Mancuernas y banco", dif: "Avanzado", ref: .46, modo: "mano", reps: [8, 12], series: 3, desc: 120, inc: 2, tecnica: "Paso largo y tronco inclinado. Empuja con el talón.", variantes: "En déficit, en multipower" },
  hip_thrust: { nombre: "Hip thrust", prim: ["gluteo"], sec: ["isquios"], estab: "Abdomen, aductores", tipo: "Compuesto", equipo: "Barra y banco", dif: "Intermedio", ref: 2.5, modo: "kg", reps: [8, 12], series: 4, desc: 120, inc: 5, tecnica: "Mentón recogido y costillas abajo. Extiende la cadera sin arquear la zona lumbar.", variantes: "En máquina, a una pierna" },
  patada_gluteo: { nombre: "Patada de glúteo", prim: ["gluteo"], sec: [], estab: "Abdomen", tipo: "Aislado", equipo: "Polea o máquina", dif: "Básico", ref: .5, modo: "mano", reps: [12, 15], series: 3, desc: 60, inc: 2.5, tecnica: "Mueve solo la cadera, con la pelvis quieta.", variantes: "En máquina multicadera" },
  abduccion: { nombre: "Abducción de cadera", prim: ["abductores"], sec: ["gluteo"], estab: "—", tipo: "Aislado", equipo: "Máquina", dif: "Básico", ref: 1.1, modo: "kg", reps: [12, 20], series: 3, desc: 60, inc: 5, tecnica: "Abre controlando y aguanta un instante fuera.", variantes: "En polea baja" },
  curl_femoral: { nombre: "Curl femoral", prim: ["isquios"], sec: ["gemelos"], estab: "Glúteo", tipo: "Aislado", equipo: "Máquina", dif: "Básico", ref: .85, modo: "kg", reps: [8, 12], series: 3, desc: 90, inc: 5, tecnica: "Cadera pegada al banco y bajada en unos tres segundos.", variantes: "Sentado, tumbado, nórdico" },
  gemelos_hack: { nombre: "Gemelos en hack", prim: ["gemelos"], sec: [], estab: "Tibial", tipo: "Aislado", equipo: "Máquina hack", dif: "Básico", ref: 2.2, modo: "kg", reps: [10, 15], series: 4, desc: 60, inc: 5, tecnica: "Estira del todo abajo, pausa y sube al máximo.", variantes: "En prensa, sentado" },
  // --- Opciones para cubrir los huecos de la rutina o variar ---
  press_banca: { nombre: "Press de banca", prim: ["pectoral"], sec: ["triceps", "hombros"], estab: "Serrato, dorsal", tipo: "Compuesto", equipo: "Barra y banco", dif: "Intermedio", ref: 1.45, modo: "kg", reps: [5, 8], series: 4, desc: 180, inc: 2.5, tecnica: "Escápulas fijas, pies firmes y barra a la parte baja del pecho.", variantes: "Con pausa, agarre cerrado" },
  press_inclinado: { nombre: "Press inclinado con mancuernas", prim: ["pectoral"], sec: ["hombros", "triceps"], estab: "Manguito rotador", tipo: "Compuesto", equipo: "Mancuernas y banco", dif: "Intermedio", ref: .52, modo: "mano", reps: [8, 12], series: 3, desc: 120, inc: 2, tecnica: "Banco a unos 30°. Más inclinación traslada el trabajo al hombro.", variantes: "Con barra, en multipower" },
  press_militar: { nombre: "Press militar", prim: ["hombros"], sec: ["triceps", "trapecio", "oblicuos"], estab: "Abdomen, glúteo", tipo: "Compuesto", equipo: "Barra", dif: "Avanzado", ref: .92, modo: "kg", reps: [5, 8], series: 3, desc: 150, inc: 2.5, tecnica: "Glúteo y abdomen tensos. La barra sube pegada a la cara y termina sobre la nuca.", variantes: "Con mancuernas, sentado" },
  jalon: { nombre: "Jalón al pecho", prim: ["dorsal"], sec: ["biceps"], estab: "Trapecio inferior", tipo: "Compuesto", equipo: "Polea alta", dif: "Básico", ref: 1.2, modo: "kg", reps: [8, 12], series: 3, desc: 120, inc: 5, tecnica: "Pecho alto y codos hacia abajo, sin tirar con la espalda baja.", variantes: "Agarre neutro, a una mano" },
  crunch_polea: { nombre: "Crunch en polea", prim: ["abdomen"], sec: ["oblicuos"], estab: "Flexores de cadera", tipo: "Aislado", equipo: "Polea alta", dif: "Básico", ref: .95, modo: "kg", reps: [10, 15], series: 3, desc: 60, inc: 5, tecnica: "Enrolla la columna acercando costillas y pelvis. La cadera no se mueve.", variantes: "En máquina" },
  elev_piernas: { nombre: "Elevación de piernas colgado", prim: ["abdomen"], sec: ["oblicuos", "antebrazo"], estab: "Dorsal", tipo: "Compuesto", equipo: "Barra", dif: "Intermedio", ref: .72, modo: "lastre", coef: .45, reps: [8, 15], series: 3, desc: 75, inc: 1, tecnica: "Termina girando la pelvis hacia arriba y evita balancearte.", variantes: "Con rodillas flexionadas" },
  lenador: { nombre: "Leñador en polea", prim: ["oblicuos"], sec: ["abdomen"], estab: "Glúteo, hombros", tipo: "Aislado", equipo: "Polea", dif: "Intermedio", ref: .42, modo: "kg", reps: [10, 15], series: 3, desc: 60, inc: 2.5, tecnica: "Gira tronco y cadera a la vez, con los brazos casi rectos.", variantes: "Press Pallof" },
  curl_muneca: { nombre: "Curl de muñeca", prim: ["antebrazo"], sec: [], estab: "—", tipo: "Aislado", equipo: "Barra o mancuernas", dif: "Básico", ref: .62, modo: "kg", reps: [12, 20], series: 3, desc: 60, inc: 2.5, tecnica: "Antebrazo apoyado y recorrido completo.", variantes: "Inverso, paseo del granjero" },
  tibial_maquina: { nombre: "Elevación de puntas (tibial)", prim: ["tibial"], sec: [], estab: "—", tipo: "Aislado", equipo: "Máquina, polea o kettlebell", dif: "Básico", ref: .5, modo: "kg", reps: [12, 20], series: 3, desc: 45, inc: 2.5, tecnica: "Sube la punta del pie al máximo y baja despacio.", variantes: "De pie contra la pared" },
  rot_externa: { nombre: "Rotación externa en polea", prim: ["manguito"], sec: ["deltpost"], estab: "Trapecio medio", tipo: "Aislado", equipo: "Polea", dif: "Básico", ref: .17, modo: "kg", reps: [12, 20], series: 3, desc: 45, inc: 1.25, tecnica: "Codo pegado al costado. Poco peso y mucho control.", variantes: "Tumbado con mancuerna" },
  encogimientos: { nombre: "Encogimientos", prim: ["trapecio"], sec: ["antebrazo"], estab: "Lumbar", tipo: "Aislado", equipo: "Mancuernas", dif: "Básico", ref: .68, modo: "mano", reps: [10, 15], series: 3, desc: 75, inc: 2, tecnica: "Sube recto hacia las orejas, sin girar los hombros.", variantes: "Con barra" },
  ext_lumbar: { nombre: "Extensión lumbar a 45°", prim: ["lumbar"], sec: ["gluteo", "isquios"], estab: "Abdomen", tipo: "Compuesto", equipo: "Banco a 45°", dif: "Básico", ref: .95, modo: "lastre", coef: .55, reps: [10, 15], series: 3, desc: 75, inc: 2.5, tecnica: "Sube hasta alinear el cuerpo, sin arquearte de más.", variantes: "En máquina" },
  flex_cuello: { nombre: "Flexión de cuello", prim: ["cuello"], sec: [], estab: "—", tipo: "Aislado", equipo: "Disco o arnés", dif: "Intermedio", ref: .27, modo: "kg", reps: [15, 25], series: 3, desc: 60, inc: 1.25, tecnica: "Movimiento lento y corto. Empieza con muy poco peso.", variantes: "Con goma, isométrico" }
};

// Rutina de partida del documento: cuatro bloques
const RUTINAS_INICIALES = {
  empujes: { nombre: "Empujes de tronco", orden: 1, items: ["press_mancuernas", "fondos", "cruce_poleas", "aperturas_maquina", "elev_laterales", "ext_triceps"] },
  tirones: { nombre: "Tirones de tronco", orden: 2, items: ["dominadas", "remo_polea", "face_pull", "pajaritos", "curl_predicador", "curl_martillo"] },
  pierna_ant: { nombre: "Pierna anterior", orden: 3, items: ["sentadilla", "bulgaras_cuad", "ext_rodilla", "aduccion"] },
  pierna_post: { nombre: "Pierna posterior", orden: 4, items: ["peso_muerto_rumano", "bulgaras_gluteo", "hip_thrust", "patada_gluteo", "abduccion", "curl_femoral", "gemelos_hack"] }
};
// 1 = lunes ... 7 = domingo. Martes y jueves son fijos según el documento.
const SEMANA_INICIAL = { 1: "pierna_ant", 2: "empujes", 4: "tirones", 6: "pierna_post" };

const PERFIL_INICIAL = { nombre: "", edad: 20, sexo: "Hombre", altura: 180, peso: 77, pesoObjetivo: 85, experiencia: "Avanzado", anios: 3, actividad: "Alta", diasSemana: 4, minutos: 135, suenoObjetivo: 8, objetivo: "Ganar masa muscular magra y fuerza", frecObjetivo: 2 };

const HABITOS_INICIALES = [
  { id: "entrenar",  nombre: "Entrenar cuatro días por semana", fuente: "sesiones", periodo: "semana", meta: 4, unidad: "días" },
  { id: "agua",      nombre: "Beber dos litros de agua", fuente: "agua", periodo: "dia", meta: 2, unidad: "L", dias: 7 },
  { id: "dormir",    nombre: "Dormir ocho horas", fuente: "sueno", periodo: "dia", meta: 8, unidad: "h", dias: 7 },
  { id: "proteinas", nombre: "Cumplir el objetivo de proteínas", fuente: "proteinas", periodo: "dia", meta: 0, unidad: "g", dias: 7 },
  { id: "pasos",     nombre: "Caminar 8.000 pasos", fuente: "manual", periodo: "dia", meta: 8000, unidad: "pasos", dias: 7 },
  { id: "movilidad", nombre: "Sesión de movilidad", fuente: "manual", periodo: "semana", meta: 3, unidad: "días" },
  { id: "descanso",  nombre: "Respetar los días de descanso", fuente: "descanso", periodo: "dia", meta: 1, unidad: "", dias: 7 }
];

// Alimentos: valores aproximados por 100 g [kcal, proteínas, carbohidratos, grasas, ración g]
const ALIMENTOS = {
  "Pechuga de pollo": [165, 31, 0, 3.6, 150], "Pavo (pechuga)": [135, 29, 0, 1.7, 150], "Ternera magra": [170, 26, 0, 7, 150], "Lomo de cerdo": [155, 26, 0, 5.5, 150],
  "Salmón": [208, 20, 0, 13, 150], "Merluza": [90, 18, 0, 1.8, 180], "Atún al natural": [110, 25, 0, 1, 80], "Huevo": [143, 12.6, .7, 9.5, 60], "Claras de huevo": [52, 11, .7, .2, 100],
  "Arroz blanco cocido": [130, 2.7, 28, .3, 200], "Pasta cocida": [157, 5.8, 31, .9, 200], "Patata cocida": [87, 1.9, 20, .1, 250], "Boniato asado": [90, 2, 21, .2, 200], "Avena": [379, 13, 67, 6.5, 60], "Pan integral": [247, 11, 42, 3.5, 60], "Pan blanco": [265, 9, 49, 3.2, 60], "Quinoa cocida": [120, 4.4, 21, 1.9, 200],
  "Lentejas cocidas": [116, 9, 20, .4, 250], "Garbanzos cocidos": [164, 8.9, 27, 2.6, 200], "Leche semidesnatada": [47, 3.3, 4.8, 1.6, 250], "Yogur griego": [97, 9, 4, 5, 125], "Yogur natural": [61, 3.5, 4.7, 3.3, 125], "Queso fresco batido 0%": [46, 8, 3.5, .1, 250], "Queso curado": [400, 25, 1, 33, 30], "Proteína whey": [390, 78, 7, 6, 30],
  "Plátano": [89, 1.1, 23, .3, 120], "Manzana": [52, .3, 14, .2, 180], "Naranja": [47, .9, 12, .1, 180], "Fresas": [32, .7, 7.7, .3, 150], "Arándanos": [57, .7, 14, .3, 100], "Aguacate": [160, 2, 9, 15, 100],
  "Brócoli": [35, 2.4, 7, .4, 200], "Ensalada mixta": [20, 1.3, 3.5, .2, 150], "Tomate": [18, .9, 3.9, .2, 150], "Judías verdes": [35, 1.9, 7.9, .3, 200], "Verduras salteadas": [65, 2.5, 8, 2.5, 200],
  "Aceite de oliva": [884, 0, 0, 100, 10], "Almendras": [579, 21, 22, 50, 30], "Nueces": [654, 15, 14, 65, 30], "Crema de cacahuete": [588, 25, 20, 50, 20], "Chocolate 85%": [590, 9, 30, 46, 20], "Miel": [304, .3, 82, 0, 15], "Jamón serrano": [240, 31, .5, 12.5, 50], "Tortilla de patatas": [195, 7, 14, 12, 150]
};
const COMIDAS = [["Desayuno", "08:00"], ["Media mañana", "11:30"], ["Comida", "14:30"], ["Merienda", "18:00"], ["Cena", "21:30"]];
const MEDIDAS = [["cintura", "Cintura"], ["pecho", "Pecho"], ["brazo", "Brazo"], ["pierna", "Pierna"]];
