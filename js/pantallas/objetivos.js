// Pantalla 6 · Calendario, hábitos y objetivos
V.objetivos = () => `<div class="cabeza"><h1>Objetivos y hábitos</h1></div>${pestanas([["calendario", "Calendario"], ["habitos", "Hábitos"], ["objetivos", "Objetivos"]], E.tabO, "tabO")}${{ calendario: oCalendario, habitos: oHabitos, objetivos: oObjetivos }[E.tabO]()}`;
ACC.tabO = v => { E.tabO = v; pintar(); };

/** Situación de un día: hecho, plan, falla (previsto y no hecho), descanso o cancelada */
function estadoDia(d) { const f = isoDia(d), s = D().sesiones.filter(x => x.fecha === f), p = planDe(f), h = hoyN(); if (s.length) return { t: "hecho", s, p }; if (p.estado) return { t: p.estado, p, s }; if (d < R().P.inicio) return { t: "nada", p, s }; return { t: d < h ? "falla" : "plan", p, s }; }
function oCalendario() {
  const h = hoyN(), ref = E.calRef ?? h, d = D(); let ini, n, tit;
  if (E.calMes) { const f = isoDia(ref).slice(0, 7), a = numDia(f + "-01"), z = numDia(isoDia(a + 32).slice(0, 7) + "-01"); ini = lunesDe(a); n = Math.ceil((z - ini) / 7) * 7; tit = mayus(new Date(a * 864e5).toLocaleDateString("es-ES", { month: "long", year: "numeric", timeZone: "UTC" })); } else { ini = lunesDe(ref); n = 7; tit = `${fechaCorta(ini)} – ${fechaCorta(ini + 6)}`; }
  const ds = Array.from({ length: n }, (_, i) => ini + i), mes = isoDia(ref).slice(0, 7), sem = [0, 1, 2, 3, 4, 5, 6].map(i => ini + i);
  const L = E.calMes ? [] : sem;
  return `<div class="cabeza" style="align-items:center"><div class="fila" style="gap:0"><button class="icono" data-a="calMueve" data-x="-1" aria-label="Anterior">${ico("izq")}</button><h2 style="min-width:150px;text-align:center">${tit}</h2><button class="icono" data-a="calMueve" data-x="1" aria-label="Siguiente">${ico("der")}</button></div>${segmento([["0", "Semana"], ["1", "Mes"]], E.calMes ? "1" : "0", "calMes")}</div>
  <div class="cal">${DL.slice(1).map(x => `<span>${x}</span>`).join("")}${ds.map(x => { const e = estadoDia(x), f = isoDia(x); return `<button class="dia${x === h ? " hoy" : ""}${E.calMes && f.slice(0, 7) !== mes ? " fuera" : ""}" data-a="dia" data-x="${f}" aria-label="${fechaLarga(x)}: ${{ hecho: "completado", plan: "previsto", falla: "no realizado", descanso: "descanso", cancelada: "cancelado", nada: "" }[e.t]}"><span>${+f.slice(8)}</span><i class="${{ hecho: "hecho", plan: "plan", falla: "falla", cancelada: "falla" }[e.t] || ""}"></i></button>`; }).join("")}</div>
  <div class="escala" style="margin:14px 0 20px"><span><i style="background:#fff"></i>Completado</span><span><i style="box-shadow:inset 0 0 0 1px #aaa"></i>Previsto</span><span><i style="background:repeating-linear-gradient(90deg,#777 0 4px,transparent 4px 7px)"></i>No realizado o cancelado</span></div>
  ${L.length ? `<div class="tarj"><div class="lista">${L.map(x => { const e = estadoDia(x), nom = e.s.length ? e.s.map(s => s.nombre).join(" + ") : e.p.rutina ? d.rutinas[e.p.rutina]?.nombre || "Rutina eliminada" : "Descanso", mus = e.s.length ? [...new Set(R().P.ses.filter(s => s.dia === x).flatMap(s => s.ej.flatMap(k => k.e.prim)))].map(m => MUSCULOS[m].nombre).join(", ") : ""; return `<button data-a="dia" data-x="${isoDia(x)}"><span style="width:84px" class="gris">${mayus(DIAS[diaSemana(x)])}</span><span class="cr"><b ${e.t === "descanso" ? 'class="gris" style="font-weight:400"' : ""}>${esc(nom)}</b>${mus ? `<br><small>${mus}</small>` : ""}</span><small>${e.s.length ? minutos(e.s.reduce((a, s) => a + (+s.duracion || 0), 0)) : { plan: x === h ? "Hoy" : "Pendiente", falla: "No realizado", cancelada: "Cancelada" }[e.t] || ""}</small></button>`; }).join("")}</div></div>` : ""}<div class="fila" style="margin-top:14px"><button class="b" data-a="semana">Repartir la semana</button></div>`;
}
ACC.calMes = v => { E.calMes = v === "1"; pintar(); };
ACC.calMueve = v => { const r = E.calRef ?? hoyN(); if (E.calMes) { const [a, m] = isoDia(r).split("-").map(Number), x = new Date(Date.UTC(a, m - 1 + +v, 1)); E.calRef = Math.round(x / 864e5); } else E.calRef = r + 7 * v; pintar(); };
ACC.dia = f => hoja(mayus(new Date(numDia(f) * 864e5).toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })), () => { const e = estadoDia(numDia(f)), p = D().plan[f], rc = D().recuperacion.find(x => x.fecha === f), val = p ? (p.estado === "rutina" ? p.rutina : p.estado) : "";
  return `${e.s.length ? `<div class="lista">${e.s.map(s => `<button data-a="sesion" data-x="${s.id}"><span class="cr"><b>${esc(s.nombre)}</b><br><small>${esc(s.hora || "")} · ${minutos(s.duracion)}</small></span>${ico("der").replace("<svg", '<svg width="20" fill="none" stroke="#aaa"')}</button>`).join("")}</div>` : ""}<label class="c">Plan para este día<select data-c="planDia" data-x="${f}"><option value="">Según la semana (${esc(D().rutinas[D().semana[diaSemana(numDia(f))]]?.nombre || "descanso")})</option><option value="descanso" ${val === "descanso" ? "selected" : ""}>Descanso</option><option value="cancelada" ${val === "cancelada" ? "selected" : ""}>Sesión cancelada</option>${Object.entries(D().rutinas).map(([k, x]) => `<option value="${k}" ${val === k ? "selected" : ""}>${esc(x.nombre)}</option>`).join("")}</select></label>
  ${numDia(f) <= hoyN() ? `<div class="entre"><span class="gris">${rc ? `Sueño ${n1(rc.sueno)} h · fatiga ${rc.fatiga}/5 · energía ${rc.energia}/5` : "Sin datos de recuperación"}</span><button class="b s" data-a="recup" data-x="${f}">${rc ? "Editar" : "Registrar"}</button></div>` : ""}`; });
