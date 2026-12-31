export const $ = (q) => document.querySelector(q);
export const page = $("#page");
export const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export let done = new Set();
try {
  done = new Set(JSON.parse(sessionStorage.getItem("tekno.practice") || "[]"));
} catch {}
export function panel(content) {
  page.innerHTML =
    '<article class="panel"><a href="student.html#lessons">← გაკვეთილები</a>' +
    content +
    "</article>";
  page.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
