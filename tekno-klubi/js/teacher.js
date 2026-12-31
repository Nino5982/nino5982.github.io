import { $, esc } from "./common.js?v=4";
import { unlock } from "./unlock.js";
const form = $("form");
const login = $("#login");
const library = $("#library");
const guide = $("#guide");
let session = 0;

function logout() {
  session++;
  form.reset();
  $("#content").replaceChildren();
  $("#catalog").replaceChildren();
  guide.hidden = library.hidden = true;
  login.hidden = false;
  $("#password").focus();
}
function showList() {
  login.hidden = guide.hidden = true;
  library.hidden = false;
  $("#library h1").focus();
}
function openLesson([title, intro, ...steps]) {
  library.hidden = true;
  guide.hidden = false;
  $("#content").innerHTML =
    `<div class="intro"><small>გაკვეთილი 01 · 60 წუთი · 8–10 წელი</small><h1 tabindex="-1">${esc(title)}</h1><p>${esc(intro)}</p></div>
 ${steps.map((s, i) => (i % 2 ? "<p>" + esc(s) + "</p></section>" : '<section class="step"><h2>' + esc(s) + "</h2>")).join("")}
 <section class="step"><h2>დაკვირვება</h2>
 ${["ასახელებს სამ ნაწილს", "ამოძრავებს მაჩვენებელს", "ასწორებს ციფრს", "ხსნის შეტანასა და გამოტანას"].map((t) => '<label><input type="checkbox"> ' + t + "</label>").join("")}
 <small>მონიშვნები არ ინახება.</small></section>`;
  $("#content h1").focus();
  window.scrollTo(0, 0);
}
form.onsubmit = async (event) => {
  event.preventDefault();
  const attempt = ++session;
  const button = form.querySelector("button");
  const warning = $("[role=alert]");
  warning.textContent = "";
  button.disabled = true;
  try {
    const response = await fetch("../data/teacher.json");
    if (!response.ok) throw Error();
    const lines = await unlock($("#password").value, await response.json());
    if (session !== attempt) return;
    const card = document.createElement("button");
    card.className = "lesson-link";
    card.innerHTML = `<img src="../assets/pc.webp" alt=""><span><small>გაკვეთილი 01 · 60 წუთი</small><strong>${esc(lines[0])}</strong></span><b>→</b>`;
    card.onclick = () => openLesson(lines);
    $("#catalog").replaceChildren(card);
    showList();
  } catch (error) {
    warning.textContent =
      error.name === "OperationError"
        ? "პაროლი არასწორია. სცადე თავიდან."
        : "მასალა ვერ ჩაიტვირთა. შეამოწმე კავშირი და განაახლე გვერდი.";
    $("#password").focus();
  } finally {
    form.reset();
    button.disabled = false;
  }
};
$("#logout").onclick = $("#lock").onclick = logout;
$("#back").onclick = () => {
  $("#content").replaceChildren();
  showList();
};
$("#print").onclick = () => window.print();
window.addEventListener("pagehide", logout);
