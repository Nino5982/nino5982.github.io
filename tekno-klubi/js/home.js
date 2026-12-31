import { $ } from "./common.js?v=4";
let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
}
const route = location.hash.slice(1);
if (["teacher", "progress", "student"].includes(route))
  location.replace("pages/" + route + ".html");
else if (route === "lessons") location.replace("pages/student.html#lessons");
else if (/^lesson[/][0-9]+$/.test(route))
  location.replace("pages/lesson.html?id=" + route.split("/")[1]);
else home();
