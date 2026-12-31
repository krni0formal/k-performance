// ============================================================================
// Arranque, navegación y gestión de eventos
// ============================================================================
const RUTAS = [["inicio", "Inicio"], ["mapa", "Mapa"], ["entrenar", "Entrenar"], ["estadisticas", "Progreso"], ["nutricion", "Nutrición"], ["objetivos", "Objetivos"]];
let ruta = "inicio", pendiente = false, primera = true;
const leeRuta = () => { const h = location.hash.slice(1); return V[h] ? h : "inicio"; };
function irA(r) { if (location.hash.slice(1) !== r) location.hash = r; else pintar(); }

function pintar() {
  pendiente = false; const app = $("#app"), y = scrollY, foco = document.activeElement?.id, d = D(), hay = !!A.datos.config.perfil;
  if (A.modo === "cargando" || A.modo === "espera" || A.modo === "sin-acceso") {
    app.style.padding = 0; app.innerHTML = `<div class="carga">${logoK(true)}${A.modo === "cargando" ? `<span class="barra"><i></i></span>` : `<div class="pila" style="max-width:42ch"><p>${A.modo === "espera" ? "Tus datos tardan más de lo normal en llegar. Se abrirán en cuanto haya conexión." : esc(A.error || "No se puede abrir tu espacio de datos. Inicia sesión en Claude con la cuenta propietaria y recarga.")}</p><button class="b" data-a="demo">Ver datos de ejemplo</button></div>`}</div>`; return;
  }
  if (EV || !hay) { app.style.padding = 0; app.innerHTML = EV ? vistaEvaluacion() : vistaBienvenida(); if (foco) document.getElementById(foco)?.focus(); return; }
  app.style.padding = ""; const nuevo = d.avisos[0]?.t > (d.ajustes.avisoVisto || 0);
  const html = `${A.modo === "demo" ? `<div class="banda"><span>Datos de ejemplo</span><button data-a="salirDemo">Salir</button></div>` : ""}<header class="cab"><a class="marca" href="#inicio" style="text-decoration:none" aria-label="Inicio">${logoK(true)}<span>Performance System</span></a><button class="icono" data-a="avisos" aria-label="Avisos${nuevo ? ", hay nuevos" : ""}">${ico("campana")}${nuevo ? "<i></i>" : ""}</button><a class="icono" href="#perfil" aria-label="Perfil y ajustes">${ico("perfil")}</a></header>
  <nav class="nav" aria-label="Principal"><div class="marca-l">${logoK(true)}<span>Performance<br>System</span></div>${RUTAS.map(([r, t]) => `<a href="#${r}" ${r === ruta ? 'aria-current="page"' : ""}>${ico(r)}${t}</a>`).join("")}</nav><main id="vista">${V[ruta]()}</main>`;
  const misma = app.dataset.r === ruta; app.innerHTML = html; app.dataset.r = ruta; app.dataset.quieto = misma ? 1 : 0; if (misma) $("main").style.animation = "none";
  if (misma) app.querySelectorAll(".barra i,.linea").forEach(e => { e.style.animation = "none"; });
  montarGraficas(app); scrollTo(0, misma ? y : 0); if (foco) { const e = document.getElementById(foco); if (e && e !== document.activeElement) e.focus({ preventScroll: true }); }
  if (primera && ruta === "inicio") cuentaCifra(); primera = false; tic();
}
/** La cifra del IGF sube hasta su valor al abrir la app. */
function cuentaCifra() { const c = $("#cifra"); if (!c || matchMedia("(prefers-reduced-motion:reduce)").matches) return; const v = +c.dataset.v, t0 = performance.now(), n = c.firstChild; const f = t => { if (!c.isConnected) return; const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); n.data = n1(v * e); if (k < 1) requestAnimationFrame(f); else n.data = n1(v); }; requestAnimationFrame(f); }

