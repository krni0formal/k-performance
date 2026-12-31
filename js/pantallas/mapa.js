// Pantalla 2 · Mapa muscular interactivo y ficha de cada músculo
V.mapa = () => {
  const r = R(), c = CAPAS[E.capa], L = Object.values(r.M).sort((a, b) => (b.p ?? -1) - (a.p ?? -1));
  return `<div class="cabeza"><h1>Mapa muscular</h1><div style="max-width:100%">${segmento(Object.entries(CAPAS).map(([k, x]) => [k, x.n]), E.capa, "capa")}</div></div>
  <div class="rej mp"><section class="fijo">${mapaCuerpos({ capa: E.capa })}<div style="margin-top:18px">${E.capa === "imf" ? escalaIMF() : `<div class="escala"><span><i style="width:90px;background:linear-gradient(90deg,#C9CDD310,#C9CDD3cc)"></i>${c.d}</span></div>`}</div></section>
  <section class="tarj"><header><h2>Clasificación</h2><small>${r.con} de ${Object.keys(MUSCULOS).length} con datos</small></header><div class="lista">${L.map(x => {
    const v = E.capa === "imf" || x.p == null ? null : E.capa === "volumen" ? n1(x.ind.series) + " series" : E.capa === "frecuencia" ? n1(x.ind.frec) + "/sem" : E.capa === "fuerza" ? estadoMusculo(x) : (() => { const q = recuperacionMusculo(D(), r.P, x.id); return q ? (q.faltan ? "faltan " + q.faltan + " h" : "recuperado") : "—"; })();
    return `<button data-a="musculo" data-x="${x.id}"><span class="cr"><span class="entre"><b>${MUSCULOS[x.id].nombre}</b><b class="num">${v ?? n1(x.p)}</b></span>${x.p == null ? `<small>Sin datos${x.indirecto >= .5 ? ` · ${n1(x.indirecto)} series indirectas` : ""}</small>` : `<span style="display:block;margin:8px 0 6px">${barra(x.p, x.rango.color, x.p - (x.d30 || 0))}</span><span class="entre"><small>${x.rango.etiqueta}${x.maestria ? " · Maestría " + x.maestria.nivel : ""}</small><small>${estadoMusculo(x)} ${x.d30 != null ? signo(x.d30) : ""}</small></span>`}</span></button>`; }).join("")}</div></section></div>`;
};
ACC.capa = v => { E.capa = v; pintar(); };
ACC.musculo = m => { vibrar(12); E.musculo = m; hoja(MUSCULOS[m].nombre, () => fichaMusculo(m)); };

