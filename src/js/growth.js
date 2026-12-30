for (const slider of document.querySelectorAll(".comparison input")) {
  const frame = slider.parentElement;
  const before = frame.querySelector(".view span").textContent;
  function update() {
    frame.style.setProperty("--split", slider.value + "%");
    slider.setAttribute("aria-valuetext", slider.value + "% " + before);
  }
  slider.addEventListener("input", update);
  update();
  slider.hidden = false;
}
