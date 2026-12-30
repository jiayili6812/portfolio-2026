/* Home page: the opening scroll, the Venn filter, and the cover toggle. */
const P = JSON.parse($("#data").textContent);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/* ----- Venn, in a 600 x 600 box ----- */
/* To use Jia's own drawing, change VENN_FILL (faint and flat, sits behind About) and VENN_LINE.
   The parts you can click stay as these three circles. */
const NAME = { A: "Access", H: "HCI", L: "Learning" }, KEYS = ["A", "H", "L"];
const C = { A: [225, 230], H: [375, 230], L: [300, 360] }, R = 165;
const circles = cls => KEYS.map(k => `<circle${cls} cx="${C[k][0]}" cy="${C[k][1]}" r="${R}"/>`).join("");
const VENN_FILL = circles(' class="vc"'), VENN_LINE = circles("");
const LAB = { A: [150, 46, "ACCESS"], H: [450, 46, "HCI"], L: [300, 566, "LEARNING"] };
const REG = [["A", "Access only", 150, 178], ["A,H", "Access and HCI", 300, 165], ["H", "HCI only", 452, 178], ["A,L", "Access and Learning", 200, 322], ["H,L", "HCI and Learning", 402, 322], ["A,H,L", "all three themes", 300, 284], ["L", "Learning only", 300, 442]];
const NAMES = {
  "first-conversations": [300, 280, "First", "Conversations"], "rotating-apprenticeships": [403, 340, "Rotating", "Apprenticeships"],
  "pawse-and-pages": [462, 180, "Pawse", "& Pages"], "mta-elevator-reliability-map": [300, 150, "MTA Elevator", "Reliability Map"],
  "disability-framed": [155, 128, "Disability", "Framed"], "manual": [300, 430, "Manual"], "designing-at-home": [140, 184, "Designing", "at Home"],
};
const count = key => P.filter(p => p.a.join() === key).length;
let vennId = 0;
function venn({ names = false, labels = true, counts = false, live = false } = {}) {
  const u = "v" + vennId++, without = key => KEYS.filter(k => !key.split(",").includes(k));
  const defs = !live ? "" : `<defs>${KEYS.map(k => `<clipPath id="${u}c${k}"><circle cx="${C[k][0]}" cy="${C[k][1]}" r="${R}"/></clipPath>`).join("")}${REG.map(([key]) => { const o = without(key); return o.length ? `<mask id="${u}m${o.join("")}" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600"><rect width="600" height="600" fill="#fff"/>${o.map(k => `<circle cx="${C[k][0]}" cy="${C[k][1]}" r="${R}"/>`).join("")}</mask>` : ""; }).join("")}</defs>`;
  const regions = !live ? "" : REG.map(([key]) => {
    const o = without(key); let g = `<rect width="600" height="600"${o.length ? ` mask="url(#${u}m${o.join("")})"` : ""}/>`;
    for (const k of key.split(",")) g = `<g clip-path="url(#${u}c${k})">${g}</g>`;
    return `<g class="rg" data-r="${key}">${g}</g>`;
  }).join("");
  const labs = !labels ? "" : KEYS.map(k => {
    const [x, y, t] = LAB[k], text = `<text class="vl" x="${x}" y="${y}" text-anchor="middle" font-size="17">${t}</text>`;
    return live ? `<g class="lbtn" data-c="${k}" role="button" aria-pressed="false" aria-label="Filter: all ${NAME[k]} projects"><rect class="lhit" x="${x - 95}" y="${k === "L" ? 528 : -32}" width="190" height="94"/>${text}</g>` : text;
  }).join("");
  const nm = !names ? "" : P.map(p => {
    const [x, y, ...lines] = NAMES[p.slug];
    return `<text class="vname${p.wip ? " wip" : ""}" x="${x}" y="${y}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? 17 : 0}">${esc(l)}</tspan>`).join("")}${p.wip ? `<tspan x="${x}" dy="15" class="vwip">in progress</tspan>` : ""}</text>`;
  }).join("");
  const cn = !counts ? "" : REG.filter(([key]) => count(key)).map(([key, lab, x, y]) => `<g class="cbtn" data-r="${key}" role="button" aria-pressed="false" aria-label="Filter: ${lab}, ${count(key)} project${count(key) === 1 ? "" : "s"}"><circle class="fring" cx="${x}" cy="${y}" r="30"/><text class="vcount" x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle">${count(key)}</text></g>`).join("");
  return `<svg viewBox="0 0 600 600">${defs}${VENN_FILL}${regions}<g class="v-line">${VENN_LINE}</g>${labs}${nm}${cn}</svg>`;
}

