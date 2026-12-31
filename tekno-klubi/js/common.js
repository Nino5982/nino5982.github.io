export const $ = (q) => document.querySelector(q);
export const page = $("#page");
export const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export let done = new Set();
try {
  done = new Set(JSON.parse(localStorage.getItem("tekno.done") || "[]"));
} catch {}
export function panel(content) {
  page.innerHTML =
    '<article class="panel"><a href="../index.html#lessons">← გაკვეთილები</a>' +
    content +
    "</article>";
  page.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
