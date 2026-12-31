const $ = (q) => document.querySelector(q);
const page = $("#page");
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
let lessons = starter,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
let done = new Set();
try {
  done = new Set(JSON.parse(localStorage.getItem("tekno.done") || "[]"));
} catch {}
function home() {
  page.replaceChildren($("#home").content.cloneNode(true));
  const video = $("video");
  function animate() {
    $(".art").classList.toggle("paused", paused);
    $("#motion").textContent = paused ? "▶" : "Ⅱ";
    $("#motion").ariaLabel = paused ? "ანიმაციის ჩართვა" : "ანიმაციის შეჩერება";
    if (paused) video.pause();
    else
      video.play().catch(() => {
        if (video.isConnected && !video.error) {
          paused = true;
          animate();
        }
      });
  }
  $("#motion").onclick = () => {
    paused = !paused;
    animate();
  };
  animate();
  cards();
}
function cards() {
  const list = $(".cards");
  const first = lessons.find((r) => !done.has(r[0])) || lessons[0];
  $("#start").href = "#lesson/" + first[0];
  list.innerHTML = lessons
    .map(
      ([id, title, img, mission]) =>
        `<a class="card" href="#lesson/${id}"><div class="cover"><img src="assets/${img}.webp" alt=""><strong>${done.has(id) ? "✓ " : ""}${id.padStart(2, "0")}</strong></div><div class="info"><small>გაკვეთილი ${id} · 60 წთ</small><h3>${esc(title)}</h3><small>${esc(mission)} →</small></div></a>`,
    )
    .join("");
  function arrows() {
    $("#prev").disabled = list.scrollLeft < 2;
    $("#next").disabled =
      list.scrollWidth - list.clientWidth - list.scrollLeft < 3;
  }
  list.onscroll = arrows;
  window.onresize = arrows;
  for (const [id, direction] of [
    ["prev", -1],
    ["next", 1],
  ])
    $("#" + id).onclick = () =>
      list.scrollBy({
        left: direction * (list.firstChild.offsetWidth + 22),
        behavior: paused ? "instant" : "smooth",
      });
  arrows();
}
function panel(content) {
  page.innerHTML =
    '<article class="panel"><a href="#lessons">← გაკვეთილები</a>' +
    content +
    "</article>";
  page.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function lesson(row) {
  const [id, title, img, mission, explain, task, q, right, b, c, homework] =
    row;
  panel(
    `<img src="assets/${img}.webp" alt=""><h1>${esc(title)}</h1><small>გაკვეთილი ${id} · 60 წთ</small><p>${esc(explain)}</p><h3>${esc(mission)}</h3><p>${esc(task)}</p>${id === "1" ? '<label>აკრიფე აქ<input id="practice" inputmode="numeric" maxlength="6" autocomplete="off"></label><div role="status"></div>' : ""}<button class="cta">შეამოწმე ცოდნა →</button>`,
  );
  if (id === "1") {
    $(".cta").disabled = true;
    $("#practice").oninput = (e) => {
      const v = e.target.value;
      $(".cta").disabled = v !== "124";
      $("[role=status]").textContent =
        v === "124"
          ? "სწორია! ახლა კითხვებზე გადადი."
          : v === "123"
            ? "ახლა წაშალე 3 და აკრიფე 4."
            : "საბოლოოდ ველში უნდა ეწეროს 124.";
    };
  }
  const quiz = [[q, right, b, c]];
  if (id === "1")
    quiz.push(
      ["სად დაინახავ აკრეფილ ციფრს?", "ეკრანზე", "დინამიკში", "მაუსზე"],
      [
        "როცა კომპიუტერი 2 + 3-ს ითვლის, რას აკეთებს?",
        "ინფორმაციას ამუშავებს",
        "ხმას იწერს",
        "სურათს ბეჭდავს",
      ],
    );
  $(".cta").onclick = () => ask(0);
  function ask(index) {
    const [question, ...answers] = quiz[index];
    const correct = answers[0];
    const offset = Math.floor(Math.random() * 3);
    answers.push(...answers.splice(0, offset));
    panel(
      `<p>კითხვა ${index + 1} / ${quiz.length}</p><h1>${esc(question)}</h1>${answers.map((a) => '<button class="answer">' + esc(a) + "</button>").join("")}<p role="status" class="note"></p><div id="action"></div>`,
    );
    const buttons = document.querySelectorAll(".answer");
    buttons.forEach(
      (btn, i) =>
        (btn.onclick = () => {
          const ok = answers[i] === correct;
          btn.classList.add(ok ? "good" : "bad");
          $("[role=status]").textContent = ok
            ? "სწორია!"
            : "კიდევ სცადე. დაფიქრდი, რა გააკეთე დავალების დროს.";
          if (!ok) return;
          buttons.forEach((el) => (el.disabled = true));
          const last = index === quiz.length - 1;
          $("#action").innerHTML =
            '<button class="cta">' +
            (last ? "დასრულება ✓" : "შემდეგი კითხვა →") +
            "</button>";
          $(".cta").focus();
          $(".cta").onclick = () => {
            if (!last) return ask(index + 1);
            done.add(id);
            try {
              localStorage.setItem("tekno.done", JSON.stringify([...done]));
            } catch {}
            panel(
              `<h1>ყოჩაღ, გაკვეთილი დაასრულე! ★</h1><h3>სახლში სცადე</h3><p>${esc(homework)}</p><a class="cta" href="#progress">ჩემი პროგრესი →</a>`,
            );
          };
        }),
    );
  }
}
function progress() {
  const count = lessons.filter((r) => done.has(r[0])).length;
  panel(
    `<h1>ჩემი პროგრესი</h1><p>დასრულებულია ${count} / ${lessons.length}</p><progress aria-label="დასრულებული გაკვეთილები" max="${lessons.length}" value="${count}"></progress><p>პროგრესი ინახება მხოლოდ ამ ბრაუზერში.</p>${lessons.map(([id, title]) => `<a class="item" href="#lesson/${id}">${done.has(id) ? "★" : "○"} ${id}. ${esc(title)}</a>`).join("")}`,
  );
}
function teacher() {
  panel(
    '<h1>მასწავლებლის სივრცე</h1><form><label>პაროლი<input type="password" required autocomplete="current-password"></label><label>აირჩიე მასწავლებლის ფაილი TeacherGuide.json<input type="file" accept=".json" required></label><small>ფაილი გაიხსნება მხოლოდ შენს მოწყობილობაზე.</small><div role="alert"></div><button class="cta">შესვლა →</button></form>',
  );
  $("form").onsubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    form.querySelector("button").disabled = true;
    try {
      const lines = await unlock(form.querySelector("input").value, JSON.parse(await form.querySelector("input[type=file]").files[0].text()));
      if (!form.isConnected) return;
      panel(
        `<div class="row"><h3>მასწავლებლის გზამკვლევი</h3><button id="exit">გასვლა</button></div><h1>${esc(lines.shift())}</h1>${lines.map((s, i) => (i % 2 ? "<h3>" + esc(s) + "</h3>" : "<p>" + esc(s) + "</p>")).join("")}<h3>დაკვირვება ამ შეხვედრაზე</h3>${["ასახელებს სამ ნაწილს", "ამოძრავებს მაჩვენებელს", "ასწორებს ციფრს", "ხსნის შეტანასა და გამოტანას"].map((t) => '<label><input type="checkbox"> ' + t + "</label>").join("")}<small>გასვლისას მონიშვნები წაიშლება.</small><button id="print">ბეჭდვა</button><a href="https://docs.google.com/spreadsheets/d/${sheetId}/edit#gid=0" target="_blank" rel="noopener">გაკვეთილების ცხრილი ↗</a>`,
      );
      $("#exit").onclick = teacher;
      $("#print").onclick = () => window.print();
    } catch {
      form.querySelector("[role=alert]").textContent = crypto.subtle
        ? "შეამოწმე პაროლი და ფაილი. სცადე თავიდან."
        : "გამოიყენე HTTPS ან localhost.";
      form.reset();
      form.querySelector("button").disabled = false;
    }
  };
}
function render() {
  const path = location.hash || "#home";
  window.onresize = null;
  document
    .querySelectorAll("nav a")
    .forEach((a) =>
      a.classList.toggle(
        "active",
        a.hash === path ||
          (path.startsWith("#lesson/") && a.hash === "#lessons"),
      ),
    );
  if (path === "#teacher") return teacher();
  if (path === "#progress") return progress();
  const row = lessons.find((r) => path === "#lesson/" + r[0]);
  if (row) return lesson(row);
  if (!$(".hero")) home();
  if (path === "#lessons")
    $("#lessons").scrollIntoView({ behavior: paused ? "instant" : "smooth" });
  else window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
window.addEventListener("pageshow", (event) => {
  if (event.persisted && location.hash === "#teacher") teacher();
});
render();
if (sheetId)
  readSheet()
    .then((rows) => {
      lessons = rows;
      $("#status").textContent = "გაკვეთილები · Google Sheets";
      if ($(".cards")) cards();
      else if (location.hash === "#progress" || $(".hero")) render();
    })
    .catch(() => ($("#status").textContent = "გაკვეთილები · სარეზერვო ვერსია"));
