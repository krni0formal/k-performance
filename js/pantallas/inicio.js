// Pantalla 1 · Inicio (dashboard)
const V = { };                                   // vistas: V.ruta() devuelve HTML
const ACC = { };                                 // acciones: ACC.nombre(dato, elemento)
const E = { capa: "imf", tabE: "resumen", per: 90, comp: 30, ejE: null, musE: null, tabT: "hoy", tabO: "calendario", dieta: null, calMes: false, calRef: null, todas: false, fotos: [] };   // estado visual

V.inicio = () => {
  const r = R(), d = D(), h = hoyN(), M = Object.values(r.M).filter(x => x.p != null), sem = lunesDe(h);
  const sSem = r.P.ses.filter(s => s.dia >= sem), sAnt = r.P.ses.filter(s => s.dia >= sem - 7 && s.dia < sem), suma = (v, f) => v.reduce((a, s) => a + (f(s) || 0), 0);
  const px = proximo(), prog = M.filter(x => x.d30 > .1).sort((a, b) => b.d30 - a.d30).slice(0, 3), at = [...M].sort((a, b) => a.p - b.p).slice(0, 3), sin = Object.values(r.M).filter(x => x.p == null).length;
  const recs = recomendaciones(d, r), hoyRec = d.recuperacion.some(x => x.fecha === isoLocal()), act = config("activa"), ob = d.objetivos.filter(o => !o.hecho);
  const filaM = x => `<button data-a="musculo" data-x="${x.id}"><span class="cr"><b>${MUSCULOS[x.id].nombre}</b><br>${insignia(x.rango)}</span><span style="text-align:right"><b class="num">${n1(x.p)}</b><br>${delta(x.d30)}</span></button>`;
  return `<section class="heroe"><div>
    <h1 style="font-size:18px;color:var(--plata);font-weight:500;letter-spacing:0">Índice Global de Forma</h1>
    ${r.igf == null ? `<p class="cifra" style="margin:14px 0 12px">—</p><p class="gris">Aún no hay marcas ni sesiones. Registra la primera y aparecerá tu puntuación.</p>` : `
    <p class="cifra num" id="cifra" data-v="${r.igf}" style="margin:14px 0 14px">${n1(r.igf)}<small> /100</small></p>
    <div class="fila" style="margin-bottom:12px">${insignia(r.rango)}${subrangos(r.rango)}</div>
    ${barra(r.igf, r.rango.color, r.igf - (r.d30 || 0))}
    <dl class="datos dato" style="margin-top:20px"><div><dt>Última semana</dt><dd>${signo(r.d7)}</dd></div><div><dt>Último mes</dt><dd>${signo(r.d30)}</dd></div>${r.rango.siguiente != null ? `<div><dt>Siguiente nivel</dt><dd>${n1(r.rango.faltan)} pts</dd></div>` : ""}</dl>`}
    </div><div>${mapaCuerpos()}</div></section>
  <div class="rej r2">
    <section class="tarj"><header><h2>${act ? "Sesión en curso" : "Próximo entrenamiento"}</h2>${px && !act ? `<small>${mayus(px.d - h < 2 ? relativo(px.d, h) : DIAS[diaSemana(px.d)])}</small>` : ""}</header>
      ${act ? `<p style="margin-bottom:16px">${esc(act.nombre)}</p><a class="b p g" href="#entrenar">Continuar</a>` : px ? `<p style="font:600 24px/1.2 var(--titulos)">${esc(d.rutinas[px.rutina].nombre)}</p><p class="gris" style="margin:6px 0 18px">${d.rutinas[px.rutina].items.length} ejercicios · ${d.rutinas[px.rutina].items.reduce((a, i) => a + (+i.series || 0), 0)} series</p><button class="b p g" data-a="empezar" data-x="${px.rutina}">${px.d === h ? "Empezar sesión" : "Adelantarlo a hoy"}</button>` : `<p class="gris">No hay sesiones previstas.</p><a class="b" href="#objetivos">Abrir calendario</a>`}</section>
    <section class="tarj"><header><h2>Esta semana</h2><small>frente a la anterior</small></header><dl class="datos dato">
      <div><dt>Sesiones</dt><dd>${new Set(sSem.map(s => s.dia)).size}/${d.perfil.diasSemana}</dd></div>
      <div><dt>Series</dt><dd>${suma(sSem, s => s.series)} <small>${sAnt.length ? signo(suma(sSem, s => s.series) - suma(sAnt, s => s.series), 0) : ""}</small></dd></div>
      <div><dt>Volumen</dt><dd>${n1(suma(sSem, s => s.vol) / 1000)} t <small>${sAnt.length ? signo((suma(sSem, s => s.vol) - suma(sAnt, s => s.vol)) / 1000) : ""}</small></dd></div>
      <div><dt>Tiempo</dt><dd style="font-size:20px">${minutos(suma(sSem, s => +s.s.duracion))}</dd></div></dl></section>
    ${hoyRec ? "" : `<section class="tarj ancho"><div class="entre"><div><h2>¿Cómo has dormido?</h2><p class="gris">Sueño, fatiga y energía de hoy ajustan las recomendaciones.</p></div><button class="b" data-a="recup">Registrar</button></div></section>`}
    <section class="tarj ancho recs"><header><h2>Recomendaciones</h2>${recs.length > 3 ? `<button class="b l s" data-a="verTodas">${E.todas ? "Ver menos" : `Ver las ${recs.length}`}</button>` : ""}</header>${listaRecs(E.todas ? recs : recs.slice(0, 3))}</section>
    <section class="tarj"><header><h2>Mayor progresión</h2><small>30 días</small></header>${prog.length ? `<div class="lista">${prog.map(filaM).join("")}</div>` : `<p class="vacio">Aparecerá cuando lleves unas semanas registrando.</p>`}</section>
    <section class="tarj"><header><h2>Necesitan atención</h2>${sin ? `<small>${sin} sin datos</small>` : ""}</header>${at.length ? `<div class="lista">${at.map(filaM).join("")}</div>` : `<p class="vacio">Sin puntuaciones todavía.</p>`}</section>
    <section class="tarj"><header><h2>Objetivos</h2><a href="#objetivos">Ver todos</a></header>${ob.length ? `<div class="pila">${ob.slice(0, 3).map(o => { const q = progresoObjetivo(o); return `<div><div class="entre"><span>${esc(o.titulo)}</span><b class="num">${n0(q.pct)} %</b></div><div style="margin-top:8px">${barra(q.pct)}</div></div>`; }).join("")}</div>` : `<p class="vacio">Sin objetivos activos.</p>`}</section>
    <section class="tarj"><header><h2>Pasos pequeños</h2></header>${(() => { const m = micro(d, r); return m.length ? `<ul class="lista">${m.map(x => `<li>${esc(x.t)}</li>`).join("")}</ul>` : `<p class="vacio">Completa tu primera sesión para ver metas cercanas.</p>`; })()}</section>
    <section class="tarj ancho"><header><h2>Evolución del IGF</h2></header>${segmento(PERIODOS, E.per, "per")}<div style="height:14px"></div>${grafica({ series: [{ n: "IGF", pts: recorta(r.igfH, E.per) }], desc: "Evolución del Índice Global de Forma", vacio: "La curva empieza con tu evaluación inicial." })}</section>
  </div>`;
};
const listaRecs = v => v.length ? `<div class="pila">${v.map(x => `<div style="border-top:1px solid #262626;padding-top:14px"><small>${x.tipo}</small><h3>${esc(x.titulo)}</h3><p class="gris" style="margin:4px 0 10px;max-width:68ch">${esc(x.texto)}</p><div class="fila">${x.ac ? `<button class="b s" data-a="aplicaRec" data-x="${esc(x.k)}">${esc(x.boton)}</button>` : ""}<button class="b l s" data-a="quitaRec" data-x="${esc(x.k)}">Descartar</button></div></div>`).join("")}</div>` : `<p class="vacio">Nada que corregir ahora mismo. Mantén la progresión.</p>`;

