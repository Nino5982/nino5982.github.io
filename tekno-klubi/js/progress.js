import { $, done, esc, panel } from "./common.js?v=4";
import { getLessons, starter } from "./data.js";
function progress() {
  const count = lessons.filter((r) => done.has(r[0])).length;
  panel(
    `<h1>ჩემი პროგრესი</h1><p>დასრულებულია ${count} / ${lessons.length}</p><progress aria-label="დასრულებული გაკვეთილები" max="${lessons.length}" value="${count}"></progress><p>აქ ჩანს ამ ჩანართში დასრულებული სავარჯიშოები. ჩანართის დახურვისას სია გასუფთავდება.</p>${lessons.map(([id, title]) => `<a class="item" href="lesson.html?id=${id}">${done.has(id) ? "★" : "○"} ${id}. ${esc(title)}</a>`).join("")}`,
  );
}
const lessons = await getLessons();
progress();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
