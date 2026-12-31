// ============================================================================
// Piezas comunes de la interfaz: iconos, hojas, mensajes, mapa muscular...
// ============================================================================
const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const num = v => { const x = parseFloat(String(v ?? "").replace(",", ".")); return Number.isFinite(x) ? x : null; };
const signo = (x, d = 1) => x == null ? "—" : (x > 0.04 ? "+" : "") + (Math.abs(x) < .05 ? 0 : x).toLocaleString("es-ES", { maximumFractionDigits: d });
const hhmm = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = String(s % 60).padStart(2, "0"); return h ? `${h}:${String(m).padStart(2, "0")}:${x}` : `${m}:${x}`; };
const minutos = m => m == null ? "—" : m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`;
const DIAS = ["", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"], DL = ["", "L", "M", "X", "J", "V", "S", "D"];
const mayus = s => s ? s[0].toUpperCase() + s.slice(1) : "";
const relativo = (d, hoy) => { const n = hoy - d; return n === 0 ? "hoy" : n === 1 ? "ayer" : n === -1 ? "mañana" : n > 1 && n < 14 ? `hace ${n} días` : fechaCorta(d); };

const ICONOS = {
  inicio: '<path d="M4 20V9l8-5 8 5v11"/><path d="M4 20h16M12 20v-6"/>', mapa: '<circle cx="12" cy="4.5" r="2.3"/><path d="M7 21l1.6-9L5 14M17 21l-1.6-9L19 14M8.600 12L8 9h8l-.6 3M10.500 21l1.500-6 1.500 6"/>',
  entrenar: '<circle cx="12" cy="13" r="8"/><path d="M12 13l3.500-3.500M9.500 2.500h5M12 2.500V5"/>', estadisticas: '<path d="M4 4v16h16"/><path d="M7.500 15l4-5 3 3L20 7"/>',
  nutricion: '<path d="M3.500 11h17a8.500 8.500 0 0 1-17 0zM8 20.500h8"/><path d="M12 11c0-4 2-6.500 5.500-7.500"/>', objetivos: '<rect x="3.500" y="5" width="17" height="15.500" rx="2"/><path d="M3.500 10h17M8 3v4M16 3v4M9 15l2.200 2.200L15.500 13"/>',
  campana: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 1.500h-15zM10 20.500h4"/>', perfil: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20.500c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/>',
  cerrar: '<path d="M6 6l12 12M18 6L6 18"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', izq: '<path d="M14.500 5.500L8 12l6.500 6.500"/>', der: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>'
};
const ico = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONOS[n]}</svg>`;
const DEFS_K = `<defs><linearGradient id="kt" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".35" stop-color="#c9cdd3"/><stop offset=".62" stop-color="#8f949c"/><stop offset="1" stop-color="#e3e5e9"/></linearGradient><filter id="kr" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feDiffuseLighting in="b" surfaceScale="9" diffuseConstant="1.05" lighting-color="#fff" result="l"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.25" k2="0" k3="0" k4="0" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".9 .006" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .16 0 0 0 -.03" result="g"/><feMerge result="m"><feMergeNode in="s"/><feMergeNode in="g"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/></filter></defs>`;
const logoK = metal => `<svg class="k" viewBox="-6 -10 560 512" role="img" aria-label="K"><path d="${TRAZO_K}" ${metal ? 'fill="url(#kt)" filter="url(#kr)"' : 'fill="currentColor"'}/></svg>`;

