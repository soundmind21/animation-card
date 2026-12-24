import { cleanName, parseNames, buildShareUrl, shareLink } from './card.js';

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
  document.querySelector('#share-dialog').close();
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

const dialog = document.querySelector('#share-dialog');
const form = document.querySelector('#share-form');
const status = document.querySelector('#share-status');
const urlField = document.querySelector('#share-url');
const MESSAGES = { shared: '카드를 보냈어요', copied: '링크를 복사했어요', cancelled: '', manual: '아래 링크를 길게 눌러 복사해 주세요' };

document.querySelector('#share-open').addEventListener('click', () => {
  if (locked()) return;
  form.reset();
  status.textContent = '';
  urlField.hidden = true;
  dialog.showModal();
});
document.querySelector('#share-close').addEventListener('click', () => dialog.close());

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const names = { to: cleanName(form.elements.to.value), from: cleanName(form.elements.from.value) };
  if (!names.to || !names.from) {
    status.textContent = '두 사람의 이름을 모두 적어 주세요';
    return;
  }
  const url = buildShareUrl(location.href, names);
  const submit = form.querySelector('[type=submit]');
  if (submit.disabled) return;
  submit.disabled = true;
  const result = await shareLink(url, navigator).finally(() => { submit.disabled = false; });
  status.textContent = MESSAGES[result];
  urlField.value = url;
  urlField.hidden = result !== 'manual';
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
