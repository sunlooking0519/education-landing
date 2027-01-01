const slider = document.querySelector(".curriculum-slider");
const slides = [...slider.querySelectorAll(".curriculum-card")];
const track = slider.querySelector(".results-grid");
const controls = slider.querySelector(".slider-controls");
const announcement = slider.querySelector(".slider-announcement");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let active = 0;
let hovering = false;
let timer;
let gesture;
const dots = slides.map((slide, index) => {
  const dot = document.createElement("button");
  dot.type = "button";
  dot.className = "slider-dot";
  dot.setAttribute("aria-label", slide.querySelector("h3").textContent.trim());
  dot.setAttribute("aria-controls", track.id);
  dot.addEventListener("click", (event) => {
    // Keep keyboard focus for navigation, but let a pointer selection resume after hover.
    if (event.detail > 0) dot.blur();
    showSlide(index, true);
  });
  controls.append(dot);
  return dot;
});

function queueNext() {
  clearTimeout(timer);
  if (!reducedMotion.matches && !hovering && !gesture && !document.hidden && !slider.contains(document.activeElement)) {
    timer = setTimeout(() => showSlide(active + 1), 5000);
  }
}

function showSlide(index, announce = false) {
  active = (index + slides.length) % slides.length;
  if (track.contains(document.activeElement)) dots[active].focus({ preventScroll: true });
  slides.forEach((slide, position) => {
    const selected = position === active;
    slide.inert = !selected;
    slide.setAttribute("aria-hidden", String(!selected));
    dots[position].setAttribute("aria-current", String(selected));
  });
  if (announce) announcement.textContent = `${active + 1} / ${slides.length} · ${slides[active].querySelector("h3").textContent}`;
  queueNext();
}

function moveBy(direction) {
  showSlide(active + direction, true);
}

slider.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    moveBy(event.key === "ArrowLeft" ? -1 : 1);
  }
});
slider.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "mouse") return;
  hovering = true;
  queueNext();
});
slider.addEventListener("pointerleave", () => {
  hovering = false;
  queueNext();
});
slider.addEventListener("focusin", queueNext);
slider.addEventListener("focusout", () => setTimeout(queueNext, 0));
track.addEventListener("dragstart", (event) => event.preventDefault());
track.addEventListener("pointerdown", (event) => {
  if (gesture || !event.isPrimary || event.button !== 0 || event.target.closest("a, button")) return;
  gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
  track.setPointerCapture(event.pointerId);
  slider.classList.add("is-dragging");
  queueNext();
});

function finishGesture(event) {
  if (!gesture || event.pointerId !== gesture.id) return;
  const dx = event.clientX - gesture.x;
  const dy = event.clientY - gesture.y;
  gesture = undefined;
  slider.classList.remove("is-dragging");
  if (event.type === "pointerup" && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    moveBy(dx < 0 ? 1 : -1);
  } else {
    queueNext();
  }
}

track.addEventListener("pointerup", finishGesture);
track.addEventListener("pointercancel", finishGesture);
track.addEventListener("lostpointercapture", finishGesture);
document.addEventListener("visibilitychange", queueNext);
reducedMotion.addEventListener("change", queueNext);

controls.hidden = false;
slider.classList.add("is-ready");
showSlide(active);