// ---- Respuesta háptica y sonido (configurables) -----------------------------
const vibrar = p => { if (D().ajustes.haptica === false) return; try { navigator.vibrate?.(p); } catch { /* no disponible */ } };
let _audio = null;
function preparaAudio() { try { _audio ??= new (window.AudioContext || window.webkitAudioContext)(); _audio.resume(); } catch { /* sin audio */ } }
function pitido() { if (D().ajustes.sonido === false || !_audio) return; [0, .22, .44].forEach((t, i) => { const o = _audio.createOscillator(), g = _audio.createGain(); o.frequency.value = i === 2 ? 1175 : 880; g.gain.setValueAtTime(.0001, _audio.currentTime + t); g.gain.exponentialRampToValueAtTime(.25, _audio.currentTime + t + .02); g.gain.exponentialRampToValueAtTime(.0001, _audio.currentTime + t + .17); o.connect(g).connect(_audio.destination); o.start(_audio.currentTime + t); o.stop(_audio.currentTime + t + .2); }); }

function mensaje(t) { const d = document.createElement("div"); d.textContent = t; $("#msj").replaceChildren(d); setTimeout(() => d.remove(), 3600); }

// ---- Hojas (paneles) ----------------------------------------------------------
let _hoja = null;
function hoja(titulo, cuerpo) {
  _hoja = { titulo, cuerpo }; const d = $("#hoja"); pintaHoja(); if (!d.open) d.showModal(); d.scrollTop = 0;
}
function pintaHoja() { if (!_hoja) return; const d = $("#hoja"), y = d.scrollTop; d.innerHTML = `<div class="entre"><h2>${esc(_hoja.titulo)}</h2><button class="icono" data-a="cerrar" aria-label="Cerrar">${ico("cerrar")}</button></div><div class="pila">${typeof _hoja.cuerpo === "function" ? _hoja.cuerpo() : _hoja.cuerpo}</div>`; montarGraficas(d); d.scrollTop = y; }
function cerrarHoja() { _hoja = null; $("#hoja").close(); }
const confirmar = (titulo, texto, boton, accion) => { confirmar.f = accion; hoja(titulo, `<p>${esc(texto)}</p><div class="fila"><button class="b p" data-a="confirma">${esc(boton)}</button><button class="b" data-a="cerrar">Cancelar</button></div>`); };

// ---- Rangos -------------------------------------------------------------------
const insignia = (r, extra = "") => r ? `<span class="rango" style="--c:${r.color}">${r.etiqueta}${extra}</span>` : `<span class="gris">Sin datos</span>`;
const subrangos = r => r && r.i < 5 ? `<span class="sub" style="--c:${r.color}" aria-hidden="true">${Array.from({ length: r.de }, (_, i) => `<i class="${i < r.sub ? "on" : ""}"></i>`).join("")}</span>` : "";
const barra = (v, c, de) => `<span class="barra" style="--v:${limitar(v || 0, 0, 100)}%;--c:${c || "#fff"};--de:${de ?? 0}%"><i></i></span>`;
const delta = x => x == null ? "" : `<span class="num ${x > .05 ? "mas" : "menos"}">${signo(x)}</span>`;
function estadoMusculo(x) {
  if (x.p == null) return "Sin datos"; if (x.provisional) return "Provisional"; if (x.sinReciente) return "Sin datos recientes";
  if (x.maestria) return `Maestría ${x.maestria.nivel}`; if (x.d30 > 1) return "Progresa"; if (x.d30 < -1.5) return "Baja";
  return x.ind.T != null && x.ind.T < 62 ? "Estancado" : "Estable";
}