// Un cambio que llega de otro dispositivo no debe borrar lo que estás escribiendo
const escribiendo = () => { const e = document.activeElement; return e && /INPUT|TEXTAREA|SELECT/.test(e.tagName) && !/checkbox|range|file/.test(e.type) && $("#app").contains(e); };
let prog = 0; A.oyentes.add(remoto => { if (remoto && escribiendo()) { pendiente = true; return; } clearTimeout(prog); prog = setTimeout(() => { pintar(); if (_hoja && typeof _hoja.cuerpo === "function" && !$("#hoja").contains(document.activeElement?.closest("input,select,textarea"))) pintaHoja(); }, remoto ? 60 : 0); if (remoto && A.listo) alListo(); });
addEventListener("focusout", () => setTimeout(() => { if (pendiente && !escribiendo()) pintar(); }, 50));
let hechoListo = false; function alListo() { if (hechoListo || !A.datos.config.perfil || A.modo === "demo") return; hechoListo = true; setTimeout(() => { archivarSemanas(); revisarAvances(); }, 600); }

// ---- Eventos delegados: data-a (clic), data-i (escribir), data-c (cambiar), data-f (formularios)
const lanza = (tipo, e) => { const el = e.target.closest?.(`[data-${tipo}]`); if (!el || el.disabled) return; const f = ACC[el.dataset[tipo]]; if (!f) return; f(tipo === "a" ? el.dataset.x : el.value, el); };
document.addEventListener("click", e => { if (e.target.id === "hoja") return cerrarHoja(); lanza("a", e); });
document.addEventListener("input", e => lanza("i", e)); document.addEventListener("change", e => lanza("c", e));
document.addEventListener("keydown", e => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.("path[data-a]")) { e.preventDefault(); lanza("a", e); } });
document.addEventListener("submit", e => { e.preventDefault(); const f = FORM[e.target.dataset.f]; if (f) f(Object.fromEntries(new FormData(e.target)), e.target); });
ACC.cerrar = () => cerrarHoja(); ACC.confirma = () => { const f = confirmar.f; cerrarHoja(); f?.(); };
$("#hoja").addEventListener("close", () => { _hoja = null; });
const listo = t => { cerrarHoja(); vibrar(20); mensaje(t); };