const seq = $("#seq"), stage = $("#stage"), fly = $("#fly"), slot = $("#slot"), slotIn = $("#slot-in"), slotSvg = $("#slot-svg"), fRow = $("#f-row");
const aboutCopy = $("#about-copy"), edgeL = $("#edge-l"), edgeR = $("#edge-r"), tLeft = $("#themes-left"), tlIn = $("#tl-in"), proj = $("#projects"), foot = $("#contact"), mini = $("#mini"), fp = $("#fp");
fly.innerHTML = venn({ names: true, counts: true, live: true });
slotSvg.innerHTML = venn({ counts: true, live: true });
$("svg", slotSvg).setAttribute("role", "group"); $("svg", slotSvg).setAttribute("aria-label", "Filter projects by theme");
$(".vs-about").innerHTML = venn({ labels: false });
$(".vs-themes").innerHTML = venn({ names: true });
mini.innerHTML = venn({ labels: false, live: true });
$("svg", mini).setAttribute("viewBox", "50 55 500 480"); $("svg", mini).setAttribute("aria-hidden", "true");
$("#sr-venn").textContent = "Projects by theme. " + REG.filter(([key]) => count(key)).map(([key, lab]) => `${lab}: ${P.filter(p => p.a.join() === key).map(p => p.t + (p.wip ? " (in progress)" : "")).join(", ")}.`).join(" ");
const flyLine = $(".v-line", fly), flyL = $$(".vl", fly), flyN = $$(".vname", fly), flyC = $$(".vcount", fly), flyR = $$(".rg", fly);

/* ----- Filter. A selection is one region {type:"r"} or a whole theme {type:"c"} ----- */
let sel = null;
const cards = $$(".card");
const covers = (s, key) => !!s && (s.type === "c" ? key.split(",").includes(s.k) : s.k === key);
function render() {
  let shown = 0;
  cards.forEach(c => { c.hidden = !!sel && !covers(sel, c.dataset.a); if (!c.hidden) shown++; });
  $("#f-status").innerHTML = sel ? `Showing <b>${shown} of ${P.length}</b> projects. <button type="button" id="clr">Show all</button>` : `Showing <b>all ${P.length}</b> projects.`;
  if (sel) $("#clr").onclick = () => { const s = sel; pick(null); (NARROW.matches ? mini : $(s.type === "c" ? `.lbtn[data-c="${s.k}"]` : `.cbtn[data-r="${s.k}"]`, slotSvg)).focus({ preventScroll: true }); };
  $$(".rg").forEach(el => el.classList.toggle("sel", covers(sel, el.dataset.r)));
  $$(".cbtn").forEach(el => el.classList.toggle("on", covers(sel, el.dataset.r)));
  $$(".cbtn", slotSvg).forEach(el => el.setAttribute("aria-pressed", !!sel && sel.type === "r" && sel.k === el.dataset.r));
  $$(".lbtn", slotSvg).forEach(el => el.setAttribute("aria-pressed", !!sel && sel.type === "c" && sel.k === el.dataset.c));
}
const projTop = () => proj.getBoundingClientRect().top + scrollY;
// A short result must not shorten the page so much that it jumps under the visitor.
function holdPage(y = scrollY) {
  foot.style.minHeight = ""; if (!sel) return;
  const need = Math.max(projTop() - HDR, y) + innerHeight - root.scrollHeight;
  if (need > 0) foot.style.minHeight = foot.offsetHeight + need + "px";
}
function pick(s) {
  const y = scrollY; sel = s; render(); holdPage(y);
  if (fp.open) fp.close();
  scrollTo(0, NARROW.matches ? projTop() - HDR : y); // phones: a new result starts at the top of the list
  cards.forEach(c => { c.classList.remove("fresh"); c.offsetWidth; c.classList.add("fresh"); });
  frame();
}
const toggle = s => pick(sel && sel.type === s.type && sel.k === s.k ? null : s);
{
  const svg = $("svg", slotSvg);
  const hit = e => {
    const l = e.target.closest(".lbtn"); if (l) return { type: "c", k: l.dataset.c };
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const k = KEYS.filter(k => Math.hypot(q.x - C[k][0], q.y - C[k][1]) <= R).join();
    return k && count(k) ? { type: "r", k } : null; // an empty region can't be selected
  };
  const hover = h => {
    $$(".rg", svg).forEach(r => r.classList.toggle("hov", covers(h, r.dataset.r)));
    $$(".lbtn", svg).forEach(l => l.classList.toggle("hov", !!h && h.type === "c" && h.k === l.dataset.c));
    svg.style.cursor = h ? "pointer" : "";
  };
  svg.addEventListener("click", e => { const h = hit(e); if (h) toggle(h); });
  svg.addEventListener("pointermove", e => { if (e.pointerType === "mouse") hover(hit(e)); });
  svg.addEventListener("pointerleave", () => hover(null));
  $$(".lbtn,.cbtn", svg).forEach(el => {
    el.setAttribute("tabindex", "0");
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(el.dataset.c ? { type: "c", k: el.dataset.c } : { type: "r", k: el.dataset.r }); } });
  });
}
const qBtn = $("#q-btn"), qPop = $("#q-pop");
const setQ = o => { qPop.hidden = !o; qBtn.setAttribute("aria-expanded", o); };
qBtn.onclick = () => setQ(qPop.hidden);
addEventListener("keydown", e => { if (e.key === "Escape") setQ(false); });
document.addEventListener("click", e => { if (!e.target.closest("#q-pop,#q-btn")) setQ(false); });

