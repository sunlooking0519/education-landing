const deck = document.querySelector('.deck');
const panels = [...deck.querySelectorAll('.slide')];
const controls = deck.querySelector('.deck-controls');
const choices = [...controls.querySelectorAll('[data-index]')];
let index = 0;
function show(next) {
  index = (next + panels.length) % panels.length;
  panels.forEach((item, i) => {
    item.hidden = i !== index;
    choices[i].setAttribute('aria-pressed', String(i === index));
  });
  controls.querySelector('output').textContent = (index + 1) + ' / ' + panels.length;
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
show(0);
controls.hidden = false;