// ---- Mapa muscular --------------------------------------------------------------
const CAPAS = {
  imf: { n: "IMF" }, volumen: { n: "Volumen", d: "Series semanales respecto a tu máximo recomendado", f: x => x.ind.series != null ? x.ind.series / x.ind.rango[1] : x.indirecto ? x.indirecto / MUSCULOS[x.id].series[1] : null },
  frecuencia: { n: "Frecuencia", d: "Estímulos por semana respecto a tu objetivo", f: x => x.ind.frec != null ? x.ind.frec / x.ind.obj : null },
  fuerza: { n: "Progreso", d: "Cambio de fuerza del último mes", f: x => x.ind.T != null ? x.ind.T / 100 : null },
  recuperacion: { n: "Recuperación", d: "Porcentaje estimado de recuperación", f: x => { const r = recuperacionMusculo(D(), R().P, x.id); return r ? r.pct / 100 : null; } }
};
function mapaCuerpos({ capa = "imf", sel = null, resaltar = null, accion = "musculo" } = {}) {
  const M = resaltar ? null : R().M;
  const una = (v, nombre) => { const a = ANATOMIA[v];
    return `<svg viewBox="4 0 412 726" role="group" aria-label="Vista ${nombre}">${Object.entries(a.zonas).map(([m, d]) => {
      let fill = "#fff", op = 0, t = MUSCULOS[m].nombre;
      if (resaltar) op = resaltar[m] || 0;
      else if (capa === "imf") { const r = M[m].rango; if (r) { fill = r.color; op = r.i === 5 ? .7 : .8; } t += r ? `: ${n1(M[m].p)}, ${r.etiqueta}` : ": sin datos"; }
      else { const q = CAPAS[capa].f(M[m]); fill = "#C9CDD3"; op = q == null ? 0 : .06 + .74 * limitar(q, 0, 1); }
      return `<path class="z${sel === m ? " on" : ""}${op ? "" : " n"}" d="${d}" fill="${fill}" fill-opacity="${op}" ${accion ? `data-a="${accion}" data-x="${m}" tabindex="0" role="button"` : ""} aria-label="${esc(t)}"/>`; }).join("")}<path class="fi" d="${a.fibras}"/><path class="li" d="${a.lineas}"/></svg>`; };
  return `<div class="cuerpos${sel ? " sel" : ""}">${una("frontal", "anterior")}${una("posterior", "posterior")}</div>`;
}
const escalaIMF = () => `<div class="escala">${RANGOS.map(r => `<span><i style="background:${r.color}"></i>${r.n} · ${r.sub[0]}${r.fin > 100 ? "" : "–" + (r.fin - 1)}</span>`).join("")}<span><i style="box-shadow:inset 0 0 0 1px #777"></i>Sin datos</span></div>`;

// ---- Utilidades de datos --------------------------------------------------------
const hoyN = () => numDia(isoLocal());
const lunesDe = d => d - diaSemana(d) + 1;
/** Qué toca un día: excepción del calendario o rutina semanal */
function planDe(iso) { const p = D().plan[iso]; if (p) return p.estado === "rutina" ? { rutina: p.rutina, cambiado: true } : { estado: p.estado }; const r = D().semana[diaSemana(numDia(iso))]; return r && D().rutinas[r] ? { rutina: r } : { estado: "descanso" }; }
function proximo() { const h = hoyN(), hecho = D().sesiones.some(s => s.fecha === isoDia(h)); for (let d = h + (hecho ? 1 : 0); d < h + 14; d++) { const p = planDe(isoDia(d)); if (p.rutina && D().rutinas[p.rutina]) return { d, ...p }; } return null; }
const serieSemanal = (f, n = 16) => { const l = lunesDe(hoyN()), o = []; for (let k = n - 1; k >= 0; k--) { const a = l - k * 7; const v = f(a, a + 6); if (v != null) o.push([a, v]); } while (o.length && !o[0][1]) o.shift(); return o; };
const semanaTxt = d => `Semana del ${fechaCorta(d)}`;
const recorta = (pts, dias) => { if (!dias) return pts; const h = hoyN(); return pts.filter(p => p[0] > h - dias); };
const PERIODOS = [[30, "1 mes"], [90, "3 meses"], [180, "6 meses"], [365, "1 año"], [0, "Todo"]];
const segmento = (op, val, accion) => `<div class="seg">${op.map(([v, t]) => `<button data-a="${accion}" data-x="${v}" aria-pressed="${String(v) === String(val)}">${t}</button>`).join("")}</div>`;
const pestanas = (op, val, accion) => `<div class="pest">${op.map(([v, t]) => `<button data-a="${accion}" data-x="${v}" aria-pressed="${v === val}">${t}</button>`).join("")}</div>`;
