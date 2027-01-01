(() => {
  if (!window.IntersectionObserver || !Element.prototype.animate) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const hover = matchMedia("(any-hover: hover)");

  function sequence(list, animate) {
    const items = Array.from(list.children);
    let animations = [];

    function play() {
      if (reducedMotion.matches || animations.some(a => a.playState === "running")) return;
      animations = animate(items);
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

  function reveal(items) {
    return items.map((item, index) => item.animate([
      { opacity: 0, transform: "translateY(-12px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], {
      duration: 440,
      delay: index * 210,
      easing: "cubic-bezier(.22, 1, .36, 1)",
      fill: "backwards"
    }));
  }

  function travel(items) {
    const numbers = items.map(item => item.querySelector(".step-number"));
    const start = numbers[0].getBoundingClientRect();
    const frames = numbers.flatMap(number => {
      const { left, top } = number.getBoundingClientRect();
      const transform = `translate(${left - start.left}px, ${top - start.top}px)`;
      // Pause at each stop before moving to the next number.
      return [{ transform, opacity: 1 }, { transform, opacity: 1, easing: "ease-in-out" }];
    });
    frames.push({ ...frames.at(-1), opacity: 0 });
    return [cursor.animate(frames, { duration: 3200 })];
  }

  sequence(document.querySelector("#about .feature-list"), reveal);
  const process = document.querySelector("#about .process");
  const cursor = document.createElement("span");
  cursor.className = "step-cursor";
  cursor.setAttribute("aria-hidden", "true");
  process.querySelector(".step-number").append(cursor);
  sequence(process, travel);
  let width = process.clientWidth;
  window.addEventListener("resize", () => {
    if (width === process.clientWidth) return;
    width = process.clientWidth;
    cursor.getAnimations().forEach(a => a.cancel());
  });
})();
