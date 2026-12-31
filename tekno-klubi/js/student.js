import { $, esc, done } from "./common.js?v=4";
import { starter, getLessons } from "./data.js";
import { connected, loadRecords } from "./grades.js";
function showLessons(rows) {
  $("#homework").innerHTML = rows
    .map(
      (row) =>
        `<details><summary>${row[0]}. ${esc(row[1])}</summary><p>${esc(row[10])}</p></details>`,
    )
    .join("");

  $(".grid").innerHTML = rows
    .map(
      ([id, title, img, mission]) =>
        `<a class="card" href="lesson.html?id=${id}"><div class="cover"><img src="../assets/${img}.webp" alt=""><strong>${done.has(id) ? "✓ " : ""}${id.padStart(2, "0")}</strong></div><div class="info"><small>გაკვეთილი ${id} · 60 წთ</small><h3>${esc(title)}</h3><small>${esc(mission)} →</small></div></a>`,
    )
    .join("");
}
showLessons(starter);
getLessons().then(showLessons);
const form = $("#access");
const message = $("#message");
const records = $("#records");
const exit = $("#signout");
let timer, controller;
function reset() {
  clearTimeout(timer);
  controller?.abort();
  form.reset();
  form.hidden = false;
  form.querySelector("input").disabled = !connected;
  form.querySelector("button").disabled = !connected;
  form.querySelector("small").hidden = !connected;
  records.replaceChildren();
  exit.hidden = records.hidden = true;
  message.textContent = connected
    ? ""
    : "პირადი დავალებები და შეფასებები აქ გამოჩნდება, როცა მასწავლებელი შეფასებების ცხრილს დააკავშირებს.";
}
reset();
exit.onclick = reset;
window.addEventListener("pagehide", reset);
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
form.onsubmit = async (e) => {
  e.preventDefault();
  const submit = form.querySelector("button");
  submit.disabled = true;
  message.textContent = "იტვირთება…";
  controller = new AbortController();
  const signal = controller.signal;
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const data = await loadRecords($("#code").value.trim(), signal);
    if (signal.aborted) return;
    if (!data) {
      message.textContent = "შეამოწმე კოდი ან მიმართე მასწავლებელს.";
      return;
    }
    form.hidden = true;
    exit.hidden = records.hidden = false;
    message.textContent = data.name
      ? "გამარჯობა, " + data.name + "!"
      : "გამარჯობა!";
    records.innerHTML =
      data.records
        .map(
          ([title, task, due, grade, note]) => `<article><h3>${esc(title)}</h3>
 <p><strong>დავალება</strong> · ${esc(task || "ჯერ არ არის მითითებული")}</p>
 ${due ? "<p>ჩაბარების ვადა · " + esc(due) + "</p>" : ""}
 <p><strong>შეფასება</strong> · ${esc(grade || "ჯერ არ არის შეფასებული")}</p>
 ${note ? "<p>მასწავლებლის კომენტარი · " + esc(note) + "</p>" : ""}</article>`,
        )
        .join("") || "<p>ჯერ არ გაქვს პირადი დავალებები.</p>";
    timer = setTimeout(reset, 600000);
  } catch {
    message.textContent = "დაკავშირება ვერ მოხერხდა. სცადე თავიდან.";
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
    form.reset();
  }
};
