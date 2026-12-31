// ============================================================================
// K — PERFORMANCE SYSTEM · Motor de cálculo (IMF, IGF, maestría, recomendaciones)
//
// Todo son funciones puras: mismos datos de entrada -> mismo resultado. No hay
// IA ni azar. Fórmula del documento:
//     IMF = F·0,35 + V·0,30 + Fr·0,15 + C·0,20
//
// Cómo se protege contra falsas progresiones:
//   · la fuerza usa la MEDIANA de las últimas sesiones, no la mejor marca suelta
//   · la puntuación mostrada se acerca poco a poco al valor calculado
//   · sin sesiones recientes se congela (falta de información ≠ falta de progreso)
//   · las pausas (enfermedad, vacaciones) se descuentan de las ventanas de 28 días
// ============================================================================
const ALGORITMO = "1.0";
const PESOS_IMF = { F: .35, V: .30, Fr: .15, C: .20 };

// ---- Fechas: se trabaja con números de día para poder restar sin líos de zona horaria
const isoLocal = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const numDia = iso => { const [a, m, d] = iso.slice(0, 10).split("-").map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const isoDia = n => new Date(n * 864e5).toISOString().slice(0, 10);
const diaSemana = n => ((n + 3) % 7 + 7) % 7 + 1;          // 1 = lunes ... 7 = domingo

const limitar = (x, a, b) => Math.max(a, Math.min(b, x));
const media = v => v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
const mediana = v => { if (!v.length) return null; const o = [...v].sort((a, b) => a - b), m = o.length >> 1; return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2; };
// Interpolación lineal por tramos sobre una lista de puntos [x, y]
function tramos(x, p) {
  if (x <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = p[i - 1], [c, d] = p[i]; return b + (d - b) * (x - a) / (c - a); }
  return p[p.length - 1][1];
}

// ---- Rangos ---------------------------------------------------------------
function rangoDe(p) {
  if (p == null) return null;
  const v = Math.min(100, Math.floor(p + 1e-6));
  const i = RANGOS.findIndex(r => v < r.fin), r = RANGOS[i];
  let s = 0; r.sub.forEach((x, k) => { if (v >= x) s = k; });
  const siguiente = s + 1 < r.sub.length ? r.sub[s + 1] : (RANGOS[i + 1] ? RANGOS[i + 1].sub[0] : null);
  return { i, n: r.n, color: r.color, texto: r.texto, sub: s + 1, de: r.sub.length, siguiente, faltan: siguiente == null ? 0 : Math.max(0, siguiente - p),
    etiqueta: i === 5 ? "Rango VI" : `Rango ${r.n} · Nivel ${s + 1}/${r.sub.length}` };
}

// ---- Fuerza ---------------------------------------------------------------
// Carga real movida. En los ejercicios con lastre se suma el peso corporal.
const cargaReal = (ej, kg, pc) => ej.modo === "lastre" ? pc * (ej.coef ?? 1) + (+kg || 0) : (+kg || 0);

// 1RM estimado con Epley, contando las repeticiones en reserva (RIR). Una repetición
// con RIR 0 es un récord real, no una estimación.
function unaRM(ej, kg, reps, rir, pc) {
  const c = cargaReal(ej, kg, pc); reps = +reps || 0;
  if (reps < 1 || c <= 0) return 0;
  const r = Math.min(20, reps + limitar(+rir || 0, 0, 4));
  return r <= 1 ? c : c * (1 + r / 30);
}
// Compara un 1RM con la referencia PROPIA de ese ejercicio -> 0-100
function nivelFuerza(ej, rm, pc, perfil) {
  if (!rm) return null;
  const inf = MUSCULOS[ej.prim[0]]?.tren === "inf";
  const sexo = perfil.sexo === "Mujer" ? (inf ? .74 : .6) : 1;
  const e = +perfil.edad || 25, edad = e < 18 ? .9 : e > 40 ? Math.max(.6, 1 - (e - 40) * .008) : 1;
  // El peso corporal escala con exponente 0,67: pesar el doble no equivale a levantar el doble
  const referencia = ej.ref * 77 * Math.pow(pc / 77, .67) * sexo * edad;
  return tramos(rm / referencia, [[0, 0], [.35, 20], [.55, 40], [.77, 62], [1, 80], [1.3, 100]]);
}
const PROGRESO_MENSUAL = { "Principiante": 4, "Intermedio": 2, "Avanzado": 1, "Élite": .5 };   // % mensual de 1RM esperable

// ---- Preparación de datos ---------------------------------------------------
const serieEfectiva = s => s.hecha !== false && !s.calent && +s.reps > 0 && (s.rir == null || s.rir === "" || +s.rir <= 4);

function pesoEn(D, dia) {
  let p = +D.perfil.peso || 75;
  for (const m of D.medidas) { if (numDia(m.fecha) > dia) break; if (m.peso) p = +m.peso; }
  return p;
}
/** Resume las sesiones para que el resto de cálculos sea rápido. */
function preparar(D) {
  const ses = D.sesiones.filter(s => s.fin !== false).map(s => {
    const dia = numDia(s.fecha), pc = pesoEn(D, dia), ej = [];
    for (const x of s.ejercicios || []) {
      const e = D.ejercicios[x.id]; if (!e) continue;
      const tr = (x.series || []).filter(k => k.hecha !== false && !k.calent && +k.reps > 0);
      if (!tr.length) continue;
      const ef = tr.filter(serieEfectiva);
      // series muy cortas o larguísimas suman la mitad como estímulo de hipertrofia
      const series = ef.reduce((a, k) => a + (+k.reps < 4 || +k.reps > 30 ? .5 : 1), 0);
      const rms = tr.map(k => unaRM(e, k.kg, k.reps, k.rir, pc));
      const top = tr[rms.indexOf(Math.max(...rms))];
      ej.push({ id: x.id, e, series, n: tr.length, rm: Math.max(...rms), kg: Math.max(...tr.map(k => +k.kg || 0)), top,
        reps: tr.reduce((a, k) => a + +k.reps, 0), vol: tr.reduce((a, k) => a + cargaReal(e, k.kg, pc) * k.reps * (e.modo === "mano" ? 2 : 1), 0), tecnica: x.tecnica, todas: tr });
    }
    return { s, dia, pc, ej, vol: ej.reduce((a, x) => a + x.vol, 0), series: ej.reduce((a, x) => a + x.n, 0) };
  }).sort((a, b) => a.dia - b.dia || String(a.s.hora).localeCompare(String(b.s.hora)));
  const porEj = {};
  for (const s of ses) for (const x of s.ej) (porEj[x.id] ??= []).push({ dia: s.dia, ses: s, ...x });
  const pausado = new Set();
  for (const p of D.pausas || []) for (let d = numDia(p.ini); d <= numDia(p.fin); d++) pausado.add(d);
  return { ses, porEj, pausado, inicio: D.perfil.inicio ? numDia(D.perfil.inicio) : (ses[0]?.dia ?? numDia(isoLocal())) };
}

// Ventana de N días activos (sin contar pausas) que termina en t
function ventana(P, t, n = 28) {
  const dias = []; let d = t;
  while (dias.length < n && d > t - 200) { if (!P.pausado.has(d)) dias.push(d); d--; }
  return dias;                                               // de más reciente a más antiguo
}
// Marca declarada en la evaluación inicial convertida a 1RM
function rmDeclarado(D, id) {
  const m = D.perfil.marcas?.[id], e = D.ejercicios[id];
  return m && e && +m.reps ? unaRM(e, m.kg, m.reps, m.rir, +D.perfil.peso || 75) : 0;
}
const rolDe = (e, m) => e.prim.includes(m) ? 1 : e.sec.includes(m) ? .5 : 0;
const rangoSeries = (D, m) => D.perfil.seriesObj?.[m] || MUSCULOS[m].series;

// ---- Los cuatro indicadores de un músculo en el día t -----------------------
function indicadores(D, P, m, t) {
  const v = ventana(P, t), ini = v[v.length - 1], enV = new Set(v);
  const previos = v.filter(d => d < P.inicio).length;        // días anteriores al alta: se usan los datos declarados
  const ses = P.ses.filter(s => s.dia >= ini && s.dia <= t);
  const lista = Object.keys(D.ejercicios).filter(id => D.ejercicios[id].prim.includes(m));

  // F · progresión de fuerza -------------------------------------------------
  let sw = 0, sn = 0, tw = 0, st = 0, reales = 0, declarados = 0; const detalle = [];
  for (const id of lista) {
    const e = D.ejercicios[id], h = (P.porEj[id] || []).filter(x => x.dia <= t && x.dia > ini - 56);
    const rec = h.filter(x => x.dia > ini - 14), rd = P.inicio > ini - 28 ? rmDeclarado(D, id) : 0;
    if (!rec.length && !rd) continue;
    reales += rec.length; if (rd) declarados++;
    if (!rd && (P.porEj[id] || []).filter(x => x.dia <= t).length < 2 && lista.length) { detalle.push({ id, nuevo: true }); continue; }
    const marcas = [...(rd ? [rd] : []), ...rec.map(x => x.rm)].slice(-4);
    const rm = mediana(marcas), pc = pesoEn(D, t), nivel = nivelFuerza(e, rm, pc, D.perfil);
    const peso = Math.max(1, rec.reduce((a, x) => a + x.series, 0) + (rd ? (+D.perfil.marcas[id].series || 3) * previos / 7 : 0));
    sn += nivel * peso; sw += peso;
    // tendencia: últimas 4 semanas frente a las anteriores
    const ah = h.filter(x => x.dia >= ini), an = h.filter(x => x.dia < ini);
    let g = null;
    if (ah.length >= 2 && (an.length >= 1 || rd)) {
      const a0 = an.length ? mediana(an.map(x => x.rm)) : rd, d0 = an.length ? media(an.map(x => x.dia)) : P.inicio - 1;
      const meses = Math.max(.75, (media(ah.map(x => x.dia)) - d0) / 30);
      g = (mediana(ah.map(x => x.rm)) / a0 - 1) * 100 / meses;
      const esp = PROGRESO_MENSUAL[D.perfil.experiencia] || 1.5;
      let T = tramos(g, [[-3 * esp - 2, 10], [-esp, 45], [0, 62], [esp, 90], [1.6 * esp, 100]]);
      if (nivel >= 99 && g > -1) T = 100;                    // en la élite, mantener ya es máximo
      st += T * peso; tw += peso;
    }
    detalle.push({ id, rm, nivel, g });
  }
  if (!sw) return { sinDatos: true, detalle, reales };
  const N = sn / sw, T = tw ? st / tw : null, F = T == null ? N : .65 * N + .35 * T;

  // V · volumen semanal de series efectivas ------------------------------------
  let sr = 0, tone = 0, sesM = new Map();
  for (const s of ses) for (const x of s.ej) {
    const r = rolDe(x.e, m); if (!r) continue;
    sr += x.series * r; tone += x.vol * r;
    sesM.set(s.dia, (sesM.get(s.dia) || 0) + x.series * r);
  }
  let decl = 0, frDecl = 0;
  if (previos) for (const id in D.perfil.marcas || {}) {
    const e = D.ejercicios[id], k = D.perfil.marcas[id]; if (!e || !+k.reps) continue;
    const r = rolDe(e, m); decl += (+k.series || 3) * (+k.frec || 1) * r;
  }
  if (previos) for (const w in D.semana) {                    // estímulos por semana según el plan declarado
    const n = (D.rutinas[D.semana[w]]?.items || []).reduce((a, it) => { const k = D.perfil.marcas?.[it.id], e = D.ejercicios[it.id]; return a + (k && +k.reps && e ? (+k.series || 3) * rolDe(e, m) : 0); }, 0);
    frDecl += n >= 3 ? 1 : n >= 2 ? .5 : 0;
  }
  const semanas = 4, series = (sr + decl * previos / 7) / semanas, [mn, mx] = rangoSeries(D, m), med = mn + (mx - mn) * .35;     // a partir de aquí, volumen óptimo
  const V = tramos(series, [[0, 0], [mn, 75], [med, 100], [mx, 100], [mx * 1.5, 65], [mx * 2.2, 40]]);

  // Fr · frecuencia: sesiones por semana que lo estimulan de verdad --------------
  const dias = [...sesM].sort((a, b) => a[0] - b[0]).filter(x => x[1] >= 2);
  let frec = dias.reduce((a, x) => a + (x[1] >= 3 ? 1 : .5), 0) / semanas + frDecl * previos / 28;
  const obj = +D.perfil.frecObjetivo || 2;
  let Fr = tramos(frec / obj, [[0, 0], [.5, 65], [.9, 100], [1.6, 100], [2.5, 60]]);
  let juntas = 0; for (let i = 1; i < dias.length; i++) if (dias[i][0] - dias[i - 1][0] < 2 && dias[i][1] >= 4 && dias[i - 1][1] >= 4) juntas++;
  Fr = Math.max(0, Fr - juntas * 5);                         // sin 48 h entre sesiones duras, baja

  // C · constancia: previstos frente a completados, sin premiar los extra ----------
  const plan = +D.perfil.diasSemana || 3, hechos = new Set(ses.map(s => s.dia)); let cu = 0, reg = 0, cont = 0;
  for (let k = 0; k < 4; k++) {
    const b = v.slice(k * 7, k * 7 + 7), ant = b.filter(d => d < P.inicio).length;
    const h = b.filter(d => hechos.has(d)).length + plan * ant / 7;
    cu += Math.min(1, h / plan); if (h >= plan - 1.01) reg++;
    if (ant >= 4 || b.some(d => sesM.has(d))) cont++;
  }
  const C = 100 * (.6 * cu + .2 * reg + .2 * cont) / 4;
  const imf = F * PESOS_IMF.F + V * PESOS_IMF.V + Fr * PESOS_IMF.Fr + C * PESOS_IMF.C;
  return { imf, F, V, Fr, C, N, T, series, frec, tone: tone / semanas, detalle, reales, declarados, rango: [mn, mx], obj };
}

// ---- Evolución día a día ------------------------------------------------------
/** Recorre el historial completo y devuelve puntuaciones, IGF y maestría. */
function calcularTodo(D, hoyIso = isoLocal()) {
  const P = preparar(D), hoy = numDia(hoyIso), ini = Math.min(P.inicio, P.ses[0]?.dia ?? P.inicio), M = {};
  const dias7 = d => { const v = ventana(P, d, 10); return v[v.length - 1]; };
  const actividad = P.ses.map(s => s.dia);
  const cong = Object.fromEntries((D.historico || []).map(h => [h.fecha, h]));
  const fechas = Object.keys(cong).sort(), corte = fechas.length ? numDia(fechas[fechas.length - 1]) : null;
  for (const m in MUSCULOS) {
    let p = null; const h = [];
    // semanas ya cerradas: se respetan tal y como se calcularon en su día
    for (const f of fechas) { const x = cong[f].imf?.[m]; if (x != null) { h.push([numDia(f), x]); p = x; } }
    const desde = corte != null ? corte + 1 : ini;
    let ultimo = null, sinReciente = false;
    for (let t = Math.min(desde, hoy); t <= hoy; t++) {
      const activo = actividad.some(d => d <= t && d >= dias7(t)) || t === P.inicio || t - P.inicio < 7;
      if ((!activo || P.pausado.has(t)) && p != null && t !== hoy) { h.push([t, p]); continue; }
      const r = indicadores(D, P, m, t);
      if (t === hoy) ultimo = r;
      if (r.sinDatos) { if (p != null) { sinReciente = true; if (t === hoy) h.push([t, p]); } continue; }
      sinReciente = false;
      if (p == null) p = r.imf;
      else if (activo && !P.pausado.has(t)) {
        const d = r.imf - p;                                 // acercamiento gradual, más lento al bajar
        p = Math.abs(d) < .3 ? r.imf : p + (d > 0 ? Math.min(d * .15, .6) : Math.max(d * .1, -.2));
      }
      h.push([t, p]);
    }
    const r = ultimo || { sinDatos: true, detalle: [], reales: 0 };
    const antes = k => { let x = null; for (const q of h) if (q[0] <= hoy - k) x = q[1]; return x; };
    const p7 = antes(7), p30 = antes(30);
    // validación: hacen falta 3 sesiones reales de sus ejercicios principales
    const nReal = P.ses.filter(s => s.ej.some(x => x.e.prim.includes(m))).length;
    M[m] = { id: m, p: p == null ? null : limitar(p, 0, 100), h, ind: r, rango: rangoDe(p), d7: p != null && p7 != null ? p - p7 : null, d30: p != null && p30 != null ? p - p30 : null,
      previa: p7, provisional: p != null && nReal < 3, nReal, sinReciente };
    M[m].indirecto = P.ses.filter(s => s.dia > hoy - 28).reduce((a, s) => a + s.ej.reduce((b, x) => b + x.series * rolDe(x.e, m), 0), 0) / 4;
    if (M[m].p >= 100) M[m].maestria = maestria(D, P, m, h, hoy);
  }
  // IGF: media ponderada; los músculos sin datos no cuentan como cero
  const pesos = m => +(D.perfil.pesosIGF?.[m] ?? MUSCULOS[m].peso);
  const mapas = {}; for (const m in M) { mapas[m] = new Map(M[m].h); }
  const igfH = [], act = {}; let todas = new Set(); for (const m in M) M[m].h.forEach(x => todas.add(x[0]));
  for (const d of [...todas].sort((a, b) => a - b)) {
    let a = 0, b = 0; for (const m in M) { if (mapas[m].has(d)) act[m] = mapas[m].get(d); if (act[m] != null) { a += act[m] * pesos(m); b += pesos(m); } }
    if (b) igfH.push([d, a / b]);
  }
  const con = Object.values(M).filter(x => x.p != null), sp = con.reduce((a, x) => a + pesos(x.id), 0);
  const igf = sp ? con.reduce((a, x) => a + x.p * pesos(x.id), 0) / sp : null;
  const at = k => { let x = null; for (const q of igfH) if (q[0] <= hoy - k) x = q[1]; return x; };
  return { P, M, hoy, igf, igfH, rango: rangoDe(igf), d7: igf != null && at(7) != null ? igf - at(7) : null, d30: igf != null && at(30) != null ? igf - at(30) : null, con: con.length, version: ALGORITMO };
}

/** Rango Blanco: el IMF se queda en 100 y lo que mejora después suma maestría. */
function maestria(D, P, m, h, hoy) {
  const desde = h.find(x => x[1] >= 99.999)?.[0] ?? hoy; let pts = 0, records = 0;
  for (const id in P.porEj) {
    if (!D.ejercicios[id].prim.includes(m)) continue;
    let mx = 0; for (const x of P.porEj[id]) { if (x.dia > desde && mx && x.rm > mx * 1.005) { pts += 15; records++; } mx = Math.max(mx, x.rm); }
  }
  const sem = {}; P.ses.filter(s => s.dia > desde).forEach(s => { const k = Math.floor((s.dia + 3) / 7); sem[k] = (sem[k] || 0) + 1; });
  const completas = Object.values(sem).filter(n => n >= (+D.perfil.diasSemana || 3)).length;
  pts += completas * 5;
  return { nivel: 1 + Math.floor(pts / 50), pts, resto: pts % 50, records, completas, desde };
}

// ---- Récords ----------------------------------------------------------------
function records(P, id, hastaDia = Infinity, excluir = null) {
  const h = (P.porEj[id] || []).filter(x => x.dia <= hastaDia && x.ses.s.id !== excluir);
  if (!h.length) return null;
  const r = { kg: null, rm: null, vol: null, real: null };
  for (const x of h) {
    for (const s of x.todas) { const kg = +s.kg || 0;
      if (!r.kg || kg > r.kg.kg || (kg === r.kg.kg && +s.reps > r.kg.reps)) r.kg = { kg, reps: +s.reps, dia: x.dia };
      if (+s.reps === 1 && (!r.real || kg > r.real.kg)) r.real = { kg, dia: x.dia }; }
    if (!r.rm || x.rm > r.rm.v) r.rm = { v: x.rm, dia: x.dia, s: x.top };
    if (!r.vol || x.vol > r.vol.v) r.vol = { v: x.vol, dia: x.dia };
  }
  return r;
}

// ---- Recuperación --------------------------------------------------------------
const estadoRecup = (D, hoy) => {
  const r = D.recuperacion.filter(x => numDia(x.fecha) > hoy - 6 && numDia(x.fecha) <= hoy);
  return { n: r.length, sueno: media(r.filter(x => x.sueno).map(x => +x.sueno)), fatiga: media(r.filter(x => x.fatiga).map(x => +x.fatiga)), energia: media(r.filter(x => x.energia).map(x => +x.energia)), agujetas: media(r.filter(x => x.agujetas).map(x => +x.agujetas)) };
};
function recuperacionMusculo(D, P, m, ahora = Date.now()) {
  let u = null; for (const s of P.ses) { const n = s.ej.reduce((a, x) => a + x.series * rolDe(x.e, m), 0); if (n >= 1) u = { s, n }; }
  if (!u) return null;
  const f = estadoRecup(D, numDia(isoLocal(new Date(ahora))));
  const horas = MUSCULOS[m].recup * limitar(.6 + u.n / 15, .65, 1.3) * (f.fatiga >= 4 || (f.sueno && f.sueno < 6.5) ? 1.2 : 1);
  const fin = new Date(`${u.s.s.fecha}T${u.s.s.hora || "18:00"}`).getTime() + horas * 36e5;
  return { ultimo: u.s, horas: Math.round(horas), faltan: Math.max(0, Math.round((fin - ahora) / 36e5)), pct: limitar(100 - (fin - ahora) / (horas * 36e5) * 100, 0, 100) };
}

// ---- Qué hacer en la próxima sesión de un ejercicio (doble progresión) --------------
function propuesta(D, P, id, item) {
  const e = D.ejercicios[id], h = P.porEj[id] || [], [lo, hi] = item?.reps || e.reps, inc = +e.inc || 2.5, peso = k => e.modo === "lastre" && !k ? "el peso corporal" : fmtKg(k);
  const f = estadoRecup(D, numDia(isoLocal())), cansado = f.fatiga >= 4 || (f.sueno != null && f.sueno < 6);
  if (!h.length) { const m = D.perfil.marcas?.[id]; return { tipo: "nuevo", kg: item?.kg ?? m?.kg ?? null, texto: m?.reps ? "Primera sesión: confirma la marca que indicaste." : "Primera vez: busca un peso que te deje 2 repeticiones en reserva." }; }
  const u = h.slice(-2), tope = x => { const k = Math.max(...x.todas.map(s => +s.kg || 0)); return x.todas.filter(s => (+s.kg || 0) === k); };
  const kg = Math.max(...u[u.length - 1].todas.map(s => +s.kg || 0));
  const cumple = x => { const t = tope(x); return t.length >= 2 && t.every(s => +s.reps >= hi) && x.tecnica !== "mala" && (media(t.map(s => s.rir === "" || s.rir == null ? 1 : +s.rir)) >= 1); };
  const mismo = u.length === 2 && Math.max(...u[0].todas.map(s => +s.kg || 0)) === kg;
  if (mismo && u.every(cumple)) {
    if (cansado) return { tipo: "espera", kg, texto: `Cumples para subir, pero arrastras fatiga o poco sueño. Repite ${peso(kg)} y sube la próxima.` };
    return { tipo: "subir", kg: kg + inc, de: kg, texto: `Dos sesiones seguidas llegando a ${hi} repeticiones con margen. Prueba ${peso(kg + inc)}.` };
  }
  if (cumple(u[u.length - 1])) return { tipo: "confirma", kg, texto: `Has llegado a ${hi} repeticiones. Confírmalo otra sesión con ${peso(kg)} antes de subir.` };
  if (h.length >= 3) { const a = h.slice(-3).map(x => x.rm); if (a[2] < a[1] * .97 && a[1] < a[0] * .97) return { tipo: "bajar", kg: Math.max(0, Math.round((kg * .92) / inc) * inc), de: kg, texto: "Dos sesiones seguidas a la baja. Valora aligerar un 8 % y recuperar sensaciones." }; }
  const mejor = Math.max(...tope(u[u.length - 1]).map(s => +s.reps));
  return { tipo: "reps", kg, texto: mejor < lo ? `Quédate en ${peso(kg)} hasta alcanzar ${lo} repeticiones.` : `Mantén ${peso(kg)} y busca una repetición más (${Math.min(hi, mejor + 1)}).` };
}
const fmtKg = k => (Math.round(k * 100) / 100).toLocaleString("es-ES") + " kg";

/** Estancamiento de un ejercicio: ≥5 sesiones en ≥4 semanas sin mejorar. */
function estancado(P, id, hoy) {
  const h = (P.porEj[id] || []).filter(x => x.dia > hoy - 56);
  if (h.length < 5 || h[h.length - 1].dia - h[0].dia < 27 || h[h.length - 1].dia < hoy - 14) return false;
  const k = Math.ceil(h.length / 2); return mediana(h.slice(-k).map(x => x.rm)) < mediana(h.slice(0, h.length - k).map(x => x.rm)) * 1.002;
}

// ---- Recomendaciones: siempre revisables, nunca se aplican solas ------------------
function recomendaciones(D, R) {
  const { P, M, hoy } = R, o = [], enRutina = {};
  for (const r in D.rutinas) (D.rutinas[r].items || []).forEach(it => { enRutina[it.id] = { r, it }; });
  const f = estadoRecup(D, hoy);
  if (f.n >= 3 && (f.fatiga >= 3.8 || (f.sueno && f.sueno < 6.5)))
    o.push({ k: "fatiga", pr: 9, tipo: "Descanso", titulo: "Fatiga acumulada", texto: `Últimos días: ${f.sueno ? f.sueno.toLocaleString("es-ES", { maximumFractionDigits: 1 }) + " h de sueño" : "sueño sin registrar"}${f.fatiga ? " y fatiga " + f.fatiga.toLocaleString("es-ES", { maximumFractionDigits: 1 }) + "/5" : ""}. Valora un día extra de descanso o quitar una serie por ejercicio esta semana.` });
  for (const id in enRutina) {
    const e = D.ejercicios[id], { r, it } = enRutina[id]; if (!e) continue;
    const p = propuesta(D, P, id, it);
    if (p.tipo === "subir" && +it.kg !== p.kg) o.push({ k: "s" + id + p.kg, pr: 8, tipo: "Carga", ej: id, titulo: `${e.nombre}: ${fmtKg(p.de)} → ${fmtKg(p.kg)}`, texto: p.texto + " Solo si la técnica acompaña.", ac: { r, id, campo: "kg", v: p.kg }, boton: "Aplicar a la rutina" });
    else if (p.tipo === "bajar") o.push({ k: "b" + id + p.kg, pr: 7, tipo: "Carga", ej: id, titulo: `${e.nombre}: rendimiento a la baja`, texto: p.texto, ac: { r, id, campo: "kg", v: p.kg }, boton: `Bajar a ${fmtKg(p.kg)}` });
    else if (estancado(P, id, hoy)) o.push({ k: "e" + id + Math.floor(hoy / 28), pr: 6, tipo: "Estancamiento", ej: id, titulo: `${e.nombre}: sin mejora en un mes`, texto: `Prueba a cambiar el rango de repeticiones, revisar el descanso entre series o usar una variante (${e.variantes || "otro agarre o máquina"}) durante 4-6 semanas.` });
  }
  const ultima = P.ses[P.ses.length - 1]?.dia, parado = ultima != null && hoy - ultima > 10;
  if (parado) o.push({ k: "r" + ultima, pr: 10, tipo: "Vuelta", titulo: `${hoy - ultima} días sin registrar sesiones`, texto: P.pausado.has(hoy) ? "Estás en pausa: tus puntuaciones se mantienen congeladas." : "Tus puntuaciones están congeladas. Si ha sido un descanso o una enfermedad, regístralo como pausa en tu perfil para que no cuente en contra. Al volver, empieza con un 10 % menos de carga." });
  const tiempo = hoy - P.inicio >= 14 || P.ses.length >= 6;
  for (const m in M) {
    const x = M[m], n = MUSCULOS[m].nombre, i = x.ind;
    if (x.p == null) {
      if (tiempo && !Object.values(enRutina).some(q => D.ejercicios[q.it.id]?.prim.includes(m))) {
        const op = Object.keys(D.ejercicios).find(id => D.ejercicios[id].prim.includes(m));
        const dest = Object.keys(D.rutinas).sort((a, b) => (D.rutinas[a].items || []).length - (D.rutinas[b].items || []).length)[0];
        o.push({ k: "h" + m, pr: MUSCULOS[m].peso >= 4 ? 4 : 2, tipo: "Sin trabajo directo", m, titulo: `${n}: sin trabajo directo`, texto: `Solo recibe ${(+x.indirecto).toLocaleString("es-ES", { maximumFractionDigits: 1 })} series semanales indirectas. Una opción: ${op ? D.ejercicios[op].nombre.toLowerCase() : "un ejercicio específico"}.`, ac: op && dest ? { r: dest, id: op, campo: "nuevo" } : null, boton: op && dest ? `Añadir a ${D.rutinas[dest].nombre}` : null });
      }
      continue;
    }
    if (!tiempo || parado || i.sinDatos) continue;
    const cand = Object.values(enRutina).find(q => D.ejercicios[q.it.id].prim.includes(m));
    if (i.series < i.rango[0] * .95) o.push({ k: "v" + m + Math.floor(hoy / 14), pr: 5, tipo: "Volumen", m, titulo: `${n}: poco volumen`, texto: `${i.series.toLocaleString("es-ES", { maximumFractionDigits: 1 })} series semanales frente a un mínimo de ${i.rango[0]}. Añade una o dos series y revisa en dos semanas.`, ac: cand ? { r: cand.r, id: cand.it.id, campo: "series", v: (+cand.it.series || 3) + 1 } : null, boton: cand ? `+1 serie en ${D.ejercicios[cand.it.id].nombre.toLowerCase()}` : null });
    else if (i.series > i.rango[1] * 1.15) o.push({ k: "x" + m + Math.floor(hoy / 14), pr: 5, tipo: "Volumen", m, titulo: `${n}: volumen muy alto`, texto: `${i.series.toLocaleString("es-ES", { maximumFractionDigits: 1 })} series semanales, por encima de ${i.rango[1]}. Si no mejoras, quita alguna.`, ac: cand ? { r: cand.r, id: cand.it.id, campo: "series", v: Math.max(1, (+cand.it.series || 3) - 1) } : null, boton: cand ? `−1 serie en ${D.ejercicios[cand.it.id].nombre.toLowerCase()}` : null });
    if (MUSCULOS[m].peso >= 7 && i.frec < i.obj * .6) o.push({ k: "f" + m + Math.floor(hoy / 28), pr: 3, tipo: "Frecuencia", m, titulo: `${n}: una sola vez por semana`, texto: `Tu objetivo es ${i.obj} estímulos semanales. Reparte sus series en dos días: por ejemplo, pasa un ejercicio a otra sesión sin añadir volumen total.` });
  }
  for (const [a, b] of PAREJAS) {
    const x = M[a].p, y = M[b].p; if (x == null || y == null || Math.abs(x - y) < 15) continue;
    const flojo = x < y ? a : b, fuerte = x < y ? b : a;
    o.push({ k: "d" + a + Math.floor(hoy / 28), pr: 4, tipo: "Desequilibrio", m: flojo, titulo: `${MUSCULOS[flojo].nombre} por detrás`, texto: `${Math.round(Math.abs(x - y))} puntos menos que ${MUSCULOS[fuerte].nombre.toLowerCase()}. Colócalo al principio de la sesión para darle prioridad.` });
  }
  const quita = D.ajustes?.descartadas || [];
  return o.filter(x => !quita.includes(x.k)).sort((a, b) => b.pr - a.pr);
}

/** Pequeños objetivos de la semana (microprogresión). */
function micro(D, R) {
  const o = [], h = R.P.porEj, L = Object.values(R.M).filter(x => x.p != null && x.rango.siguiente != null).sort((a, b) => a.rango.faltan - b.rango.faltan)[0];
  if (L) o.push({ m: L.id, t: `${MUSCULOS[L.id].nombre}: ${L.rango.faltan.toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} puntos para el siguiente nivel` });
  for (const r in D.rutinas) for (const it of D.rutinas[r].items || []) { if (o.length >= 3 || !h[it.id] || !D.ejercicios[it.id]) continue; const p = propuesta(D, R.P, it.id, it); if (p.tipo === "reps" || p.tipo === "confirma") o.push({ ej: it.id, t: `${D.ejercicios[it.id].nombre}: ${p.texto}` }); }
  return o;
}

/** ¿Rindes más cuando duermes? Compara el 1RM de cada sesión con tu media reciente. */
function suenoRendimiento(D, P) {
  const s = Object.fromEntries(D.recuperacion.map(r => [numDia(r.fecha), +r.sueno])), meta = (+D.perfil.suenoObjetivo || 8) - .5, bien = [], mal = [];
  for (const id in P.porEj) P.porEj[id].forEach((x, i, a) => { if (i < 3 || !s[x.dia]) return; const q = x.rm / media(a.slice(i - 3, i).map(y => y.rm)) * 100 - 100; (s[x.dia] >= meta ? bien : mal).push(q); });
  return { bien: media(bien), mal: media(mal), nb: bien.length, nm: mal.length, meta };
}
