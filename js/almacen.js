// ============================================================================
// Guardado de datos. Dos modos con la misma interfaz:
//   · "nube":  base de datos privada del artefacto (se sincroniza entre móvil y PC)
//   · "local": localStorage de este navegador (al abrir la app desde tu ordenador)
// La demostración usa un tercer modo en memoria que no guarda nada.
// ============================================================================
const LISTAS = ["sesiones", "medidas", "fotos", "recuperacion", "comidas", "habitos", "registros", "objetivos", "pausas", "historico", "alimentos", "ejercicios", "plan", "avisos"];
const TODAS = ["config", ...LISTAS];
const CLAVE = "k-performance-v1";

const A = { modo: "cargando", datos: vacio(), version: 0, listo: false, error: "", db: null, assets: null, descargas: null, oyentes: new Set() };
function vacio() { return Object.fromEntries(TODAS.map(c => [c, {}])); }
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const copia = x => JSON.parse(JSON.stringify(x));
function avisar(remoto) { A.version++; A.oyentes.forEach(f => f(remoto)); }

// Cola por documento: nunca hay dos escrituras a la vez sobre el mismo
const cola = new Map();
function escribir(col, id, dato) {
  if (A.modo === "demo") return;
  if (A.modo === "local") {
    clearTimeout(escribir.t);
    escribir.t = setTimeout(volcarLocal, 150); return;
  }
  if (!A.db) return;
  const k = col + "/" + id, q = cola.get(k);
  if (q) { q.sig = { dato }; return; }
  const e = { sig: null }; cola.set(k, e);
  (async () => {
    let act = { dato };
    while (act) {
      try { const ref = A.db.doc(k); if (act.dato === null) await ref.delete(); else await ref.set(act.dato); A.error = ""; }
      catch (x) {
        if (x?.code === "unavailable" && !act.rep) { await new Promise(r => setTimeout(r, 900 + Math.random() * 900)); act.rep = true; if (!e.sig) continue; }
        else { A.error = x?.code === "quota_exceeded" ? "La base de datos está llena." : "No se ha podido guardar el último cambio. Comprueba la conexión."; mensaje(A.error, "mal"); }
      }
      act = e.sig; e.sig = null;
    }
    cola.delete(k);
  })();
}
function volcarLocal() {
  clearTimeout(escribir.t);
  try { localStorage.setItem(CLAVE, JSON.stringify(A.datos)); }
  catch { mensaje("El navegador no tiene espacio para guardar. Exporta una copia desde tu perfil.", "mal"); }
}
addEventListener("pagehide", () => { if (A.modo === "local") volcarLocal(); });

function guardar(col, id, dato) { const d = copia(dato); A.datos[col][id] = d; escribir(col, id, d); avisar(false); }
function borrar(col, id) { delete A.datos[col][id]; escribir(col, id, null); avisar(false); }
const config = (id, def = null) => A.datos.config[id] ?? def;
const ponConfig = (id, d) => guardar("config", id, d);

async function iniciarAlmacen(alCambiar) {
  const enNube = typeof window.claude?.use === "function";
  if (!enNube) { cargarLocal(); return; }
  const lento = setTimeout(() => { if (!A.listo) { A.modo = "espera"; avisar(true); } }, 10000);
  const usar = n => window.claude.use(n).catch(() => null);
  usar("assets").then(x => { A.assets = x; }); usar("downloads").then(x => { A.descargas = x; });
  const db = await usar("db");
  if (!db) { clearTimeout(lento); A.modo = "sin-acceso"; avisar(true); return; }
  A.db = db; const falta = new Set(TODAS);
  for (const c of TODAS) db.collection(c).limit(1000).onSnapshot(s => {
    const n = {}; s.docs.forEach(d => { n[d.id] = d.data(); });
    for (const k of cola.keys()) { const [cc, id] = k.split("/"); if (cc === c) { if (A.datos[c][id]) n[id] = A.datos[c][id]; else delete n[id]; } }
    if (A.modo === "demo") { A.real[c] = n; return; }
    A.datos[c] = n;
    if (!s.metadata.fromCache) falta.delete(c);
    if (!falta.size && !A.listo) { clearTimeout(lento); A.listo = true; A.modo = "nube"; }
    if (A.listo) avisar(true);
  }, () => { clearTimeout(lento); if (!A.listo) A.modo = "sin-acceso"; A.error = "Se ha perdido la conexión con tus datos. Recarga la página."; avisar(true); });
}
function cargarLocal() {
  try { const d = JSON.parse(localStorage.getItem(CLAVE) || "null"); if (d) A.datos = { ...vacio(), ...d }; } catch { /* sin almacenamiento */ }
  A.modo = "local"; A.listo = true; avisar(true);
}