ACC.planDia = (v, el) => { const f = el.dataset.x; if (!v) borrar("plan", f); else guardar("plan", f, ["descanso", "cancelada"].includes(v) ? { estado: v } : { estado: "rutina", rutina: v }); pintaHoja(); };

// ---- Hábitos -------------------------------------------------------------------
/** Valor registrado de un hábito un día (los automáticos leen el resto de la app) */
function valorHabito(h, f) {
  const d = D();
  if (h.fuente === "sesiones") return d.sesiones.some(s => s.fecha === f) ? 1 : 0;
  if (h.fuente === "agua") return d.comidas[f]?.agua ?? null;
  if (h.fuente === "sueno") return d.recuperacion.find(x => x.fecha === f)?.sueno ?? null;
  if (h.fuente === "proteinas") return d.comidas[f]?.items?.length ? totalDia(f).p : null;
  if (h.fuente === "descanso") return planDe(f).estado === "descanso" ? (d.sesiones.some(s => s.fecha === f) ? 0 : 1) : null;
  return d.registros[f]?.v?.[h.id] ?? null;
}
const metaHabito = h => h.fuente === "proteinas" ? D().nutricion.p * .95 : h.fuente === "agua" && !h.metaPropia ? D().nutricion.agua : +h.meta || 1;
const cumpleDia = (h, f) => { const v = valorHabito(h, f); return v == null ? null : h.periodo === "semana" ? v > 0 : v >= metaHabito(h); };
function resumenHabito(h) {
  const t = hoyN(), ini = Math.max(R().P.inicio, t - 29), dias = []; for (let d = t - 29; d <= t; d++) dias.push([d, d < R().P.inicio ? null : cumpleDia(h, isoDia(d))]);
  let pct = null, racha = 0;
  if (h.periodo === "semana") {
    const s = []; for (let l = lunesDe(t); l >= t - 180 && l + 6 >= R().P.inicio; l -= 7) { let n = 0; for (let d = l; d < l + 7; d++) if (cumpleDia(h, isoDia(d))) n++; s.push(n); }
    pct = media(s.slice(0, 5).map(n => Math.min(1, n / h.meta) * 100)); let i = s[0] >= h.meta ? 0 : 1; while (s[i] >= h.meta) { racha++; i++; }
    return { dias, pct, racha, ud: "semanas", hoy: s[0] || 0 };
  }
  // los días sin registro cuentan como no cumplidos salvo hoy y los que no aplican
  const cu = dias.filter(x => x[0] >= ini && !(h.fuente === "descanso" && x[1] == null) && !(x[0] === t && !x[1])); pct = cu.length ? cu.filter(x => x[1]).length / cu.length * 100 : null;
  for (let d = t; d >= R().P.inicio && d > t - 400; d--) { const c = cumpleDia(h, isoDia(d)); if (c) racha++; else if (d === t || (h.fuente === "descanso" && c == null)) continue; else break; }
  return { dias, pct, racha, ud: "días" };
}
function oHabitos() {
  const v = D().habitos, f = isoLocal(), T = v.map(h => [h, resumenHabito(h)]), g = media(T.map(x => x[1].pct).filter(x => x != null));
  const mens = serieSemanal((a, b) => { const c = v.flatMap(h => { const o = []; for (let d = Math.max(a, R().P.inicio); d <= Math.min(b, hoyN()); d++) { const q = cumpleDia(h, isoDia(d)); if (h.periodo !== "semana" && q != null) o.push(q ? 100 : 0); } return o; }); return c.length ? media(c) : 0; }, 16);
  return `<div class="rej mp"><section class="tarj"><header><h2>Hábitos</h2><button class="b l s" data-a="habito">Nuevo hábito</button></header>${T.map(([h, r]) => { const x = valorHabito(h, f), sem = h.periodo === "semana"; return `<div class="hab"><div class="entre"><button data-a="habito" data-x="${esc(h.id)}"><b>${esc(h.nombre)}</b><br><small>${sem ? `${r.hoy} de ${h.meta} esta semana` : h.fuente === "descanso" ? "Se comprueba con tu calendario" : `Hoy ${x == null ? "sin registrar" : n1(x) + " " + esc(h.unidad)}, meta ${n1(metaHabito(h))} ${esc(h.unidad)}`}</small></button>${h.fuente === "manual" ? (sem || +h.meta === 1 ? `<button class="b s ${x ? "p" : ""}" data-a="marcaHab" data-x="${esc(h.id)}">${x ? "Hecho" : "Marcar"}</button>` : `<button class="b s" data-a="valorHab" data-x="${esc(h.id)}">Registrar</button>`) : h.fuente === "sueno" ? `<button class="b s" data-a="recup">Registrar</button>` : ["agua", "proteinas"].includes(h.fuente) ? `<a class="b s" href="#nutricion">Abrir</a>` : ""}</div>
   <div class="puntos" aria-hidden="true">${r.dias.map(([, c]) => `<i class="${c ? "si" : c == null ? "na" : ""}"></i>`).join("")}</div><div class="entre"><small>${r.pct == null ? "Sin datos" : n0(r.pct) + " % de cumplimiento"}</small><small>Racha: ${r.racha} ${r.racha === 1 ? r.ud.replace("semanas", "semana").replace("días", "día") : r.ud}</small></div></div>`; }).join("") || `<p class="vacio">Añade tu primer hábito.</p>`}</section>
  <div class="pila" style="align-content:start">${bloque("Constancia global", `<p class="num" style="font:600 60px/1 var(--general);letter-spacing:-.05em">${g == null ? "—" : n0(g) + " %"}</p><p class="gris" style="margin-top:8px">Media de tus hábitos en los últimos 30 días.</p>`)}${bloque("Evolución semanal", grafica({ tipo: "barras", series: [{ n: "Cumplimiento", pts: mens }], fmt: v => n0(v) + " %", lectura: semanaTxt }))}</div></div>`;
}
ACC.marcaHab = id => { const f = isoLocal(), r = copia(D().registros[f] || { fecha: f, v: {} }); r.v[id] = r.v[id] ? 0 : 1; guardar("registros", f, r); vibrar(25); };
ACC.valorHab = id => { const h = D().habitos.find(x => x.id === id); hoja(h.nombre, `<form data-f="valorHab" class="pila"><input type="hidden" name="id" value="${esc(id)}"><label class="c">Fecha<input type="date" name="fecha" value="${isoLocal()}" max="${isoLocal()}"></label><label class="c">${mayus(esc(h.unidad)) || "Cantidad"}<input name="v" inputmode="decimal" required value="${n1v(valorHabito(h, isoLocal()))}"></label><button class="b p g">Guardar</button></form>`); };
ACC.habito = id => { const h = D().habitos.find(x => x.id === id) || { nombre: "", periodo: "dia", meta: 1, unidad: "", fuente: "manual" }, au = h.fuente !== "manual"; hoja(id ? "Editar hábito" : "Nuevo hábito", `<form data-f="habito" class="pila"><input type="hidden" name="id" value="${esc(id || "")}"><label class="c">Nombre<input name="nombre" required value="${esc(h.nombre)}"></label>${au ? `<p class="gris">Se rellena solo con lo que registras en la app.</p>` : ""}<div class="tres"><label class="c">Frecuencia<select name="periodo" ${au ? "disabled" : ""}><option value="dia">Cada día</option><option value="semana" ${h.periodo === "semana" ? "selected" : ""}>Veces por semana</option></select></label><label class="c">Meta<input name="meta" inputmode="decimal" required value="${n1v(h.fuente === "proteinas" ? D().nutricion.p : h.meta)}" ${h.fuente === "proteinas" ? "disabled" : ""}></label><label class="c">Unidad<input name="unidad" value="${esc(h.unidad)}" ${au ? "disabled" : ""}></label></div><button class="b p g">Guardar</button>${id ? `<button type="button" class="b mal" data-a="borraHab" data-x="${esc(id)}">Eliminar</button>` : ""}</form>`); };
ACC.borraHab = id => confirmar("Eliminar hábito", "Desaparece de la lista. Los registros de tus sesiones y comidas no cambian.", "Eliminar", () => borrar("habitos", id));