function fichaMusculo(m) {
  const r = R(), d = D(), x = r.M[m], i = x.ind, ejs = rol => Object.keys(d.ejercicios).filter(id => d.ejercicios[id][rol]?.includes(m)).sort((a, b) => !!r.P.porEj[b] - !!r.P.porEj[a]);
  const rc = recuperacionMusculo(d, r.P, m), recs = recomendaciones(d, r).filter(q => q.m === m || (q.ej && d.ejercicios[q.ej].prim.includes(m))), obj = d.objetivos.find(o => o.tipo === "imf" && o.ref === m && !o.hecho);
  const filaE = id => { const u = (r.P.porEj[id] || []).slice(-1)[0], rec = records(r.P, id); return `<button data-a="ejercicio" data-x="${id}"><span class="cr"><b>${esc(d.ejercicios[id].nombre)}</b><br><small>${u ? `${u.todas.map(s => `${n1(s.kg)}×${s.reps}`).join(" · ")} · ${relativo(u.dia, r.hoy)}` : "Sin registros"}</small></span>${rec ? `<span style="text-align:right"><small>1RM est.</small><br><b class="num">${n1(rmVisible(d.ejercicios[id], rec.rm.v, r.hoy))}</b></span>` : ""}</button>`; };
  const ind = [["F", "Progresión de fuerza", i.F, i.F == null ? "" : `Nivel ${n0(i.N)} respecto a las referencias de cada ejercicio${i.T != null ? `, tendencia ${n0(i.T)}` : "; la tendencia necesita más sesiones"}`], ["V", "Volumen", i.V, i.series == null ? "" : `${n1(i.series)} series efectivas por semana; recomendado ${i.rango[0]}–${i.rango[1]}`], ["Fr", "Frecuencia", i.Fr, i.frec == null ? "" : `${n1(i.frec)} estímulos por semana; objetivo ${i.obj}`], ["C", "Constancia", i.C, `Sesiones completadas frente a ${d.perfil.diasSemana} previstas, últimas 4 semanas`]];
  return `${mapaCuerpos({ sel: m, accion: "musculo" })}
  ${x.p == null ? `<div><p style="font:600 28px var(--titulos)">Sin datos</p><p class="gris">${i.reales ? "Hace falta otra sesión con este músculo para puntuarlo." : `No hay ningún ejercicio registrado que lo trabaje como músculo principal. ${x.indirecto ? `Recibe ${n1(x.indirecto)} series indirectas por semana.` : ""}`}</p></div>` : `
  <div><div class="entre"><span class="num" style="font:600 64px/1 var(--general);letter-spacing:-.05em">${n1(x.p)}</span><span style="text-align:right">${insignia(x.rango)}<br><small>${x.rango.texto} · ${estadoMusculo(x)}</small></span></div>
    <div style="margin:14px 0 6px">${barra(x.p, x.rango.color, x.previa ?? x.p)}</div><div class="entre"><small>Hace una semana ${n1(x.previa)}</small><small>${x.rango.siguiente != null ? `${n1(x.rango.faltan)} puntos para ${x.rango.siguiente}` : ""}</small></div>
    ${x.provisional ? `<p class="gris" style="margin-top:12px">Puntuación provisional: se consolida con 3 sesiones reales (${x.nReal}/3).</p>` : ""}</div>
  ${x.maestria ? `<div class="tarj" style="background:var(--carbon)"><div class="entre"><h3>Blanco · Maestría ${x.maestria.nivel}</h3><span class="num">${x.maestria.resto}/50</span></div><div style="margin:10px 0">${barra(x.maestria.resto * 2)}</div><small>${x.maestria.records} récords y ${x.maestria.completas} semanas completas desde que llegaste a 100.</small></div>` : ""}
  <dl class="datos dato"><div><dt>Última semana</dt><dd>${signo(x.d7)}</dd></div><div><dt>Último mes</dt><dd>${signo(x.d30)}</dd></div><div><dt>Volumen semanal</dt><dd>${n1((i.tone || 0) / 1000)} t</dd></div><div><dt>Objetivo</dt><dd>${obj ? obj.meta : x.rango.siguiente ?? "—"}</dd></div></dl>
  <div><h3 style="margin-bottom:10px">Evolución</h3>${grafica({ series: [{ n: MUSCULOS[m].nombre, pts: x.h, c: x.rango.color }], alto: 170 })}</div>
  <div><h3>Por qué tienes ${n1(x.p)} puntos</h3><p class="gris" style="margin:4px 0 6px">El valor calculado hoy es ${n1(i.imf)}. Tu puntuación se acerca a él poco a poco para que una sesión suelta no la mueva.</p><div class="lista">${i.F == null ? "" : ind.map(([k, t, v, tx]) => `<div><span class="cr"><span class="entre"><b>${t} <small>${PESOS_IMF[k] * 100} %</small></b><b class="num">${n0(v)}</b></span><span style="display:block;margin:8px 0 6px">${barra(v, "#C9CDD3")}</span><small>${tx}</small></span></div>`).join("")}</div></div>`}
  <dl class="datos dato"><div><dt>Último entreno</dt><dd style="font-size:18px">${rc ? mayus(relativo(rc.ultimo.dia, r.hoy)) : "—"}</dd></div><div><dt>Recuperación</dt><dd style="font-size:18px">${rc ? (rc.faltan ? `Faltan ${rc.faltan} h` : "Completa") : "—"}</dd></div></dl>
  ${recs.length ? `<div><h3>Para mejorar</h3>${listaRecs(recs)}</div>` : ""}
  <div><h3>Ejercicios principales</h3><div class="lista">${ejs("prim").map(filaE).join("")}</div></div>
  ${ejs("sec").length ? `<div><h3>También lo trabajan</h3><div class="lista">${ejs("sec").map(filaE).join("")}</div></div>` : ""}`;
}
/** En ejercicios con lastre se enseña el 1RM como kilos añadidos, que es lo que se apunta. */
const rmVisible = (e, rm, dia) => e.modo === "lastre" ? Math.max(0, rm - pesoEn(D(), dia) * (e.coef ?? 1)) : rm;
const unidadEj = e => e.modo === "mano" ? "kg por mano" : e.modo === "lastre" ? "kg de lastre" : "kg";

