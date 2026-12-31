import { $, done, esc, panel } from "./common.js?v=4";
import { getLessons, starter } from "./data.js";
function lesson(row) {
  const [id, title, img, mission, explain, task, q, right, b, c, homework] =
    row;
  panel(
    `<img src="../assets/${img}.webp" alt=""><h1>${esc(title)}</h1><small>გაკვეთილი ${id} · 60 წთ</small><p>${esc(explain)}</p><h2 class="mission">${esc(mission)}</h2><p>${esc(task)}</p>${id === "1" ? '<label>აკრიფე აქ<input id="practice" inputmode="numeric" maxlength="6" autocomplete="off"></label><div role="status"></div>' : ""}<button class="cta">შეამოწმე ცოდნა →</button>`,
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
              sessionStorage.setItem(
                "tekno.practice",
                JSON.stringify([...done]),
              );
            } catch {}
            panel(
              `<h1>ყოჩაღ, გაკვეთილი დაასრულე! ★</h1><h3>სახლში სცადე</h3><p>${esc(homework)}</p><a class="cta" href="progress.html">ჩემი პროგრესი →</a>`,
            );
          };
        }),
    );
  }
}

const id = new URLSearchParams(location.search).get("id") || "1";
const rows = await getLessons();
const row = rows.find((r) => r[0] === id);
if (row) lesson(row);
else panel("<h1>გაკვეთილი ვერ მოიძებნა</h1>");
