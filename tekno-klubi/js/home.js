import { $, done, esc, panel } from "./common.js";
import { getLessons, starter } from "./data.js";
let lessons = starter,
  paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
function home() {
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
  $("#start").href = "pages/lesson.html?id=" + first[0];
  list.innerHTML = lessons
    .map(
      ([id, title, img, mission]) =>
        `<a class="card" href="pages/lesson.html?id=${id}"><div class="cover"><img src="assets/${img}.webp" alt=""><strong>${done.has(id) ? "✓ " : ""}${id.padStart(2, "0")}</strong></div><div class="info"><small>გაკვეთილი ${id} · 60 წთ</small><h3>${esc(title)}</h3><small>${esc(mission)} →</small></div></a>`,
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

const route = location.hash.slice(1);
if (route === "teacher" || route === "progress")
  location.replace("pages/" + route + ".html");
else if (/^lesson[/][0-9]+$/.test(route))
  location.replace("pages/lesson.html?id=" + route.split("/")[1]);
else {
  home();
  const syncNav = () =>
    document
      .querySelectorAll("nav a")
      .forEach((a) =>
        a.classList.toggle(
          "active",
          location.hash === "#lessons"
            ? a.hash === "#lessons"
            : a.getAttribute("href") === "index.html",
        ),
      );
  syncNav();
  window.addEventListener("hashchange", syncNav);
  getLessons().then((rows) => {
    lessons = rows;
    cards();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
}