// ---- Ficha de ejercicio ---------------------------------------------------------
ACC.ejercicio = id => hoja(D().ejercicios[id].nombre, () => fichaEjercicio(id));
function fichaEjercicio(id) {
  const d = D(), r = R(), e = d.ejercicios[id], h = r.P.porEj[id] || [], rec = records(r.P, id), pr = propuesta(d, r.P, id);
  const res = {}; e.prim.forEach(m => { res[m] = .85; }); e.sec.forEach(m => { res[m] = .3; });
  return `${rec ? `<dl class="datos dato"><div><dt>Mejor peso</dt><dd>${n1(rec.kg.kg)}<small> × ${rec.kg.reps}</small></dd></div><div><dt>1RM estimado</dt><dd>${n1(rmVisible(e, rec.rm.v, rec.rm.dia))}</dd></div><div><dt>1RM real</dt><dd>${rec.real ? n1(rec.real.kg) : "—"}</dd></div><div><dt>Sesiones</dt><dd>${h.length}</dd></div></dl>
    <div>${grafica({ series: [{ n: "1RM estimado", pts: h.map(x => [x.dia, rmVisible(e, x.rm, x.dia)]) }, { n: "Peso máximo", pts: h.map(x => [x.dia, x.kg]), c: "#A1A1AA", dash: true }], fmt: v => n1(v) + " kg" })}</div>
    <div><h3>Próxima sesión</h3><p class="gris">${esc(pr.texto)}</p></div>` : ""}
  <div style="max-width:300px;margin:auto;width:100%">${mapaCuerpos({ resaltar: res, accion: null })}</div>
  <div class="fila">${[e.tipo, e.dif, e.equipo].filter(Boolean).map(t => `<span class="chip">${esc(t)}</span>`).join("")}</div>
  <div class="pila" style="gap:12px"><p><b>Principales:</b> ${e.prim.map(m => MUSCULOS[m].nombre).join(", ")}</p>${e.sec.length ? `<p><b>Secundarios:</b> ${e.sec.map(m => MUSCULOS[m].nombre).join(", ")}</p>` : ""}${e.estab ? `<p><b>Estabilizadores:</b> ${esc(e.estab)}</p>` : ""}${e.tecnica ? `<p><b>Técnica:</b> ${esc(e.tecnica)}</p>` : ""}${e.variantes ? `<p><b>Variantes:</b> ${esc(e.variantes)}</p>` : ""}</div>
  <div class="fila"><a class="b s" target="_blank" rel="noopener" href="${/^https:\/\//.test(e.video || "") ? esc(e.video) : "https://www.youtube.com/results?search_query=" + encodeURIComponent(e.nombre + " técnica")}">Ver vídeo</a><button class="b s" data-a="editaEj" data-x="${id}">Editar ficha</button></div>
  ${h.length ? `<div><h3>Historial</h3><div class="lista">${h.slice(-12).reverse().map(x => `<button data-a="sesion" data-x="${x.ses.s.id}"><span class="cr num">${x.todas.map(s => `${n1(s.kg)}×${s.reps}`).join(" · ")}<br><small>${fechaLarga(x.dia)}</small></span><small class="num">${n1(rmVisible(e, x.rm, x.dia))}</small></button>`).join("")}</div></div>` : ""}`;
}
ACC.editaEj = id => {
  const e = D().ejercicios[id] || { prim: [], sec: [], reps: [8, 12], modo: "kg", tipo: "Aislado", dif: "Básico", inc: 2.5, series: 3, desc: 90, ref: 1 }, op = (v, s) => v.map(([a, b]) => `<option value="${a}" ${a === s ? "selected" : ""}>${b}</option>`).join("");
  hoja(id ? "Editar ficha" : "Nuevo ejercicio", `<form data-f="ejercicio" class="pila"><input type="hidden" name="id" value="${id || ""}"><label class="c">Nombre<input name="nombre" required value="${esc(e.nombre || "")}"></label>
   <div class="dos"><label class="c">Tipo<select name="tipo">${op([["Compuesto", "Compuesto"], ["Aislado", "Aislado"]], e.tipo)}</select></label><label class="c">Dificultad<select name="dif">${op([["Básico", "Básico"], ["Intermedio", "Intermedio"], ["Avanzado", "Avanzado"]], e.dif)}</select></label></div>
   <label class="c">Equipamiento<input name="equipo" value="${esc(e.equipo || "")}"></label>
   <fieldset style="border:0;padding:0;margin:0"><legend class="gris" style="font-size:14px;margin-bottom:8px">Músculos implicados</legend><div class="dos">${Object.keys(MUSCULOS).map(m => `<label class="c">${MUSCULOS[m].nombre}<select name="m_${m}">${op([["", "No"], ["p", "Principal"], ["s", "Secundario"]], e.prim.includes(m) ? "p" : e.sec.includes(m) ? "s" : "")}</select></label>`).join("")}</div></fieldset>
   <div class="dos"><label class="c">Cómo se apunta el peso<select name="modo">${op([["kg", "Carga total"], ["mano", "Por mancuerna o lado"], ["lastre", "Lastre añadido"]], e.modo)}</select></label><label class="c">Salto de carga (kg)<input name="inc" inputmode="decimal" value="${e.inc}"></label></div>
   <label class="c">Referencia de nivel avanzado: 1RM ÷ peso corporal<input name="ref" inputmode="decimal" value="${e.ref}"><small>Marca los 80 puntos de fuerza de este ejercicio para un hombre de 77 kg. Es orientativa: ajústala si crees que se queda corta o larga.</small></label>
   <label class="c">Técnica<textarea name="tecnica">${esc(e.tecnica || "")}</textarea></label><label class="c">Variantes<input name="variantes" value="${esc(e.variantes || "")}"></label><label class="c">Enlace a un vídeo<input name="video" type="url" placeholder="https://" value="${esc(e.video || "")}"></label><p id="errEj" class="gris"></p><button class="b p g">Guardar</button></form>`);
};