/* ----- Opening scroll. Positions are in screens of scrolling. -----
   hold: About starts to fade / fade: About is gone / move: circles start moving / arr: themes start arriving
   set: everything has arrived / pin: the page scrolls on and the Venn starts to shrink */
const NARROW = matchMedia("(max-width:760px)"), SHORT = matchMedia("(max-height:599px)");
const DESKTOP = { hold: .15, fade: .6, move: .3, arr: .6, set: .95, pin: 1.4 };
const PHONE = { hold: .1, fade: .4, move: .3, moved: .65, arr: .65, set: .85, pin: 1, read: .2, shrink: .4 };
const SHRINK = .6, HDR = 72, REST = HDR + 24, TEXT = 16;
const T = () => NARROW.matches ? PHONE : DESKTOP;
const VH = () => stage.offsetHeight || innerHeight;
const isStill = () => root.classList.contains("still");
function setStill() { root.classList.toggle("still", RM.matches || SHORT.matches || aboutCopy.offsetHeight > innerHeight - 112); layout(); }

// The same filter lives in the grid, or on phones inside the panel that the header button opens.
function seat() {
  if (NARROW.matches) { if (slotSvg.parentElement === slotIn) { $("#fp-body").append(slotSvg); $("#fp-row").append(qBtn, qPop); } }
  else if (slotSvg.parentElement !== slotIn) { if (fp.open) fp.close(); slotIn.prepend(slotSvg); fRow.append(qBtn, qPop); }
}
function sizeFilter() {
  const w = $("svg", slotSvg).getBoundingClientRect().width || 280;
  $$(".vl,.vcount", slotSvg).forEach(t => t.setAttribute("font-size", TEXT * 600 / w));
  $$(".fring", slotSvg).forEach(c => c.setAttribute("r", Math.min(15 * 600 / w, 46)));
}
const phoneVenn = () => isStill() ? root.clientWidth * 1.2 : Math.min(root.clientWidth * 1.2, (VH() - HDR - 16) * 600 / 552);
const phoneRise = () => { const s = phoneVenn(), cy = tLeft.offsetTop + tLeft.offsetHeight + 8 - s * 26 / 600 + s / 2; return { cy, to: Math.min(cy, HDR + (VH() - HDR) / 2) }; };
const phoneLand = () => { const r = phoneRise(); return PHONE.pin + (r.cy - r.to) / VH() + PHONE.read + PHONE.shrink; };
function layout() {
  const still = isStill(); seat();
  const vn = NARROW.matches ? Math.min(12 * 600 / phoneVenn(), 16.7) + "px" : "";
  [fly, $(".vs-themes")].forEach(e => e.style.setProperty("--vn", vn));
  $$(".vs-themes .vl").forEach(l => l.setAttribute("font-size", NARROW.matches ? TEXT * 600 / phoneVenn() : 17));
  seq.style.height = still ? "" : (T().pin + 1) * VH() + "px";
  proj.style.marginTop = !still && NARROW.matches ? (phoneLand() - PHONE.shrink - .05 - PHONE.pin) * VH() + "px" : "";
  sizeFilter(); holdPage(); frame();
}
const setVis = (el, o) => { el.style.opacity = o; el.style.visibility = o <= .01 ? "hidden" : "visible"; };
const showMini = on => { mini.style.opacity = on ? "" : 0; mini.style.pointerEvents = on ? "" : "none"; };
function place(shown, pinned, r) { // the real filter: not there yet, waiting under the header, or in the grid
  slot.style.minHeight = pinned ? slotIn.offsetHeight + "px" : "";
  slotIn.classList.toggle("pinned", pinned);
  slotIn.style.left = pinned ? r.left + "px" : ""; slotIn.style.width = pinned ? r.width + "px" : "";
  slotIn.style.opacity = shown ? "" : 0; slotIn.style.pointerEvents = shown ? "" : "none";
}
function frame() {
  if (isStill()) {
    fly.hidden = true; place(true, false); showMini(proj.getBoundingClientRect().top < innerHeight * .6);
    [aboutCopy, tlIn, edgeL, edgeR].forEach(el => { el.style.opacity = el.style.visibility = el.style.transform = ""; });
    return;
  }
  const phone = NARROW.matches, vh = VH(), vw = root.clientWidth, t = Math.max(0, (scrollY - seq.offsetTop) / vh), c = T();
  const k = (a, b) => clamp((t - a) / (b - a));
  // 1. About leaves: the text fades, ABOUT goes up, PROJECTS goes down
  const s1 = ease(k(c.hold, c.arr));
  setVis(aboutCopy, 1 - k(c.hold, c.fade));
  edgeL.style.transform = `translateY(${-s1 * (edgeL.offsetTop + edgeL.offsetHeight + 20)}px)`;
  edgeR.style.transform = `translateY(${s1 * (vh - edgeR.offsetTop + 20)}px) rotate(180deg)`;
  // 2. Themes arrive together. The column comes in at the speed of the page and leaves the same way.
  const q = k(c.arr, c.arr + (c.set - c.arr) * .8), s2 = ease(k(c.move, c.moved || c.set));
  setVis(tlIn, q); tlIn.style.transform = `translateY(${phone ? 0 : (c.set - c.arr) * (1 - k(c.arr, c.set)) * vh}px)`;
  // 3. The Venn shrinks to the filter spot, then the real filter takes over
  if (phone) { framePhone(t, c, q, s2, vh, vw); return; }
  const r = slot.getBoundingClientRect(), w = slotSvg.offsetWidth, sh = ease(k(c.pin, c.pin + SHRINK)), done = sh >= 1;
  place(done, done && r.top > REST, r);
  fly.hidden = done; if (done) return;
  const from = { cx: vw / 2, cy: vh / 2 + 24, s: Math.min(vh * .86, vw * .52) }, to = { cx: vw * .68, cy: vh / 2 + 24, s: Math.min(vh * .84, vw * .5) };
  let g = { cx: lerp(from.cx, to.cx, s2), cy: lerp(from.cy, to.cy, s2), s: lerp(from.s, to.s, s2) };
  if (sh > 0) g = { cx: lerp(g.cx, r.left + r.width / 2, sh), cy: lerp(g.cy, REST + w / 2, sh), s: lerp(g.s, w, sh) };
  draw(g, q, sh, true);
}
function draw(g, q, sh, numbers) {
  Object.assign(fly.style, { width: g.s + "px", height: g.s + "px", left: g.cx - g.s / 2 + "px", top: g.cy - g.s / 2 + "px" });
  flyLine.style.opacity = q;
  const size = TEXT * 600 / g.s;
  flyL.forEach(l => { l.setAttribute("font-size", size); l.style.opacity = numbers ? q : q * (1 - clamp(sh * 2.5)); });
  flyN.forEach(n => n.style.opacity = q * (1 - clamp(sh * 2.5)));
  flyC.forEach(x => { x.setAttribute("font-size", size); x.style.opacity = numbers ? clamp(sh * 2 - 1) : 0; });
  flyR.forEach(x => x.style.opacity = clamp(sh * 2 - 1));
}
// Phones: the full Venn moves up with the page, stays put to be read, then shrinks into the header.
function framePhone(t, c, q, s2, vh, vw) {
  const s = phoneVenn(), r = phoneRise(), land = phoneLand(), sh = ease(clamp((t - (land - c.shrink)) / c.shrink)), done = t >= land;
  place(true, false); showMini(done); fly.hidden = done; if (done) return;
  let g = { cx: vw / 2, cy: lerp(vh / 2 + 24, r.cy, s2) - clamp((t - c.pin) * vh, 0, r.cy - r.to), s: lerp(vw * 1.15, s, s2) };
  if (sh > 0) {
    const b = $("svg", mini).getBoundingClientRect(), z = b.width / 500;
    g = { cx: lerp(g.cx, b.left + 250 * z, sh), cy: lerp(g.cy, b.top + 245 * z, sh), s: lerp(g.s, 600 * z, sh) };
  }
  draw(g, q, sh, false);
}
mini.onclick = () => { fp.showModal(); mini.setAttribute("aria-expanded", "true"); sizeFilter(); };
$("#fp-x").onclick = () => fp.close();
fp.addEventListener("close", () => { mini.setAttribute("aria-expanded", "false"); setQ(false); });
fp.addEventListener("click", e => { if (e.target === fp) fp.close(); });

