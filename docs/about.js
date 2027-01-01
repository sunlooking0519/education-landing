(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const hover = matchMedia("(any-hover: hover)");

  function sequence(list, interval) {
    const items = Array.from(list.children);
    let animations = [];

    function play() {
      if (reducedMotion.matches || animations.some(a => a.playState === "running")) return;
      animations = items.map((item, index) => item.animate([
        { opacity: 0, transform: "translateY(-12px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], {
        duration: 440,
        delay: index * interval,
        easing: "cubic-bezier(.22, 1, .36, 1)",
        fill: "backwards"
      }));
    }

    // Observe the copy separately from its photo on narrow screens.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      play();
    }, { threshold: 0.12 });
    observer.observe(list);

    const trigger = list.closest(".teaching") || list;
    trigger.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && hover.matches) play();
    });
    reducedMotion.addEventListener("change", () => {
      if (reducedMotion.matches) animations.forEach(animation => animation.cancel());
    });
  }

  sequence(document.querySelector("#about .feature-list"), 210);
  sequence(document.querySelector("#about .process"), 150);
})();
