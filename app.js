import { parseNames } from './card.js';

const LOCK_MS = 700;
const stage = document.querySelector('#stage');
const scenes = [...stage.querySelectorAll('.scene')];
const envelope = document.querySelector('#envelope');
let current = 0;
let lockedUntil = 0;

const locked = () => Date.now() < lockedUntil;

function showScene(index) {
  current = index;
  lockedUntil = Date.now() + LOCK_MS;
  scenes.forEach((scene, i) => { scene.hidden = i !== index; });
  if (index === 0) envelope.classList.remove('open');
  scenes[index].querySelector('button').focus({ preventScroll: true });
}

function render() {
  const { to, from } = parseNames(location.hash);
  document.querySelector('#envelope-to').textContent = to ? `To. ${to}` : '소중한 당신에게';
  const fromLine = document.querySelector('#from');
  fromLine.textContent = `From. ${from}`;
  fromLine.hidden = !from;
  showScene(0);
  lockedUntil = 0;
}

envelope.addEventListener('click', () => {
  if (locked()) return;
  lockedUntil = Date.now() + LOCK_MS;
  envelope.classList.add('open');
  setTimeout(() => showScene(1), 500);
});

stage.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (button && !button.classList.contains('next')) return;
  if (locked() || current === 0 || current === scenes.length - 1) return;
  showScene(current + 1);
});

document.querySelector('#restart').addEventListener('click', () => {
  if (!locked()) showScene(0);
});

const snow = document.querySelector('#snow');
for (let i = 0; i < 40; i++) {
  const flake = document.createElement('i');
  const size = 2 + Math.random() * 4;
  flake.style.cssText = `left:${Math.random() * 100}%;width:${size}px;height:${size}px;opacity:${0.3 + Math.random() * 0.6};animation-duration:${6 + Math.random() * 8}s;animation-delay:-${Math.random() * 14}s`;
  snow.append(flake);
}

window.addEventListener('hashchange', render);
render();