// ---- Demostración ---------------------------------------------------------
function entrarDemo() {
  if (A.modo === "demo") return;
  A.modoReal = A.modo; A.real = A.datos;
  const d = generarDemo(), n = vacio(), porId = v => Object.fromEntries(v.map(x => [x.id, x]));
  n.config = { perfil: d.perfil, rutinas: d.rutinas, semana: d.semana, nutricion: objetivoNutricion(d.perfil), ajustes: {} };
  for (const c of ["sesiones", "medidas", "recuperacion", "habitos", "objetivos"]) n[c] = porId(d[c]);
  n.comidas = d.comidas; n.registros = d.registros;
  A.datos = n; A.modo = "demo"; avisar(true);
}
function salirDemo() { if (A.modo !== "demo") return; A.datos = A.real; A.modo = A.modoReal; A.real = null; avisar(true); }

// ---- Vista ordenada de los datos, tal y como la espera el motor ------------------
let _D = null, _R = null, _v = -1;
const porFecha = o => Object.entries(o).map(([id, x]) => ({ ...x, id })).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
function D() {
  if (_v === A.version && _D) return _D;
  const c = A.datos; _v = A.version; _R = null;
  const ej = {}; for (const id in EJERCICIOS) ej[id] = { ...EJERCICIOS[id], ...(c.ejercicios[id] || {}) };
  for (const id in c.ejercicios) if (!ej[id] && c.ejercicios[id].nombre) ej[id] = { sec: [], ...c.ejercicios[id], propio: true };
  return _D = { perfil: { ...PERFIL_INICIAL, ...(c.config.perfil || {}) }, ejercicios: ej, rutinas: c.config.rutinas || rutinasDe(RUTINAS_INICIALES), semana: c.config.semana || SEMANA_INICIAL,
    ajustes: c.config.ajustes || {}, nutricion: c.config.nutricion || objetivoNutricion({ ...PERFIL_INICIAL, ...(c.config.perfil || {}) }), plan: c.plan,
    sesiones: porFecha(c.sesiones), medidas: porFecha(c.medidas), fotos: porFecha(c.fotos), recuperacion: porFecha(c.recuperacion), comidas: c.comidas, registros: c.registros,
    habitos: Object.entries(c.habitos).map(([id, x]) => ({ ...x, id })).sort((a, b) => (a.orden ?? 9) - (b.orden ?? 9)), objetivos: Object.entries(c.objetivos).map(([id, x]) => ({ ...x, id })), pausas: Object.entries(c.pausas).map(([id, x]) => ({ ...x, id })),
    historico: porFecha(c.historico), alimentos: c.alimentos, avisos: Object.entries(c.avisos).map(([id, x]) => ({ ...x, id })).sort((a, b) => b.t - a.t) };
}
function R() { const d = D(); return _R ??= calcularTodo(d); }

/** Archiva las semanas cerradas con la versión del algoritmo que las calculó. */
function archivarSemanas() {
  if (A.modo === "demo" || !A.datos.config.perfil) return;
  const r = R(), hay = A.datos.historico, ult = Object.keys(hay).sort().pop(); let hubo = false;
  for (let d = Math.max(r.P.inicio, ult ? numDia(ult) + 1 : 0); d <= r.hoy - 8; d++) {
    if (diaSemana(d) !== 7) continue;
    const imf = {}; for (const m in r.M) { let v = null; for (const q of r.M[m].h) if (q[0] <= d) v = q[1]; if (v != null) imf[m] = Math.round(v * 1000) / 1000; }
    if (Object.keys(imf).length) { const f = isoDia(d), x = { fecha: f, v: ALGORITMO, imf }; hay[f] = x; escribir("historico", f, x); hubo = true; }
  }
  if (hubo) A.version++;
}
/** Vuelve a calcular el historial entero (tras corregir sesiones antiguas). */
function recalcularHistorial() { for (const f of Object.keys(A.datos.historico)) { delete A.datos.historico[f]; escribir("historico", f, null); } avisar(false); }

// ---- Nutrición: objetivo sugerido (Mifflin-St Jeor + actividad + superávit) -----------
function objetivoNutricion(p) {
  const peso = +p.peso || 75, base = 10 * peso + 6.25 * (+p.altura || 175) - 5 * (+p.edad || 25) + (p.sexo === "Mujer" ? -161 : 5);
  const act = { "Baja": 1.4, "Media": 1.55, "Alta": 1.7 }[p.actividad] || 1.55, dif = (+p.pesoObjetivo || peso) - peso;
  const kcal = Math.round((base * act + (dif > 1 ? 300 : dif < -1 ? -350 : 0)) / 50) * 50, prot = Math.round(peso * 2 / 5) * 5, gra = Math.round(peso * .95 / 5) * 5;
  return { kcal, p: prot, f: gra, c: Math.round((kcal - prot * 4 - gra * 9) / 4 / 5) * 5, agua: 2 };
}