const FORM = {
  recup: f => { const s = num(f.sueno); if (s == null || s < 0 || s > 24) return mensaje("Indica las horas de sueño"); guardar("recuperacion", f.fecha, { fecha: f.fecha, sueno: s, calidad: +f.calidad, fatiga: +f.fatiga, agujetas: +f.agujetas, energia: +f.energia, sensacion: +f.sensacion, notas: f.notas }); listo("Recuperación registrada"); },
  medir: f => { if (!f.fecha) return; const o = { fecha: f.fecha }; for (const k of ["peso", ...MEDIDAS.map(m => m[0])]) { const v = num(f[k]); if (v > 0) o[k] = v; } if (Object.keys(o).length < 2) return mensaje("Rellena al menos un dato"); guardar("medidas", f.fecha, { ...(A.datos.medidas[f.fecha] || {}), ...o }); listo("Medidas guardadas"); setTimeout(revisarAvances, 300); },
  ejercicio: f => {
    const prim = [], sec = []; for (const m in MUSCULOS) { if (f["m_" + m] === "p") prim.push(m); if (f["m_" + m] === "s") sec.push(m); } if (!prim.length) { $("#errEj").textContent = "Marca al menos un músculo principal."; return; }
    const id = f.id || "x" + nuevoId(), b = D().ejercicios[id] || { reps: [8, 12], series: 3, desc: 90 }, ref = num(f.ref);
    guardar("ejercicios", id, { ...(A.datos.ejercicios[id] || {}), nombre: f.nombre.trim(), tipo: f.tipo, dif: f.dif, equipo: f.equipo, prim, sec, modo: f.modo, coef: f.modo === "lastre" ? b.coef ?? 1 : 1, inc: num(f.inc) || 2.5, ref: ref > 0 ? ref : 1, tecnica: f.tecnica, variantes: f.variantes, video: f.video, estab: b.estab || "", reps: b.reps, series: b.series, desc: b.desc }); listo("Ejercicio guardado");
  },
  terminar: f => cierraSesion(f),
  comida: f => { const v = ["kcal", "p", "c", "f"].map(k => num(f[k])), g = num(f.g); if (!(g > 0) || v.some(x => x == null || x < 0)) return mensaje("Revisa las cantidades"); const dia = E.dieta || isoLocal(), d = diaComida(dia), i = { id: f.id || nuevoId(), nombre: f.nombre.trim(), g, comida: f.comida, hora: f.hora, kcal: v[0] * g / 100, p: v[1] * g / 100, c: v[2] * g / 100, f: v[3] * g / 100 }; const k = d.items.findIndex(x => x.id === i.id); if (k >= 0) d.items[k] = i; else d.items.push(i); guardar("comidas", dia, d); if (!catalogo()[i.nombre]) guardar("alimentos", nuevoId(), { nombre: i.nombre, v: [...v, g] }); listo(f.id ? "Guardado" : "Añadido"); },
  objNut: f => { const o = {}; for (const k of ["kcal", "p", "c", "f", "agua"]) { o[k] = num(f[k]); if (!(o[k] > 0)) return mensaje("Todos los objetivos deben ser mayores que cero"); } ponConfig("nutricion", o); listo("Objetivo actualizado"); },
  valorHab: f => { const v = num(f.v); if (v == null || !f.fecha) return; const r = copia(D().registros[f.fecha] || { fecha: f.fecha, v: {} }); r.v[f.id] = v; guardar("registros", f.fecha, r); listo("Registrado"); },
  habito: f => { const id = f.id || nuevoId(), a = A.datos.habitos[id] || { fuente: "manual", orden: D().habitos.length }, m = num(f.meta); guardar("habitos", id, { ...a, nombre: f.nombre.trim(), ...(f.periodo ? { periodo: f.periodo } : {}), ...(m > 0 ? { meta: m, ...(a.fuente === "agua" ? { metaPropia: true } : {}) } : {}), ...(f.unidad != null ? { unidad: f.unidad } : {}) }); listo("Hábito guardado"); },
  objetivo: f => {
    const id = f.id || nuevoId(), a = A.datos.objetivos[id] || { creado: isoLocal() }, meta = num(f.meta); if (meta == null) return mensaje("Indica la meta"); const o = { ...a, tipo: f.tipo, ref: f.ref || null, meta, fecha: f.fecha || null, titulo: f.titulo.trim() };
    if (f.tipo === "manual") { o.valor = num(f.valor) || 0; o.unidad = f.unidad || ""; }
    if (!o.titulo) { const n = f.tipo === "ejercicio" ? D().ejercicios[f.ref].nombre : f.tipo === "imf" ? "IMF de " + MUSCULOS[f.ref].nombre.toLowerCase() : f.tipo === "medida" ? MEDIDAS.find(m => m[0] === f.ref)[1] : f.tipo === "manual" ? "Objetivo" : TIPOS_OBJ[f.tipo][0]; o.titulo = `${n}: ${n1(meta)} ${TIPOS_OBJ[f.tipo][1]}`; }
    if (!f.id || a.tipo !== f.tipo || a.ref !== o.ref) o.desde = valorObjetivo(o) ?? 0; delete o.hecho; guardar("objetivos", id, o); listo("Objetivo guardado"); setTimeout(revisarAvances, 300);
  },
  pausa: f => { if (f.fin < f.ini) return mensaje("La fecha final es anterior a la inicial"); if (numDia(f.fin) - numDia(f.ini) > 180) return mensaje("Una pausa puede durar como máximo 180 días"); guardar("pausas", nuevoId(), f); listo("Pausa registrada"); },
  pesos: f => { const w = {}, s = {}; for (const m in MUSCULOS) { const x = num(f["w_" + m]), a = num(f["a_" + m]), b = num(f["b_" + m]); if (!(x >= 0) || !(a > 0) || !(b > a)) return mensaje(`Revisa ${MUSCULOS[m].nombre}: el máximo debe superar al mínimo`); w[m] = x; s[m] = [a, b]; } ponConfig("perfil", { ...A.datos.config.perfil, pesosIGF: w, seriesObj: s }); listo("Ajustes guardados"); }
};
$("#defs").innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS_K}</svg>`;
addEventListener("hashchange", () => { ruta = leeRuta(); if ($("#hoja").open) cerrarHoja(); pintar(); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && A.listo && pintar.dia !== isoLocal()) { pintar.dia = isoLocal(); A.version++; if (!escribiendo() && !$("#hoja").open) pintar(); } }); pintar.dia = isoLocal();
ruta = leeRuta(); pintar(); iniciarAlmacen();