addEventListener("scroll", frame, { passive: true });
// On phones the browser bar changes the height while scrolling. That small change must not switch versions.
let lastW = innerWidth, lastH = innerHeight;
addEventListener("resize", () => {
  if (NARROW.matches && innerWidth === lastW && Math.abs(innerHeight - lastH) < 130) { layout(); return; }
  lastW = innerWidth; lastH = innerHeight; setStill();
});
RM.addEventListener("change", setStill);
// Keyboard: tabbing to something the opening has hidden scrolls to where it is visible.
// It waits a frame, because the browser's own scroll to the focused item comes first.
const settle = fn => requestAnimationFrame(() => { frame(); fn(); });
stage.addEventListener("focusin", e => settle(() => { if (!isStill() && e.target.matches(":focus-visible") && scrollY > T().hold * VH()) scrollTo(0, 0); }));
[slotIn, mini].forEach(el => el.addEventListener("focusin", () => settle(() => { if (el.style.opacity === "0") scrollTo(0, projTop() - HDR); })));

/* ----- Getting around ----- */
function goTo(h) {
  if (h === "#themes") scrollTo(0, isStill() ? $("#themes").getBoundingClientRect().top + scrollY - HDR : seq.offsetTop + (T().set + .05) * VH());
  else if (h === "#projects") scrollTo(0, projTop() - HDR);
  else if (h === "#contact") scrollTo(0, foot.getBoundingClientRect().top + scrollY - HDR - 8);
  else scrollTo(0, 0);
  frame();
}
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const h = a.getAttribute("href"); if (location.hash === h) { e.preventDefault(); goTo(h); }
});
addEventListener("hashchange", () => goTo(location.hash));
chapter = () => {
  const y = scrollY + innerHeight * .4;
  return y >= foot.getBoundingClientRect().top + scrollY || (!sel && scrollY + innerHeight >= root.scrollHeight - 2) ? "contact" : y >= projTop() ? "projects" : "about";
};

/* ----- Cover toggle: for the first launch only ----- */
function setCovers(v) {
  root.dataset.covers = v;
  $$("[data-covers-set]").forEach(b => b.setAttribute("aria-pressed", b.dataset.coversSet === v));
}
$$("[data-covers-set]").forEach(b => b.onclick = () => { setCovers(b.dataset.coversSet); store.set("covers", b.dataset.coversSet); });

/* ----- Start, or return to the same place with the same filter ----- */
history.scrollRestoration = "manual";
addEventListener("pagehide", () => store.set("home", { y: scrollY, sel }));
{
  const saved = store.get("home"), nav = performance.getEntriesByType("navigation")[0]?.type;
  const returning = saved && (store.get("back") || nav === "back_forward" || nav === "reload");
  store.set("back", false);
  setCovers(store.get("covers") === "close" ? "close" : "cut");
  if (returning) sel = saved.sel;
  render(); setStill();
  const start = () => { if (returning) { holdPage(saved.y); scrollTo(0, saved.y); frame(); } else if (location.hash) goTo(location.hash); };
  start(); addEventListener("load", () => { layout(); start(); }, { once: true });
}
