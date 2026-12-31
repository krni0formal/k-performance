// ============================================================================
// Gráficas propias en SVG: líneas y barras. Se tocan, se recorren con el dedo o
// con las flechas del teclado y muestran el dato exacto del punto elegido.
// ============================================================================
const GRAF = new Map(); let _g = 0;
const fechaCorta = d => new Date(d * 864e5).toLocaleDateString("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });
const fechaLarga = d => new Date(d * 864e5).toLocaleDateString("es-ES", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const n1 = x => x == null ? "—" : (+x).toLocaleString("es-ES", { maximumFractionDigits: 1 });
const n0 = x => x == null ? "—" : Math.round(x).toLocaleString("es-ES");

/** o: { tipo, series:[{n, pts:[[dia,valor,extra?]], c, dash}], fmt, alto, meta, desc, min0, etiqueta(dia) } */
function grafica(o) {
  const id = "g" + (++_g); GRAF.set(id, o);
  const hay = o.series.some(s => s.pts.length);
  if (!hay) return `<div class="vacio">${esc(o.vacio || "Todavía no hay datos para esta gráfica.")}</div>`;
  const ley = o.series.length > 1 ? `<div class="leyenda">${o.series.map(s => `<span><i style="${s.dash ? `background:none;border-top:2px dashed ${s.c || "#A1A1AA"};height:0` : `background:${s.c || "#fff"}`}"></i>${esc(s.n)}</span>`).join("")}</div>` : "";
  return `<figure class="graf" id="${id}" tabindex="0" role="img" aria-label="${esc(o.desc || o.series.map(s => s.n).join(", "))}">${ley}<div class="lectura" aria-live="polite"></div><svg></svg></figure>`;
}
const roGraf = new ResizeObserver(es => es.forEach(e => { const f = e.target, w = Math.round(e.contentRect.width); if (w && f._w !== w) { f._w = w; dibujar(f); } }));
function montarGraficas(raiz = document) {
  raiz.querySelectorAll(".graf").forEach(f => { if (f._ok) return; f._ok = true; roGraf.observe(f); });
  for (const k of GRAF.keys()) if (!document.getElementById(k)) GRAF.delete(k);
}
function pasos(a, b) { const r = b - a || 1, m = Math.pow(10, Math.floor(Math.log10(r / 3))), p = [1, 2, 2.5, 5, 10].map(x => x * m).find(x => r / x <= 4) || r; const o = []; for (let v = Math.ceil(a / p) * p; v <= b + 1e-9; v += p) o.push(+v.toFixed(6)); return o; }

function dibujar(f) {
  const o = GRAF.get(f.id); if (!o) return;
  const W = f.clientWidth, H = o.alto || 190, svg = f.querySelector("svg"), fmt = o.fmt || n1, barras = o.tipo === "barras";
  const S = o.series.filter(s => s.pts.length), todos = S.flatMap(s => s.pts), xs = todos.map(p => p[0]), ys = todos.map(p => p[1]).concat(o.meta != null ? [o.meta] : []);
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = barras || o.min0 ? 0 : Math.min(...ys), y1 = Math.max(...ys);
  if (x0 === x1) { x0 -= 3; x1 += 3; } if (!(barras || o.min0)) { const m = (y1 - y0) * .15 || Math.abs(y1) * .05 || 1; y0 -= m; y1 += m; } else y1 = y1 * 1.08 || 1;
  const tk = pasos(y0, y1), izq = Math.max(...tk.map(t => fmt(t).length)) * 7 + 12, L = izq, Rr = W - 10, T = o.meta != null ? 26 : 10, B = H - 24;
  const paso = barras ? (o.paso || 7) : 0; if (barras) { x0 -= paso * .55; x1 += paso * .55; }
  const X = d => L + (d - x0) / (x1 - x0) * (Rr - L), Y = v => B - (v - y0) / (y1 - y0) * (B - T);
  let h = tk.map(t => `<line x1="${L}" x2="${Rr}" y1="${Y(t)}" y2="${Y(t)}" stroke="#2a2a2a"/><text x="${L - 8}" y="${Y(t) + 4}" text-anchor="end">${esc(fmt(t))}</text>`).join("");
  const nx = Math.max(2, Math.min(5, Math.floor((Rr - L) / 90))), ux = [...new Set(xs)].sort((a, b) => a - b), eti = o.etiqueta || fechaCorta;
  const marcas = ux.length <= nx ? ux : Array.from({ length: nx }, (_, i) => ux[Math.round(i * (ux.length - 1) / (nx - 1))]);
  let prevX = -99; h += marcas.map(d => { const x = limitar(X(d), L + 18, Rr - 20); if (x - prevX < 54) return ""; prevX = x; return `<text x="${x}" y="${H - 5}" text-anchor="middle">${esc(eti(d))}</text>`; }).join("");
  if (o.meta != null) h += `<line x1="${L}" x2="${Rr}" y1="${Y(o.meta)}" y2="${Y(o.meta)}" stroke="#C9CDD3" stroke-dasharray="2 5"/><text x="${Rr}" y="11" text-anchor="end">··· Objetivo ${esc(fmt(o.meta))}</text>`;
  if (barras) {
    const w = Math.max(3, Math.min(34, (Rr - L) / ((x1 - x0) / paso) * .62));
    S[0].pts.forEach(p => { const y = Y(p[1]); h += `<rect class="bar" data-d="${p[0]}" x="${X(p[0]) - w / 2}" y="${y}" width="${w}" height="${Math.max(0, B - y)}" rx="2" fill="${S[0].c || "#C9CDD3"}"/>`; });
  } else S.forEach((s, i) => {
    const d = s.pts.map((p, k) => (k ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join("");
    h += `<path class="linea" pathLength="${s.dash ? "" : 1}" d="${d}" fill="none" stroke="${s.c || "#fff"}" stroke-width="${s.dash ? 1.5 : 2}" stroke-linejoin="round" stroke-linecap="round" ${s.dash ? 'stroke-dasharray="4 5"' : ""}/>`.replace(' pathLength=""', "");
    if (s.pts.length <= 40 && !s.dash) h += s.pts.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="${s.pts.length < 16 ? 3 : 2}" fill="${s.c || "#fff"}"/>`).join("");
  });
  h += `<g class="cursor"></g>`;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H); svg.innerHTML = h;
  const lec = f.querySelector(".lectura"), cur = svg.querySelector(".cursor");
  const elegir = d => {
    f._d = d; const v = S.map(s => { let m = null; for (const p of s.pts) if (!m || Math.abs(p[0] - d) < Math.abs(m[0] - d)) m = p; return [s, m]; }).filter(q => q[1] && (barras || S.length === 1 || Math.abs(q[1][0] - d) <= (x1 - x0) / 12));
    lec.innerHTML = `<b>${v.map(([s, p]) => (S.length > 1 ? `<small>${esc(s.n)}</small> ` : "") + esc(fmt(p[1])) + (p[2] ? ` <small>${esc(p[2])}</small>` : "")).join(" · ")}</b><span>${esc((o.lectura || fechaLarga)(d))}</span>`;
    cur.innerHTML = barras ? "" : `<line x1="${X(d)}" x2="${X(d)}" y1="${T}" y2="${B}" stroke="#A1A1AA" stroke-width="1"/>` + v.map(([s, p]) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="5" fill="#080808" stroke="${s.c || "#fff"}" stroke-width="2"/>`).join("");
    if (barras) svg.querySelectorAll(".bar").forEach(b => b.style.opacity = +b.dataset.d === d ? 1 : .45);
  };
  const cerca = e => { const r = svg.getBoundingClientRect(), d = x0 + ((e.clientX - r.left) - L) / (Rr - L) * (x1 - x0); return ux.reduce((a, b) => Math.abs(b - d) < Math.abs(a - d) ? b : a); };
  svg.onpointerdown = svg.onpointermove = e => { if (e.type === "pointermove" && e.pointerType === "touch" && !e.pressure) return; elegir(cerca(e)); };
  f.onkeydown = e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); elegir(ux[limitar(ux.indexOf(f._d) + k, 0, ux.length - 1)]); };
  elegir(ux.includes(f._d) ? f._d : ux[ux.length - 1]); if (barras) svg.querySelectorAll(".bar").forEach(b => b.style.opacity = 1);
}
