// Navegación optimizada para mando a distancia y teclado.
const body = document.body;
const cards = Array.from(document.querySelectorAll('.card'));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function shouldPlayIntro() {
  const forced = new URLSearchParams(location.search).get('intro');
  if (forced === '1') return true;
  if (forced === '0') return false;

  // Conserva la integración opcional con el servidor; si no existe, no bloquea la web.
  try {
    const response = await fetch('/api/intro', { cache: 'no-store' });
    if (!response.ok) return false;
    const data = await response.json();
    return data.play === true;
  } catch {
    return false;
  }
}

async function playIntro() {
  const intro = document.getElementById('intro');
  const lockup = intro.querySelector('.intro-lockup');
  const glow = intro.querySelector('.intro-glow');
  const rule = intro.querySelector('.intro-rule');
  const tagline = intro.querySelector('.intro-tagline');
  body.classList.add('intro');

  await Promise.all([
    lockup.animate([
      { opacity: 0, transform: 'translateY(28px) scale(.92)', filter: 'blur(10px)' },
      { opacity: 1, transform: 'translateY(0) scale(1)', filter: 'blur(0)' }
    ], { duration: 1050, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).finished,
    glow.animate([
      { opacity: 0, transform: 'scale(.7)' },
      { opacity: 1, transform: 'scale(1.12)' }
    ], { duration: 1300, easing: 'ease-out', fill: 'forwards' }).finished
  ]);

  await Promise.all([
    rule.animate([
      { width: '0px', opacity: .3 },
      { width: 'min(42vw, 340px)', opacity: 1 }
    ], { duration: 650, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished,
    tagline.animate([
      { opacity: 0, transform: 'translateY(7px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 600, delay: 180, easing: 'ease-out', fill: 'forwards' }).finished
  ]);

  await wait(650);
  await intro.animate([
    { opacity: 1, transform: 'scale(1)' },
    { opacity: 0, transform: 'scale(1.025)' }
  ], { duration: 700, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished;
}

function focusCard(index) {
  if (!cards.length) return;
  const safeIndex = (index + cards.length) % cards.length;
  cards[safeIndex].focus();
  cards[safeIndex].scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
}

document.addEventListener('keydown', (event) => {
  if (!body.classList.contains('ready')) return;

  const key = event.key;
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) return;
  event.preventDefault();

  const current = cards.indexOf(document.activeElement);
  if (key === 'Home') return focusCard(0);
  if (key === 'End') return focusCard(cards.length - 1);

  // En el carrusel horizontal, izquierda/derecha recorren las aplicaciones.
  const direction = (key === 'ArrowLeft' || key === 'ArrowUp') ? -1 : 1;
  focusCard(current < 0 ? 0 : current + direction);
});

async function main() {
  if (await shouldPlayIntro()) {
    await playIntro();
    body.classList.add('ready');
    body.classList.remove('intro');
    await wait(cards.length * 160 + 500);
  } else {
    body.classList.add('ready', 'instant');
  }
  focusCard(0);
}

main();