ACC.verTodas = () => { E.todas = !E.todas; pintar(); };
ACC.per = v => { E.per = +v; pintar(); _hoja && pintaHoja(); };
ACC.quitaRec = k => { const a = copia(D().ajustes); a.descartadas = [...(a.descartadas || []), k].slice(-200); ponConfig("ajustes", a); };
ACC.aplicaRec = k => {
  const x = recomendaciones(D(), R()).find(q => q.k === k); if (!x?.ac) return;
  const ru = copia(D().rutinas), { r, id, campo, v } = x.ac;
  if (campo === "nuevo") ru[r].items.push({ id, series: D().ejercicios[id].series || 3, reps: [...D().ejercicios[id].reps], desc: D().ejercicios[id].desc || 75 });
  else { const it = ru[r].items.find(i => i.id === id); if (it) it[campo] = v; }
  ponConfig("rutinas", ru); if (campo !== "nuevo") ACC.quitaRec(k); vibrar(20); mensaje("Rutina actualizada");
};
ACC.recup = f => {
  const fecha = f || isoLocal(), x = D().recuperacion.find(r => r.fecha === fecha) || {}, q = [["calidad", "Calidad del sueño", "mala", "muy buena"], ["fatiga", "Fatiga muscular", "ninguna", "muy alta"], ["agujetas", "Agujetas o molestias", "ninguna", "fuertes"], ["energia", "Nivel de energía", "bajo", "alto"], ["sensacion", "Sensación de recuperación", "mala", "total"]];
  hoja("Recuperación", `<form data-f="recup" class="pila"><input type="hidden" name="fecha" value="${fecha}"><label class="c">Horas de sueño<input name="sueno" inputmode="decimal" required value="${x.sueno ?? ""}" placeholder="8"></label>
    ${q.map(([k, t, a, b]) => `<label class="c">${t}<input type="range" min="1" max="5" step="1" name="${k}" value="${x[k] ?? 3}"><span class="entre"><small>1 · ${a}</small><small>${b} · 5</small></span></label>`).join("")}<label class="c">Notas<input name="notas" value="${esc(x.notas || "")}"></label><button class="b p g">Guardar</button></form>`);
};
