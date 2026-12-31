// Pantalla 3 · Entrenamiento: hoy, rutinas, ejercicios, historial y sesión en curso
V.entrenar = () => {
  if (config("activa")) return sesionViva();
  const t = E.tabT;
  return `<div class="cabeza"><h1>Entrenamiento</h1></div>${pestanas([["hoy", "Hoy"], ["rutinas", "Rutinas"], ["ejercicios", "Ejercicios"], ["historial", "Historial"]], t, "tabT")}${{ hoy: tHoy, rutinas: tRutinas, ejercicios: tEjercicios, historial: tHistorial }[t]()}`;
};
ACC.tabT = v => { E.tabT = v; pintar(); };

function tHoy() {
  const d = D(), r = R(), px = proximo(), id = E.rutHoy && d.rutinas[E.rutHoy] ? E.rutHoy : px?.rutina || Object.keys(d.rutinas)[0], ru = d.rutinas[id];
  if (!ru) return `<p class="vacio">Crea una rutina para empezar.</p><button class="b p" data-a="nuevaRut">Nueva rutina</button>`;
  return `<div class="rej mp"><section class="tarj"><header><h2>${esc(ru.nombre)}</h2><small>${px?.rutina === id ? mayus(px.d === r.hoy ? "hoy" : DIAS[diaSemana(px.d)]) : ""}</small></header>
   <div class="lista">${ru.items.map(it => { const e = d.ejercicios[it.id]; if (!e) return ""; const p = propuesta(d, r.P, it.id, it); return `<button data-a="ejercicio" data-x="${it.id}"><span class="cr"><b>${esc(e.nombre)}</b><br><small>${it.series} × ${it.reps.join("–")} · ${esc(p.texto)}</small></span><b class="num" style="white-space:nowrap">${(it.kg ?? p.kg) != null ? fmtKg(+(it.kg ?? p.kg)) : "—"}</b></button>`; }).join("")}</div></section>
   <section class="pila" style="align-content:start"><button class="b p g" data-a="empezar" data-x="${id}">Empezar sesión</button><button class="b g" style="font-size:16px" data-a="empezar" data-x="">Sesión libre</button>
   <label class="c">Entrenar otra rutina<select data-c="rutHoy">${Object.entries(d.rutinas).map(([k, x]) => `<option value="${k}" ${k === id ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>
   <div style="max-width:360px;margin:auto;width:100%">${mapaCuerpos({ resaltar: resaltaRutina(ru), accion: null })}</div></section></div>`;
}
function resaltaRutina(ru) { const o = {}; ru.items.forEach(it => { const e = D().ejercicios[it.id]; e?.sec.forEach(m => { o[m] = Math.max(o[m] || 0, .3); }); }); ru.items.forEach(it => D().ejercicios[it.id]?.prim.forEach(m => { o[m] = .85; })); return o; }
ACC.rutHoy = v => { E.rutHoy = v; pintar(); };

// ---- Rutinas ------------------------------------------------------------------
function tRutinas() {
  const d = D();
  return `<div class="rej r2">${Object.entries(d.rutinas).sort((a, b) => (a[1].orden || 9) - (b[1].orden || 9)).map(([k, x]) => { const ds = Object.keys(d.semana).filter(w => d.semana[w] === k).map(w => mayus(DIAS[w])); return `<section class="tarj"><header><h2>${esc(x.nombre)}</h2><small>${ds.join(", ") || "Sin día"}</small></header><p class="gris" style="margin-bottom:16px">${x.items.map(i => esc(d.ejercicios[i.id]?.nombre || "")).join(" · ") || "Sin ejercicios"}</p><div class="fila"><button class="b s" data-a="editaRut" data-x="${k}">Editar</button><button class="b s p" data-a="empezar" data-x="${k}">Empezar</button></div></section>`; }).join("")}</div>
  <div class="fila" style="margin-top:16px"><button class="b" data-a="nuevaRut">Nueva rutina</button><button class="b" data-a="semana">Repartir la semana</button></div>`;
}
ACC.nuevaRut = () => { const r = copia(D().rutinas), id = nuevoId(); r[id] = { nombre: "Nueva rutina", orden: 9, items: [] }; ponConfig("rutinas", r); ACC.editaRut(id); };
ACC.editaRut = id => { E.rut = id; hoja("Editar rutina", () => {
  const ru = D().rutinas[id]; if (!ru) return ""; const d = D();
  return `<label class="c">Nombre<input id="rn" data-c="rutNombre" value="${esc(ru.nombre)}"></label>${ru.items.map((it, i) => `<div class="ej" style="background:var(--carbon)"><div class="entre"><b>${esc(d.ejercicios[it.id]?.nombre || "Ejercicio eliminado")}</b><span class="fila" style="gap:0;flex-wrap:nowrap"><button class="icono" data-a="rutSube" data-x="${i}" aria-label="Subir" ${i ? "" : "disabled"}><svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg></button><button class="icono" data-a="rutQuita" data-x="${i}" aria-label="Quitar">${ico("cerrar")}</button></span></div>
    <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;margin-top:10px">${[["series", "Series", it.series], ["r0", "Mín.", it.reps[0]], ["r1", "Máx.", it.reps[1]], ["desc", "Desc. s", it.desc], ["kg", "kg", it.kg ?? ""]].map(([c, t, v]) => `<label class="c">${t}<input style="padding:0 8px" inputmode="decimal" id="r${i}${c}" data-c="rutCampo" data-x="${i}:${c}" value="${v}"></label>`).join("")}</div></div>`).join("")}
  <label class="c">Añadir ejercicio<select data-c="rutAnade"><option value="">Elegir…</option>${opcionesEj()}</select></label><button class="b mal" data-a="rutBorra">Eliminar rutina</button>`; }); };
const opcionesEj = () => { const d = D(); return Object.keys(MUSCULOS).map(m => { const v = Object.keys(d.ejercicios).filter(id => d.ejercicios[id].prim[0] === m); return v.length ? `<optgroup label="${MUSCULOS[m].nombre}">${v.map(id => `<option value="${id}">${esc(d.ejercicios[id].nombre)}</option>`).join("")}</optgroup>` : ""; }).join(""); };
const conRut = f => { const r = copia(D().rutinas); f(r[E.rut], r); ponConfig("rutinas", r); pintaHoja(); };
ACC.rutNombre = v => conRut(r => { r.nombre = v.trim() || r.nombre; });
ACC.rutCampo = (v, el) => { const [i, c] = el.dataset.x.split(":"), n = num(v); conRut(r => { const it = r.items[i]; if (c === "kg") { if (n == null) delete it.kg; else it.kg = n; } else if (n > 0) { if (c === "r0") it.reps[0] = Math.round(n); else if (c === "r1") it.reps[1] = Math.round(n); else it[c] = Math.round(n); it.reps.sort((a, b) => a - b); } }); };
ACC.rutSube = i => conRut(r => { const [x] = r.items.splice(+i, 1); r.items.splice(+i - 1, 0, x); });
ACC.rutQuita = i => conRut(r => r.items.splice(+i, 1));
ACC.rutAnade = v => { if (!v) return; const e = D().ejercicios[v]; conRut(r => r.items.push({ id: v, series: e.series || 3, reps: [...e.reps], desc: e.desc || 90 })); };
ACC.rutBorra = () => { const id = E.rut; confirmar("Eliminar rutina", "Se quita la rutina y sus días de la semana. Las sesiones ya registradas se conservan.", "Eliminar", () => { const r = copia(D().rutinas), s = copia(D().semana); delete r[id]; for (const w in s) if (s[w] === id) delete s[w]; ponConfig("rutinas", r); ponConfig("semana", s); }); };
ACC.semana = () => hoja("Repartir la semana", () => `<p class="gris">Rutina fija de cada día. Los cambios puntuales se hacen desde el calendario.</p>${[1, 2, 3, 4, 5, 6, 7].map(w => `<label class="c">${mayus(DIAS[w])}<select data-c="diaSem" data-x="${w}"><option value="">Descanso</option>${Object.entries(D().rutinas).map(([k, x]) => `<option value="${k}" ${D().semana[w] === k ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>`).join("")}`);
ACC.diaSem = (v, el) => { const s = copia(D().semana); if (v) s[el.dataset.x] = v; else delete s[el.dataset.x]; ponConfig("semana", s); };

// ---- Biblioteca -----------------------------------------------------------------
function tEjercicios() { return `<div class="fila" style="margin-bottom:12px"><input id="busca" style="flex:1 1 200px" type="search" placeholder="Buscar ejercicio" data-i="buscaEj" value="${esc(E.busca || "")}"><select style="flex:1 1 160px;width:auto" data-c="filtraEj" aria-label="Filtrar por músculo"><option value="">Todos los músculos</option>${Object.keys(MUSCULOS).map(m => `<option value="${m}" ${E.filtro === m ? "selected" : ""}>${MUSCULOS[m].nombre}</option>`).join("")}</select><button class="b" data-a="editaEj" data-x="">Nuevo ejercicio</button></div><div class="tarj"><div class="lista" id="listaEj">${listaEj()}</div></div>`; }
const sinTildes = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function listaEj() { const d = D(), q = sinTildes(E.busca || ""); const v = Object.keys(d.ejercicios).filter(id => { const e = d.ejercicios[id]; return (!E.filtro || e.prim.includes(E.filtro) || e.sec.includes(E.filtro)) && sinTildes(e.nombre).includes(q); }); return v.map(id => { const e = d.ejercicios[id]; return `<button data-a="ejercicio" data-x="${id}"><span class="cr"><b>${esc(e.nombre)}</b><br><small>${e.prim.map(m => MUSCULOS[m].nombre).join(", ")}</small></span><small>${e.tipo}</small></button>`; }).join("") || `<p class="vacio">Ningún ejercicio coincide.</p>`; }
ACC.buscaEj = v => { E.busca = v; $("#listaEj").innerHTML = listaEj(); }; ACC.filtraEj = v => { E.filtro = v; $("#listaEj").innerHTML = listaEj(); };

// ---- Historial ------------------------------------------------------------------
function tHistorial() { const v = [...R().P.ses].reverse(), n = E.nHist || 30; return v.length ? `<div class="tarj"><div class="lista">${v.slice(0, n).map(s => `<button data-a="sesion" data-x="${s.s.id}"><span class="cr"><b>${esc(s.s.nombre)}</b><br><small>${fechaLarga(s.dia)} · ${minutos(s.s.duracion)}</small></span><span style="text-align:right" class="num"><b>${n1(s.vol / 1000)} t</b><br><small>${s.series} series</small></span></button>`).join("")}</div>${v.length > n ? `<button class="b" data-a="masHist">Ver más</button>` : ""}</div>` : `<p class="vacio">Todavía no hay sesiones. Al terminar la primera aparecerá aquí.</p>`; }
ACC.masHist = () => { E.nHist = (E.nHist || 30) + 30; pintar(); };
ACC.sesion = id => hoja("Sesión", () => { const s = R().P.ses.find(x => x.s.id === id); if (!s) return ""; return `<div><h3 style="font-size:20px">${esc(s.s.nombre)}</h3><p class="gris">${fechaLarga(s.dia)}, ${esc(s.s.hora || "")}</p></div><dl class="datos dato"><div><dt>Duración</dt><dd style="font-size:20px">${minutos(s.s.duracion)}</dd></div><div><dt>Volumen</dt><dd>${n1(s.vol / 1000)} t</dd></div><div><dt>Series</dt><dd>${s.series}</dd></div><div><dt>Esfuerzo (RPE)</dt><dd>${s.s.rpe || "—"}</dd></div></dl>
  <div class="lista">${s.ej.map(x => `<div><span class="cr"><b>${esc(x.e.nombre)}</b><br><span class="gris num">${x.todas.map(k => `${n1(k.kg)} kg × ${k.reps}${k.rir != null && k.rir !== "" ? ` <small>RIR ${esc(k.rir)}</small>` : ""}`).join("<br>")}</span></span></div>`).join("")}</div>${s.s.notas ? `<p>${esc(s.s.notas)}</p>` : ""}<div class="fila"><button class="b" data-a="reabre" data-x="${id}">Editar</button><button class="b mal" data-a="borraSes" data-x="${id}">Eliminar</button></div>`; });
ACC.borraSes = id => confirmar("Eliminar sesión", "La sesión y sus series se borran para siempre.", "Eliminar", () => { borrar("sesiones", id); mensaje("Sesión eliminada"); });
ACC.reabre = id => { if (config("activa")) return mensaje("Termina antes la sesión en curso"); const s = copia(A.datos.sesiones[id]); s.id = id; s.edita = true; s.inicio = Date.now(); s.foco = 0; s.ejercicios.forEach(e => { e.reps ??= [...(D().ejercicios[e.id]?.reps || [8, 12])]; }); ponConfig("activa", s); cerrarHoja(); irA("entrenar"); };

// ---- Sesión en curso ---------------------------------------------------------------
let AV = null, tAV = 0, pendAV = false;                          // copia viva; se guarda con cada serie
const activa = () => { const c = config("activa"); if (!c) return AV = null; if (!AV || AV.id !== c.id || (AV._v !== c && !pendAV)) { AV = copia(c); AV._v = c; } return AV; };
const guardaAV = ya => { clearTimeout(tAV); pendAV = true; const f = () => { pendAV = false; if (!AV) return; const { _v, ...x } = AV; ponConfig("activa", x); AV._v = config("activa"); }; if (ya) f(); else tAV = setTimeout(f, 700); };
ACC.empezar = rid => {
  if (config("activa")) { irA("entrenar"); return; } preparaAudio();
  const d = D(), r = R(), ru = d.rutinas[rid], ah = new Date();
  const nuevo = it => itemSesion(it);
  ponConfig("activa", { id: nuevoId(), fecha: isoLocal(), hora: ah.toTimeString().slice(0, 5), inicio: Date.now(), rutina: rid || null, nombre: ru?.nombre || "Sesión libre", foco: 0, ejercicios: (ru?.items || []).filter(i => d.ejercicios[i.id]).map(nuevo), notas: "" });
  vibrar(30); irA("entrenar"); pintar();
};
function itemSesion(it) { const d = D(), e = d.ejercicios[it.id], p = propuesta(d, R().P, it.id, it), u = (R().P.porEj[it.id] || []).slice(-1)[0], kg = it.kg ?? p.kg ?? 0; return { id: it.id, reps: [...it.reps], desc: it.desc, series: Array.from({ length: +it.series || 3 }, (_, i) => ({ kg, reps: p.tipo === "subir" ? it.reps[0] : Math.min(it.reps[1], +(u?.todas[i]?.reps ?? it.reps[0])), rir: 2, hecha: false })), tecnica: "buena" }; }

function sesionViva() {
  const s = activa(), d = D(), P = R().P, hechas = s.ejercicios.reduce((a, e) => a + e.series.filter(k => k.hecha).length, 0), tot = s.ejercicios.reduce((a, e) => a + e.series.length, 0);
  return `<div class="cabeza" style="align-items:center"><div><h1>${esc(s.nombre)}</h1><p class="gris num">${s.edita ? "Editando una sesión guardada" : `<span id="crono">${hhmm((Date.now() - s.inicio) / 1000)}</span> · ${hechas} de ${tot} series`}</p></div><button class="b p" data-a="terminar">${s.edita ? "Guardar" : "Terminar"}</button></div>
  <div style="margin-bottom:18px">${barra(tot ? hechas / tot * 100 : 0)}</div><div class="pila" style="max-width:760px;margin:auto">${s.ejercicios.map((x, i) => {
    const e = d.ejercicios[x.id]; if (!e) return ""; const ab = i === s.foco, n = x.series.filter(k => k.hecha).length, ant = (P.porEj[x.id] || []).filter(q => q.ses.s.id !== s.id).slice(-1)[0], rec = records(P, x.id, Infinity, s.id), cur = x.series.findIndex(k => !k.hecha);
    if (!ab) return `<button class="ej entre" data-a="foco" data-x="${i}"><span><b>${esc(e.nombre)}</b><br><small>${x.series.length} × ${x.reps.join("–")}</small></span><span class="num ${n === x.series.length ? "" : "gris"}">${n}/${x.series.length}</span></button>`;
    return `<section class="ej act"><div class="entre"><h2 style="font-size:20px">${esc(e.nombre)}</h2><button class="b l s" data-a="ejercicio" data-x="${x.id}">Ficha</button></div>
     <p class="gris num" style="margin-top:4px">${ant ? `Anterior, ${relativo(ant.dia, hoyN())}: ${ant.todas.map(k => `${n1(k.kg)}×${k.reps}`).join(" · ")}` : "Primera vez que lo registras"}${rec ? `<br>Récord: ${n1(rec.kg.kg)} kg × ${rec.kg.reps}` : ""}</p>
     <div class="series">${x.series.map((k, j) => j === cur ? `<div class="actual"><div class="entre"><b>Serie ${j + 1} de ${x.series.length}</b><label class="fila" style="gap:8px;font-size:14px"><input type="checkbox" data-c="calent" ${k.calent ? "checked" : ""}>Calentamiento</label></div>
        <div class="dos"><div class="paso"><button data-a="paso" data-x="kg:-${e.inc}" aria-label="Menos peso">−</button><input id="ikg" data-i="campoS" data-x="kg" inputmode="decimal" value="${n1x(k.kg)}" aria-label="Peso"><button data-a="paso" data-x="kg:${e.inc}" aria-label="Más peso">+</button><span>${unidadEj(e)}</span></div>
        <div class="paso"><button data-a="paso" data-x="reps:-1" aria-label="Menos repeticiones">−</button><input id="ireps" data-i="campoS" data-x="reps" inputmode="numeric" value="${k.reps}" aria-label="Repeticiones"><button data-a="paso" data-x="reps:1" aria-label="Más repeticiones">+</button><span>repeticiones (${x.reps.join("–")})</span></div></div>
        <div><small style="display:block;margin-bottom:6px">Repeticiones en reserva (RIR)</small>${segmento([[0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4+"]], k.rir, "rir")}</div>
        <button class="b p g" data-a="hecha">Completar serie</button></div>`
      : `<button class="serie ${k.hecha ? "ok" : ""}" data-a="${k.hecha ? "deshace" : "nada"}" data-x="${j}" ${k.hecha ? `aria-label="Corregir serie ${j + 1}"` : "tabindex=-1"}><span>${k.calent ? "C" : j + 1}</span><span>${n1(k.kg)} kg</span><span>× ${k.reps}</span><small>${k.hecha ? "RIR " + k.rir : ""}</small><span class="v">${k.hecha ? ico("ok") : ""}</span></button>`).join("")}</div>
     <div class="fila"><button class="b s" data-a="masSerie">+ Serie</button>${x.series.length > 1 ? `<button class="b s" data-a="menosSerie">− Serie</button>` : ""}<button class="b s" data-a="cambiaEj">Cambiar ejercicio</button><button class="b s" data-a="quitaEj">Quitar</button></div>
     <div class="dos" style="margin-top:14px"><label class="c">Técnica<select data-c="tecnica">${[["buena", "Buena"], ["regular", "Mejorable"], ["mala", "Mala"]].map(([a, b]) => `<option value="${a}" ${x.tecnica === a ? "selected" : ""}>${b}</option>`).join("")}</select></label><label class="c">Descanso (s)<input inputmode="numeric" data-c="descEj" value="${x.desc}"></label></div></section>`; }).join("")}
  <label class="c">Añadir ejercicio<select data-c="anadeEj"><option value="">Elegir…</option>${opcionesEj()}</select></label><label class="c">Observaciones<textarea id="notasS" data-i="notasS">${esc(s.notas || "")}</textarea></label><button class="b mal" data-a="descarta">${s.edita ? "Cancelar edición" : "Descartar sesión"}</button></div>`;
}
const n1x = v => String(v ?? 0).replace(".", ",");
const ejA = () => activa().ejercicios[AV.foco], serA = () => ejA().series.find(k => !k.hecha);
ACC.nada = () => { };
ACC.foco = i => { activa().foco = +i; guardaAV(true); };
ACC.paso = v => { const [c, n] = v.split(":"), k = (activa(), serA()); k[c] = Math.max(0, Math.round(((+k[c] || 0) + +n) * 100) / 100); $("#i" + c).value = n1x(k[c]); vibrar(8); guardaAV(); };
ACC.campoS = (v, el) => { activa(); const n = num(v); if (n != null && n >= 0) { serA()[el.dataset.x] = el.dataset.x === "reps" ? Math.round(n) : n; guardaAV(); } };
ACC.rir = (v, el) => { activa(); serA().rir = +v; el.parentNode.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === el)); guardaAV(); };
ACC.calent = (v, el) => { activa(); serA().calent = el.checked; guardaAV(); };
ACC.tecnica = v => { activa(); ejA().tecnica = v; guardaAV(); }; ACC.notasS = v => { activa().notas = v; guardaAV(); };
ACC.descEj = v => { activa(); ejA().desc = Math.max(0, Math.round(num(v) || 0)); guardaAV(); };
ACC.hecha = () => {
  preparaAudio(); const s = activa(), x = ejA(), k = serA(); if (!(k.reps > 0)) return mensaje("Indica al menos una repetición");
  if (s.finDesc0) k.descReal = Math.round((Date.now() - s.finDesc0) / 1000);
  k.hecha = true; k.desc = x.desc; const j = x.series.indexOf(k), sig = x.series[j + 1]; if (sig && !sig.hecha && !k.calent) { sig.kg = k.kg; sig.rir = k.rir; }
  const rec = records(R().P, x.id, Infinity, s.id), e = D().ejercicios[x.id], pc = pesoEn(D(), hoyN());
  if (rec && !k.calent && !s.edita) { const rm = unaRM(e, k.kg, k.reps, k.rir, pc); if (k.kg > rec.kg.kg || rm > rec.rm.v * 1.002) { mensaje(k.kg > rec.kg.kg ? `Nuevo récord de peso: ${fmtKg(k.kg)}` : "Nuevo récord de fuerza estimada"); vibrar([30, 60, 30]); } else vibrar(25); } else vibrar(25);
  const completo = x.series.every(q => q.hecha); if (completo) { const n = s.ejercicios.findIndex(q => q.series.some(z => !z.hecha)); if (n >= 0) s.foco = n; }
  s.finDesc0 = Date.now(); if (!s.edita && x.desc && s.ejercicios.some(q => q.series.some(z => !z.hecha))) { s.descTotal = x.desc; s.finDesc = Date.now() + x.desc * 1000; } else s.finDesc = null;
  guardaAV(true);
};
ACC.deshace = j => { activa(); ejA().series.forEach((k, i) => { if (i === +j) k.hecha = false; }); guardaAV(true); };
ACC.masSerie = () => { activa(); const v = ejA().series; v.push({ ...v[v.length - 1], hecha: false, calent: false }); guardaAV(true); };
ACC.menosSerie = () => { activa(); ejA().series.pop(); guardaAV(true); };
ACC.quitaEj = () => { const s = activa(); s.ejercicios.splice(s.foco, 1); s.foco = Math.max(0, Math.min(s.foco, s.ejercicios.length - 1)); guardaAV(true); };
ACC.anadeEj = v => { if (!v) return; const s = activa(), e = D().ejercicios[v]; s.ejercicios.push(itemSesion({ id: v, series: e.series || 3, reps: e.reps, desc: e.desc || 90 })); s.foco = s.ejercicios.length - 1; guardaAV(true); };
ACC.cambiaEj = () => { activa(); const id = ejA().id, d = D(), m = d.ejercicios[id].prim[0], v = Object.keys(d.ejercicios).filter(k => k !== id && d.ejercicios[k].prim.includes(m)); hoja("Cambiar ejercicio", `<p class="gris">Alternativas para ${MUSCULOS[m].nombre.toLowerCase()}. Solo cambia la sesión de hoy.</p><div class="lista">${v.map(k => `<button data-a="cambiaPor" data-x="${k}"><b>${esc(d.ejercicios[k].nombre)}</b></button>`).join("") || `<p class="vacio">No hay alternativas en la biblioteca.</p>`}</div>`); };
ACC.cambiaPor = v => { const s = activa(), e = D().ejercicios[v]; s.ejercicios[s.foco] = itemSesion({ id: v, series: ejA().series.length, reps: e.reps, desc: e.desc || 90 }); cerrarHoja(); guardaAV(true); };
ACC.descarta = () => confirmar(AV?.edita ? "Cancelar edición" : "Descartar sesión", AV?.edita ? "Se mantiene la sesión tal y como estaba." : "Las series registradas hoy se pierden.", AV?.edita ? "Cancelar edición" : "Descartar", () => { clearTimeout(tAV); pendAV = false; AV = null; borrar("config", "activa"); });

// ---- Cronómetro de descanso ----------------------------------------------------------
function tic() {
  const c = $("#crono"), s = config("activa"); if (c && s) c.textContent = hhmm((Date.now() - s.inicio) / 1000);
  const z = $("#descanso"), q = AV && s ? AV.finDesc : null;
  if (!q) { if (z.innerHTML) z.innerHTML = ""; return; }
  const f = (q - Date.now()) / 1000;
  if (f <= 0) { if (f > -5) { pitido(); vibrar([120, 80, 120]); mensaje("Descanso terminado"); } AV.finDesc = null; guardaAV(true); z.innerHTML = ""; return; }
  if (!z.innerHTML) z.innerHTML = `<div class="descanso" role="timer"><i></i><b></b><small>Descanso</small><button data-a="desc" data-x="-15">−15</button><button data-a="desc" data-x="15">+15</button><button data-a="desc" data-x="0">Saltar</button></div>`;
  z.querySelector("b").textContent = hhmm(Math.ceil(f)); z.querySelector("i").style.width = limitar(f / (AV.descTotal || 90) * 100, 0, 100) + "%";
}
setInterval(tic, 250);
ACC.desc = v => { activa(); if (+v) AV.finDesc += +v * 1000; else AV.finDesc = null; guardaAV(true); tic(); };

// ---- Terminar -------------------------------------------------------------------------
ACC.terminar = () => {
  const s = activa(), n = s.ejercicios.reduce((a, e) => a + e.series.filter(k => k.hecha).length, 0); if (!n) return mensaje("Completa al menos una serie");
  hoja(s.edita ? "Guardar cambios" : "Terminar sesión", `<form data-f="terminar" class="pila"><label class="c">Esfuerzo global (RPE): <output id="orpe" style="color:#fff;font-size:20px;font-weight:600">${s.rpe || 8}</output><input type="range" name="rpe" min="1" max="10" value="${s.rpe || 8}" oninput="orpe.value=value"></label>
   <div class="cuando"><label class="c">Fecha<input type="date" name="fecha" required max="${isoLocal()}" value="${s.fecha}" style="padding:0 6px"></label><label class="c">Hora<input type="time" name="hora" value="${s.hora}" style="padding:0 6px"></label><label class="c">Minutos<input name="dur" inputmode="numeric" value="${s.edita ? s.duracion || "" : Math.max(1, Math.round((Date.now() - s.inicio) / 6e4))}"></label></div>
   <label class="c">Observaciones<textarea name="notas">${esc(s.notas || "")}</textarea></label><button class="b p g">Guardar sesión</button></form>`);
};
function cierraSesion(f) {
  const s = activa(), antes = R().P, id = s.id, ejercicios = s.ejercicios.map(e => ({ id: e.id, tecnica: e.tecnica, series: e.series.filter(k => k.hecha).map(({ kg, reps, rir, calent, desc, descReal }) => ({ kg: +kg, reps: +reps, rir, hecha: true, ...(calent ? { calent } : {}), ...(descReal && descReal < 900 ? { desc: descReal } : { desc: desc ?? null }) })) })).filter(e => e.series.length);
  const prs = []; if (!s.edita) for (const e of ejercicios) { const rec = records(antes, e.id), ej = D().ejercicios[e.id], pc = pesoEn(D(), numDia(f.fecha)); if (!rec) continue; const v = e.series.filter(k => !k.calent), kg = Math.max(0, ...v.map(k => k.kg)), rm = Math.max(0, ...v.map(k => unaRM(ej, k.kg, k.reps, k.rir, pc))); if (kg > rec.kg.kg) prs.push(`${ej.nombre}: ${fmtKg(kg)} (antes ${fmtKg(rec.kg.kg)})`); else if (rm > rec.rm.v * 1.002) prs.push(`${ej.nombre}: ${fmtKg(Math.round(rmVisible(ej, rm, numDia(f.fecha)) * 10) / 10)} de 1RM estimado`); }
  clearTimeout(tAV); pendAV = false; AV = null;
  guardar("sesiones", id, { fecha: f.fecha, hora: f.hora, rutina: s.rutina, nombre: s.nombre, duracion: num(f.dur) || null, rpe: +f.rpe, notas: f.notas, ejercicios, fin: true });
  borrar("config", "activa"); prs.forEach(t => aviso("Nueva marca personal", t));
  const r = R(), x = r.P.ses.find(q => q.s.id === id); vibrar([40, 60, 80]); E.tabT = "historial"; pintar(); if (s.edita) { cerrarHoja(); return mensaje("Sesión actualizada"); }
  hoja("Sesión completada", `<dl class="datos dato"><div><dt>Duración</dt><dd style="font-size:20px">${minutos(x.s.duracion)}</dd></div><div><dt>Volumen</dt><dd>${n1(x.vol / 1000)} t</dd></div><div><dt>Series</dt><dd>${x.series}</dd></div><div><dt>IGF</dt><dd>${n1(r.igf)}</dd></div></dl>${prs.length ? `<div><h3>Marcas personales</h3><ul class="lista">${prs.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}<div style="max-width:340px;margin:auto;width:100%">${mapaCuerpos({ resaltar: resaltaRutina({ items: ejercicios }), accion: null })}</div><button class="b p g" data-a="cerrar">Listo</button>`);
  setTimeout(revisarAvances, 400);
}
