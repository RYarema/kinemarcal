// ===== Configuración de horarios =====
// Día: 0 = domingo ... 6 = sábado. Horas en formato 24 h (hora de Argentina).
const HORARIOS = {
  0: null,
  1: { abre: 9, cierra: 12 },
  2: { abre: 9, cierra: 12 },
  3: { abre: 9, cierra: 12 },
  4: { abre: 9, cierra: 12 },
  5: { abre: 9, cierra: 12 },
  6: { abre: 9, cierra: 12 },
};

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

// Fecha/hora actual en Córdoba, sin depender de la zona horaria del visitante
function ahoraEnCordoba() {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Cordoba',
    weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false,
  }).formatToParts(new Date());

  const get = (t) => partes.find((p) => p.type === t).value;
  const mapaDias = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hora = parseInt(get('hour'), 10) % 24;
  return { dia: mapaDias[get('weekday')], horaDecimal: hora + parseInt(get('minute'), 10) / 60 };
}

function proximaApertura(diaActual, horaActual) {
  for (let i = 0; i < 7; i++) {
    const dia = (diaActual + i) % 7;
    const h = HORARIOS[dia];
    if (!h) continue;
    if (i === 0 && horaActual >= h.abre) continue;
    const cuando = i === 0 ? 'hoy' : i === 1 ? 'mañana' : `el ${DIAS[dia]}`;
    return `Abre ${cuando} a las ${h.abre}:00`;
  }
  return '';
}

function actualizarEstado() {
  const { dia, horaDecimal } = ahoraEnCordoba();
  const h = HORARIOS[dia];
  const abierto = !!h && horaDecimal >= h.abre && horaDecimal < h.cierra;

  const estado = document.getElementById('openStatus');
  const texto = estado.querySelector('.hero__status-text');
  estado.classList.toggle('is-open', abierto);
  estado.classList.toggle('is-closed', !abierto);
  texto.textContent = abierto
    ? `Abierto ahora · cierra a las ${h.cierra}:00`
    : `Cerrado · ${proximaApertura(dia, horaDecimal)}`;

  document.querySelectorAll('#hoursTable tr').forEach((tr) => {
    tr.classList.toggle('is-today', Number(tr.dataset.day) === dia);
  });
}

// ===== Header con fondo al hacer scroll =====
const header = document.getElementById('header');
const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
window.addEventListener('scroll', onScroll, { passive: true });

// ===== Menú móvil =====
const toggle = document.getElementById('navToggle');
const nav = document.getElementById('nav');

function setMenu(abierto) {
  nav.classList.toggle('is-open', abierto);
  header.classList.toggle('menu-open', abierto);
  toggle.setAttribute('aria-expanded', String(abierto));
  toggle.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
}

toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

// ===== Animación de aparición =====
const observer = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) {
      e.target.classList.add('is-visible');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// ===== Inicio =====
document.getElementById('year').textContent = new Date().getFullYear();
onScroll();
actualizarEstado();
setInterval(actualizarEstado, 60 * 1000);
