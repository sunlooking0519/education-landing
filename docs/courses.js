const deck = document.querySelector('.deck');
const panels = [...deck.querySelectorAll('.slide')];
const controls = deck.querySelector('.deck-controls');
const choices = [...controls.querySelectorAll('[data-index]')];
const autoplay = controls.querySelector('.autoplay');
const output = controls.querySelector('output');
const slides = panels[0].parentElement;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = reducedMotion.matches;
let visible = false;
let timer;
let index = 0;

function schedule() {
  clearTimeout(timer);
  if (paused || !visible || document.hidden || slides.contains(document.activeElement)) return;
  timer = setTimeout(() => show(index + 1), 5000);
}

function setPaused(value) {
  paused = value;
  autoplay.textContent = paused ? '▶' : 'Ⅱ';
  autoplay.setAttribute('aria-label', paused ? '교육과정 자동 재생 시작' : '교육과정 자동 재생 일시정지');
  autoplay.title = autoplay.getAttribute('aria-label');
  slides.setAttribute('aria-live', paused ? 'polite' : 'off');
  output.setAttribute('aria-live', paused ? 'polite' : 'off');
  schedule();
}

autoplay.addEventListener('click', () => setPaused(!paused));
reducedMotion.addEventListener('change', event => setPaused(event.matches));
document.addEventListener('visibilitychange', schedule);
slides.addEventListener('focusin', schedule);
slides.addEventListener('focusout', () => queueMicrotask(schedule));
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  schedule();
}).observe(slides);

function show(next) {
  const direction = Math.sign(next - index);
  index = (next + panels.length) % panels.length;
  panels.forEach((item, i) => {
    item.hidden = i !== index;
    choices[i].setAttribute('aria-pressed', String(i === index));
  });
  if (direction && !reducedMotion.matches) {
    panels[index].animate([
      { opacity: 0.5, transform: 'translateX(' + direction * 14 + 'px)' },
      { opacity: 1, transform: 'translateX(0)' }
    ], { duration: 300, easing: 'ease-out' });
  }
  output.textContent = (index + 1) + ' / ' + panels.length;
  schedule();
}
choices.forEach((button,i) => button.onclick = () => show(i));
controls.querySelector('.prev').onclick = () => show(index - 1);
controls.querySelector('.next').onclick = () => show(index + 1);
controls.addEventListener('keydown', e => {
  if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
  e.preventDefault();
  show(index + (e.key === 'ArrowRight' ? 1 : -1));
  choices[index].focus({preventScroll:true});
});
let start;
deck.addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
deck.addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx) > Math.max(55, Math.abs(dy)*1.6)) show(index + (dx < 0 ? 1 : -1));
  start = null;
});
setPaused(paused);
show(0);
controls.hidden = false;
