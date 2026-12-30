/* Every page: the contents menu, and coming back to the project list where you left it. */
const root = document.documentElement;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const setCalm = () => root.classList.toggle("calm", RM.matches);
setCalm(); RM.addEventListener("change", setCalm);

const menu = $("#menu"), menuBtn = $("#menu-btn");
let chapter = () => "projects"; // the home page replaces this
menuBtn.onclick = () => {
  const cur = chapter();
  $$(".ch").forEach(li => li.classList.toggle("cur", li.dataset.ch === cur));
  menu.showModal(); menuBtn.setAttribute("aria-expanded", "true");
  menu.offsetWidth; // start from the closed position, so it slides
  menu.classList.add("open");
};
function closeMenu(now) {
  if (!menu.open) return;
  menu.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false");
  if (now === true || root.classList.contains("calm")) menu.close();
  else setTimeout(() => menu.close(), 200);
}
$("#menu-x").onclick = closeMenu;
menu.addEventListener("click", e => { if (e.target === menu) closeMenu(); else if (e.target.closest("a")) closeMenu(true); });
menu.addEventListener("cancel", e => { e.preventDefault(); closeMenu(); });

const back = $("#back");
if (back) back.addEventListener("click", () => store.set("back", true));
