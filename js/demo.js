// ============================================================================
// Datos de ejemplo para explorar la app. Viven solo en memoria: nunca se guardan
// ni se mezclan con los reales. También sirven para probar el algoritmo.
// ============================================================================
function azar(semilla) { let a = semilla; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function rutinasDe(base) {
  const o = {};
  for (const r in base) o[r] = { ...base[r], items: base[r].items.map(id => typeof id === "string" ? { id, series: EJERCICIOS[id].series, reps: [...EJERCICIOS[id].reps], desc: EJERCICIOS[id].desc } : { ...id }) };
  return o;
}
/** op: { semanas, nivel (0-1.4 sobre la referencia), mejora (% mensual), falta (prob. de saltar sesión), perfil } */
function generarDemo(op = {}) {
  const { semanas = 22, nivel = .8, mejora = 1.6, falta = .08, perfil = {}, semilla = 7 } = op, r = azar(semilla), hoy = numDia(isoLocal()), ini = hoy - semanas * 7;
  const D = { perfil: { ...PERFIL_INICIAL, nombre: "Ejemplo", inicio: isoDia(ini), marcas: {}, ...perfil }, ejercicios: { ...EJERCICIOS }, rutinas: rutinasDe(RUTINAS_INICIALES), semana: { ...SEMANA_INICIAL }, plan: {}, nutricion: null, ajustes: {},
    sesiones: [], medidas: [], fotos: [], recuperacion: [], comidas: {}, habitos: HABITOS_INICIALES.map(h => ({ ...h })), registros: {}, objetivos: [], pausas: [], historico: [], alimentos: {}, avisos: [] };
  const fuerza = {}, pc0 = +D.perfil.peso, sx = D.perfil.sexo === "Mujer" ? .65 : 1;
  const kgDe = (id, f, reps, pc) => { const e = EJERCICIOS[id], rm = e.ref * 77 * Math.pow(pc / 77, .67) * sx * f, c = rm / (1 + (reps + 1.5) / 30); return e.modo === "lastre" ? Math.max(0, c - pc * (e.coef ?? 1)) : c; };
  for (const x in D.rutinas) for (const it of D.rutinas[x].items) {
    fuerza[it.id] = nivel * (.62 + r() * .6); const e = EJERCICIOS[it.id], rp = Math.round((e.reps[0] + e.reps[1]) / 2);
    D.perfil.marcas[it.id] = { kg: Math.round(kgDe(it.id, fuerza[it.id], rp, pc0) / e.inc) * e.inc, reps: rp, rir: 1, series: it.series, frec: 1 };
  }
  const est = {};
  for (let d = ini; d <= hoy; d++) {
    const w = diaSemana(d), mes = (d - ini) / 30, fecha = isoDia(d), pc = pc0 + Math.min(6, mes * .7) + (r() - .5) * .7;
    const sueno = Math.round((7.6 + (r() - .5) * 1.8) * 2) / 2, fat = limitar(Math.round(2.4 + (7.6 - sueno) * .8 + r()), 1, 5);
    if (r() > .12) D.recuperacion.push({ id: fecha, fecha, sueno, calidad: limitar(Math.round(sueno / 2), 1, 5), fatiga: fat, agujetas: limitar(Math.round(1 + r() * 2.4), 1, 5), energia: limitar(6 - fat, 1, 5), sensacion: limitar(6 - fat, 1, 5) });
    if (d % 3 === 0) D.medidas.push({ id: fecha, fecha, peso: Math.round(pc * 10) / 10, ...((d - ini) % 30 < 3 ? { cintura: Math.round((81 + mes * .25) * 10) / 10, pecho: Math.round((101 + mes * .6) * 10) / 10, brazo: Math.round((36.5 + mes * .22) * 10) / 10, pierna: Math.round((57 + mes * .4) * 10) / 10 } : {}) });
    const rut = D.semana[w];
    if (rut && (d < hoy || w % 2 === 0) && r() > falta) {
      const s = { id: "d" + d, fecha, hora: "18:" + (10 + Math.floor(r() * 40)), rutina: rut, nombre: D.rutinas[rut].nombre, fin: true, rpe: limitar(Math.round(7.6 + r() * 1.6), 6, 10), notas: "", ejercicios: [] }, dia = 1 + (r() - .5) * .025 + (sueno - 7.6) * .006;
      let tot = 0;
      for (const it of D.rutinas[rut].items) {
        const e = EJERCICIOS[it.id], f = fuerza[it.id] * Math.pow(1 + mejora / 100, mes) * dia, [lo, hi] = it.reps;
        est[it.id] ??= D.perfil.marcas[it.id].kg; const rm = e.ref * 77 * Math.pow(pc / 77, .67) * sx * f, ser = []; let ok = true;
        for (let k = 0; k < it.series; k++) { const c = e.modo === "lastre" ? est[it.id] + pc * (e.coef ?? 1) : est[it.id]; const tot2 = Math.floor((rm / Math.max(1, c) - 1) * 30 - k * .5), rir = limitar(Math.round(1 + r() - k * .3), 0, 3), reps = limitar(tot2 - rir, 3, hi); if (reps < hi) ok = false; ser.push({ kg: est[it.id], reps, rir: Math.max(rir, Math.min(3, tot2 - reps)), hecha: true, desc: it.desc }); tot += it.desc + 45; }
        s.ejercicios.push({ id: it.id, series: ser, tecnica: "buena" });
        if (ok) est[it.id] = Math.round((est[it.id] + e.inc) * 100) / 100;
      }
      s.duracion = Math.round(tot / 60 + 8 + r() * 12); D.sesiones.push(s);
    }
    if (d > hoy - 60) {
      const k = .86 + r() * .2, meals = [["Desayuno", "08:10", { Avena: 90, "Leche semidesnatada": 300, "Proteína whey": 30, "Plátano": 120 }], ["Comida", "14:30", { "Arroz blanco cocido": 320, "Pechuga de pollo": 200, "Aceite de oliva": 15, "Ensalada mixta": 150 }], ["Merienda", "17:00", { "Yogur griego": 250, Miel: 20, Almendras: 35, "Pan integral": 90, "Jamón serrano": 50 }], ["Cena", "21:40", { "Patata cocida": 350, "Salmón": 180, "Brócoli": 200, "Aceite de oliva": 12, "Pan blanco": 80 }]];
      D.comidas[fecha] = { id: fecha, fecha, agua: Math.round((1.5 + r() * 1.2) * 4) / 4, items: meals.slice(0, d === hoy ? 2 : 4).flatMap(([c, h, a]) => Object.entries(a).map(([n, g], i) => { const v = ALIMENTOS[n], q = Math.round(g * k); return { id: c + i, comida: c, hora: h, nombre: n, g: q, kcal: v[0] * q / 100, p: v[1] * q / 100, c: v[2] * q / 100, f: v[3] * q / 100 }; })) };
      D.registros[fecha] = { id: fecha, fecha, v: { pasos: Math.round(5500 + r() * 5500), movilidad: r() > .55 ? 1 : 0 } };
    }
  }
  D.objetivos = [
    { id: "o1", tipo: "peso", titulo: "Llegar a 85 kg", desde: pc0, meta: 85, creado: isoDia(ini), fecha: isoDia(hoy + 120) },
    { id: "o2", tipo: "ejercicio", ref: "press_mancuernas", titulo: "Press con mancuernas de 44 kg", desde: D.perfil.marcas.press_mancuernas.kg, meta: 44, creado: isoDia(ini), fecha: isoDia(hoy + 60) },
    { id: "o3", tipo: "imf", ref: "dorsal", titulo: "Dorsal en Rango V", desde: 60, meta: 85, creado: isoDia(ini) },
    { id: "o4", tipo: "manual", titulo: "Diez dominadas estrictas seguidas", desde: 0, meta: 10, valor: 10, creado: isoDia(ini), hecho: isoDia(hoy - 40) }
  ];
  D.sesiones.sort((a, b) => a.fecha.localeCompare(b.fecha));
  return D;
}