// ---- Objetivos -------------------------------------------------------------------
const TIPOS_OBJ = { peso: ["Peso corporal", "kg"], ejercicio: ["Peso en un ejercicio", "kg"], imf: ["IMF de un músculo", "pts"], igf: ["IGF global", "pts"], medida: ["Medida corporal", "cm"], manual: ["Otro (lo actualizo yo)", ""] };
function valorObjetivo(o) {
  const d = D(), r = R(); if (o.tipo === "peso") return pesoEn(d, r.hoy); if (o.tipo === "ejercicio") return records(r.P, o.ref)?.kg.kg ?? null; if (o.tipo === "imf") return r.M[o.ref]?.p ?? null; if (o.tipo === "igf") return r.igf;
  if (o.tipo === "medida") { const m = d.medidas.filter(x => x[o.ref]).slice(-1)[0]; return m ? +m[o.ref] : null; } return +o.valor || 0;
}
function progresoObjetivo(o) { const v = valorObjetivo(o), a = +o.desde || 0, b = +o.meta; return { v, pct: v == null ? 0 : b === a ? (v >= b ? 100 : 0) : limitar((v - a) / (b - a) * 100, 0, 100) }; }
function oObjetivos() {
  const v = D().objetivos, ac = v.filter(o => !o.hecho), he = v.filter(o => o.hecho).sort((a, b) => b.hecho.localeCompare(a.hecho)), h = hoyN();
  return `<div class="rej mp"><section class="tarj"><header><h2>Activos</h2><button class="b l s" data-a="objetivo">Nuevo objetivo</button></header>${ac.length ? `<div class="lista">${ac.map(o => { const p = progresoObjetivo(o), u = o.unidad || TIPOS_OBJ[o.tipo][1]; return `<button data-a="objetivo" data-x="${o.id}" style="padding:16px 0"><span class="cr"><span class="entre"><b>${esc(o.titulo)}</b><b class="num">${n0(p.pct)} %</b></span><span style="display:block;margin:10px 0 8px">${barra(p.pct)}</span><span class="entre"><small class="num">${p.v == null ? "Sin datos" : `${n1(p.v)} de ${n1(o.meta)} ${esc(u)}`}</small><small>${o.fecha ? (numDia(o.fecha) >= h ? `quedan ${numDia(o.fecha) - h} días` : "fecha superada") : ""}</small></span></span></button>`; }).join("")}</div>` : `<p class="vacio">Define una meta concreta: un peso, una marca o un rango.</p>`}</section>
  ${bloque("Alcanzados", he.length ? `<div class="lista">${he.map(o => `<button data-a="objetivo" data-x="${o.id}"><span class="cr">${esc(o.titulo)}</span><small>${fechaCorta(numDia(o.hecho))}</small></button>`).join("")}</div>` : `<p class="vacio">Aquí se guardan los objetivos conseguidos.</p>`)}</div>`;
}
ACC.objetivo = (id, _el, tipo) => {
  const o = D().objetivos.find(x => x.id === id) || { tipo: "ejercicio" }, t = tipo || o.tipo; E.idO = id;
  const refs = t === "ejercicio" ? opcionesEj() : t === "imf" ? Object.keys(MUSCULOS).map(m => `<option value="${m}">${MUSCULOS[m].nombre}</option>`).join("") : t === "medida" ? MEDIDAS.map(([m, n]) => `<option value="${m}">${n}</option>`).join("") : "";
  hoja(id ? "Editar objetivo" : "Nuevo objetivo", `<form data-f="objetivo" class="pila"><input type="hidden" name="id" value="${id || ""}"><label class="c">Tipo<select name="tipo" data-c="tipoO">${Object.entries(TIPOS_OBJ).map(([k, [n]]) => `<option value="${k}" ${k === t ? "selected" : ""}>${n}</option>`).join("")}</select></label>${refs ? `<label class="c">Cuál<select name="ref">${refs}</select></label>` : ""}<label class="c">Título<input name="titulo" placeholder="Se rellena solo si lo dejas vacío" value="${esc(o.titulo || "")}"></label><div class="dos"><label class="c">Meta<input name="meta" inputmode="decimal" required value="${n1v(o.meta)}"></label><label class="c">Fecha límite<input type="date" name="fecha" value="${esc(o.fecha || "")}"></label></div>${t === "manual" ? `<div class="dos"><label class="c">Valor actual<input name="valor" inputmode="decimal" value="${n1v(o.valor ?? 0)}"></label><label class="c">Unidad<input name="unidad" value="${esc(o.unidad || "")}"></label></div>` : ""}<button class="b p g">Guardar</button>${id ? `<button type="button" class="b mal" data-a="borraObj" data-x="${id}">Eliminar</button>` : ""}</form>`);
  if (o.ref && refs && t === o.tipo) $("#hoja [name=ref]").value = o.ref;
};
ACC.tipoO = v => ACC.objetivo(E.idO, null, v);
ACC.borraObj = id => { borrar("objetivos", id); cerrarHoja(); };
