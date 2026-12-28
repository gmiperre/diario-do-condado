import { loadState, saveState } from './state.js';
import { closeModal, showGlobalAlert } from './components.js';
import { icon } from './icons.js';
import { renderTodayView } from './views/today.js';
import { renderAgendaView } from './views/agenda.js';
import { renderCuidadosView } from './views/cuidados.js';
import { renderEnxovalView } from './views/enxoval.js';
import { renderBebeView } from './views/bebe.js';
import { renderSettingsView } from './views/settings.js';
import { renderConsultaView } from './views/consulta.js';
import { renderMemoriasView } from './views/memorias.js';

const ROUTES = [
  { id: 'today', label: 'Hoje', icon: 'home' },
  { id: 'agenda', label: 'Agenda', icon: 'calendar' },
  { id: 'cuidados', label: 'Cuidados', icon: 'heart' },
  { id: 'enxoval', label: 'Enxoval', icon: 'basket' },
  { id: 'bebe', label: 'Bebê', icon: 'moon' },
  { id: 'memorias', label: 'Memórias', icon: 'sparkle' },
  { id: 'dados', label: 'Dados', icon: 'gear' },
  { id: 'consulta', label: 'Preparar consulta', icon: 'note', nav: false },
];

let currentRoute = 'today';
const loaded = loadState();
let appState = loaded.state;
if (!loaded.ok) showGlobalAlert(loaded.error, 'error');

const rootEl = document.getElementById('view-root');

export function getState() {
  return appState;
}

function updateState(mutator) {
  const clone = structuredClone(appState);
  mutator(clone);
  const res = saveState(clone);
  if (!res.ok) {
    showGlobalAlert(res.error, 'error');
    return false;
  }
  showGlobalAlert('');
  appState = clone;
  render();
  return true;
}

function replaceState(nextState) {
  const res = saveState(nextState);
  if (!res.ok) {
    showGlobalAlert(res.error, 'error');
    return false;
  }
  showGlobalAlert('');
  appState = nextState;
  render();
  return true;
}

function navigate(route, section) {
  if (route !== currentRoute) section = section || undefined;
  currentRoute = route;
  if (section) pendingSection = { route, section };
  render();
  const main = document.getElementById('app-main');
  main?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

let pendingSection = null;

function consumeSection(route) {
  if (pendingSection && pendingSection.route === route) {
    const s = pendingSection.section;
    pendingSection = null;
    return s;
  }
  return undefined;
}

function buildNav() {
  const nav = document.getElementById('main-nav');
  nav.innerHTML = ROUTES.filter((r) => r.nav !== false).map(
    (r) => `<button type="button" class="nav-btn" data-route="${r.id}">${icon(r.icon)}<span>${r.label}</span></button>`
  ).join('');
  nav.querySelectorAll('[data-route]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.route)));

  const bottom = document.getElementById('bottom-nav');
  const bottomRoutes = ROUTES.filter((r) => r.id !== 'dados' && r.nav !== false);
  bottom.style.gridTemplateColumns = `repeat(${bottomRoutes.length}, 1fr)`;
  bottom.innerHTML = bottomRoutes
    .map((r) => `<button type="button" data-route="${r.id}">${icon(r.icon)}<span>${r.label}</span></button>`)
    .join('');
  bottom.querySelectorAll('[data-route]').forEach((b) => b.addEventListener('click', () => navigate(b.dataset.route)));
}

function syncNav() {
  document.querySelectorAll('#main-nav [data-route], #bottom-nav [data-route]').forEach((btn) => {
    const active = btn.dataset.route === currentRoute;
    btn.classList.toggle('active', active);
    if (active) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });
}

function render() {
  syncNav();
  const ctx = { state: appState, navigate, updateState, replaceState, section: undefined };
  switch (currentRoute) {
    case 'today':
      renderTodayView(rootEl, ctx);
      break;
    case 'agenda':
      ctx.section = consumeSection('agenda');
      renderAgendaView(rootEl, ctx);
      break;
    case 'cuidados':
      ctx.section = consumeSection('cuidados');
      renderCuidadosView(rootEl, ctx);
      break;
    case 'enxoval':
      renderEnxovalView(rootEl, ctx);
      break;
    case 'bebe':
      ctx.section = consumeSection('bebe');
      renderBebeView(rootEl, ctx);
      break;
    case 'memorias':
      renderMemoriasView(rootEl, ctx);
      break;
    case 'consulta':
      renderConsultaView(rootEl, ctx);
      break;
    case 'dados':
      renderSettingsView(rootEl, ctx);
      break;
    default:
      renderTodayView(rootEl, ctx);
  }
}

buildNav();

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal-root').addEventListener('click', (e) => {
  if (e.target.id === 'modal-root') closeModal();
});

document.addEventListener('keydown', (e) => {
  const dialog = document.getElementById('modal-root');
  const open = dialog && !dialog.classList.contains('hidden');
  if (e.key === 'Escape' && open) {
    e.preventDefault();
    closeModal();
    return;
  }
  if (e.key === 'Tab' && open) {
    const controls = [...dialog.querySelectorAll('button,input,select,textarea,a[href]')].filter((el) => !el.disabled && el.getClientRects().length);
    if (!controls.length) return;
    if (e.shiftKey && document.activeElement === controls[0]) {
      e.preventDefault();
      controls.at(-1)?.focus();
    } else if (!e.shiftKey && document.activeElement === controls.at(-1)) {
      e.preventDefault();
      controls[0]?.focus();
    }
  }
});

// Mantém a idade gestacional e os "há X" coerentes ao voltar para a aba.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) render();
});
function scheduleMidnightRefresh() {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
  setTimeout(() => {
    render();
    scheduleMidnightRefresh();
  }, next.getTime() - now.getTime());
}
scheduleMidnightRefresh();

render();

window.__diario = { getState, navigate, updateState, render };
