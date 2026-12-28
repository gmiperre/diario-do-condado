(function () {
const __m = {};
__m['js/calculations.js'] = (function () {
/* Cálculos e formatação — sem dependências externas. */

function todayLocalISO() {
  const now = new Date();
  return isoFromDate(now);
}

function isoFromDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseLocalDate(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
  return dt;
}

function addDaysISO(iso, n) {
  const d = parseLocalDate(iso);
  if (!d) return iso;
  return isoFromDate(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

function diffCalendarDays(fromISO, toISO) {
  const a = parseLocalDate(fromISO);
  const b = parseLocalDate(toISO);
  if (!a || !b) return null;
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}

function calculateGestationalAge(ref, todayISO = todayLocalISO()) {
  if (!ref) return null;
  const delta = diffCalendarDays(ref.date, todayISO);
  if (delta === null || delta < 0) return null;
  const totalDays = ref.weeks * 7 + ref.days + delta;
  return { weeks: Math.floor(totalDays / 7), days: totalDays % 7, totalDays };
}

function plural(n, one, many) {
  return `${n} ${Number(n) === 1 ? one : many}`;
}

function formatDateBR(iso) {
  const dt = parseLocalDate(iso);
  return dt ? dt.toLocaleDateString('pt-BR') : 'Sem data';
}

function formatDateShort(iso) {
  const dt = parseLocalDate(iso);
  return dt ? dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '—';
}

function formatWeekday(iso) {
  const dt = parseLocalDate(iso);
  return dt ? dt.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '') : '';
}

function formatRelativeDay(iso, todayISO = todayLocalISO()) {
  const delta = diffCalendarDays(iso, todayISO);
  if (delta === null) return formatDateBR(iso);
  if (delta === 0) return 'hoje';
  if (delta === 1) return 'ontem';
  if (delta > 1 && delta < 7) return `há ${delta} dias`;
  if (delta < 0 && delta > -30) return `em ${-delta} dias`;
  return formatDateBR(iso);
}

function formatBRL(cents) {
  if (cents === null || cents === undefined || Number.isNaN(cents)) return '—';
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function parseBRLToCents(str) {
  const clean = String(str ?? '').trim();
  if (!clean) return { empty: true, cents: null };
  const raw = clean.replace(/\s|R\$/gi, '');
  let normalized;
  if (/^\d+(?:[.,]\d{1,2})?$/.test(raw)) normalized = raw.replace(',', '.');
  else if (/^\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?$/.test(raw)) normalized = raw.replace(/\./g, '').replace(',', '.');
  else return { empty: false, invalid: true, cents: null };
  const [whole, fraction = ''] = normalized.split('.');
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? { empty: false, invalid: false, cents } : { empty: false, invalid: true, cents: null };
}

function isValidHttpUrl(str) {
  if (!str) return false;
  try {
    const u = new URL(str.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function nowTimeHM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function timeToMinutes(hm) {
  if (!/^\d{2}:\d{2}$/.test(hm || '')) return null;
  const [h, m] = hm.split(':').map(Number);
  return h * 60 + m;
}

function formatDuration(minutes) {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes) || minutes < 0) return '—';
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h${String(m).padStart(2, '0')}`;
}

function formatSince(minutes) {
  if (minutes === null || minutes === undefined || Number.isNaN(minutes)) return '—';
  if (minutes < 1) return 'agora';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
}

function calculateSleepDurationMinutes(startDate, startTime, endDate, endTime) {
  const s = new Date(`${startDate}T${startTime}:00`);
  const e = new Date(`${endDate}T${endTime}:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return null;
  return Math.round((e.getTime() - s.getTime()) / 60000);
}

function litersLabel(ml) {
  return `${(ml / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 2 })} L`;
}

/* ---------------- enxoval ---------------- */

function isDiaperItem(item) {
  const t = `${item.category || ''} ${item.subcategory || ''} ${item.name || ''}`.toLowerCase();
  return t.includes('fralda');
}

function getItemQuantities(item) {
  const purchases = Array.isArray(item.purchases) ? item.purchases : [];
  const boughtQty = purchases.reduce((acc, p) => acc + (Number.isInteger(p.qty) ? p.qty : 0), 0);
  const giftedQty = Number.isInteger(item.giftedQty) ? item.giftedQty : 0;
  const plannedQty = Number.isInteger(item.plannedQty) ? item.plannedQty : 0;
  const ownedQty = boughtQty + giftedQty;
  return {
    plannedQty,
    boughtQty,
    giftedQty,
    ownedQty,
    missingQty: Math.max(0, plannedQty - ownedQty),
    metQty: Math.min(plannedQty, ownedQty),
    pct: plannedQty === 0 ? 100 : Math.min(100, Math.round((ownedQty / plannedQty) * 100)),
  };
}

function getOfferMetrics(offer) {
  const hasPrice = Number.isInteger(offer.packagePriceCents) && offer.packagePriceCents >= 0;
  const hasUnits = Number.isInteger(offer.unitsPerPackage) && offer.unitsPerPackage > 0;
  const hasShipping = Number.isInteger(offer.shippingCents) && offer.shippingCents >= 0;
  if (!hasPrice || !hasUnits || !hasShipping) {
    return { comparable: false, totalWithShippingCents: null, unitPriceRawCents: null };
  }
  const totalWithShippingCents = offer.packagePriceCents + offer.shippingCents;
  return { comparable: true, totalWithShippingCents, unitPriceRawCents: totalWithShippingCents / offer.unitsPerPackage };
}

function canSelectOfferForBudget(item, offer) {
  const metrics = getOfferMetrics(offer);
  if (!metrics.comparable) return { ok: false, reason: 'Frete ou dados da oferta desconhecidos.' };
  if (isDiaperItem(item)) {
    const itemSize = (item.size || '').trim().toUpperCase();
    const offerSize = (offer.diaperSize || '').trim().toUpperCase();
    if (!itemSize || !offerSize || itemSize !== offerSize) return { ok: false, reason: 'Tamanho da fralda incompatível com o item.' };
    if (!offer.reviewConfirmed) return { ok: false, reason: 'Exige conferência explícita (tamanho, unidades, preço e frete).' };
  }
  return { ok: true, reason: '' };
}

function getItemEstimate(item) {
  const { missingQty } = getItemQuantities(item);
  if (missingQty === 0) return { status: 'ok', cents: 0, source: 'none', packagesNeeded: 0, note: '' };
  if (item.selectedOfferId) {
    const offer = (item.offers || []).find((o) => o.id === item.selectedOfferId);
    if (offer && canSelectOfferForBudget(item, offer).ok) {
      const m = getOfferMetrics(offer);
      const packagesNeeded = Math.ceil(missingQty / offer.unitsPerPackage);
      return {
        status: 'ok',
        cents: m.totalWithShippingCents * packagesNeeded,
        source: 'offer',
        packagesNeeded,
        note: packagesNeeded > 1 && offer.shippingCents > 0 ? `Frete de 1 pacote repetido ${packagesNeeded}×.` : '',
      };
    }
  }
  if (Number.isInteger(item.estimatedUnitCents) && item.estimatedUnitCents >= 0) {
    return { status: 'ok', cents: missingQty * item.estimatedUnitCents, source: 'manual', packagesNeeded: 0, note: '' };
  }
  return { status: 'to_quote', cents: null, source: 'none', packagesNeeded: 0, note: '' };
}

function computeBudget(state, scope = 'Antes do parto') {
  let paidCents = 0;
  let openInstallmentsCents = 0;
  let unknownPurchaseCount = 0;
  let estimateCents = 0;
  let toQuoteCount = 0;
  const installmentsByMonth = {};
  const today = todayLocalISO();

  for (const item of state.enxovalItems) {
    for (const p of item.purchases || []) {
      if (p.mode === 'parcelado') {
        for (const inst of p.installments || []) {
          if (inst.paid) paidCents += inst.amountCents;
          else {
            openInstallmentsCents += inst.amountCents;
            const monthKey = (inst.dueDate || '').slice(0, 7) || 'sem-data';
            installmentsByMonth[monthKey] ||= { totalCents: 0, rows: [] };
            installmentsByMonth[monthKey].totalCents += inst.amountCents;
            installmentsByMonth[monthKey].rows.push({
              itemId: item.id, itemName: item.name, purchaseId: p.id, installmentId: inst.id,
              amountCents: inst.amountCents, dueDate: inst.dueDate, overdue: inst.dueDate ? inst.dueDate < today : false,
            });
          }
        }
      } else if (Number.isInteger(p.totalCents) && p.totalCents >= 0) {
        paidCents += p.totalCents;
      } else if (!p.qtyOnly) {
        unknownPurchaseCount += 1;
      }
    }
    const inScope = scope === 'Todo o enxoval' || item.priority === 'Antes do parto';
    if (inScope) {
      const est = getItemEstimate(item);
      if (est.status === 'to_quote') toQuoteCount += 1;
      else estimateCents += est.cents;
    }
  }

  const forecastCents = paidCents + openInstallmentsCents + estimateCents;
  const capCents = state.budgetCapCents;
  return {
    paidCents, openInstallmentsCents, estimateCents, forecastCents,
    isPartial: toQuoteCount > 0 || unknownPurchaseCount > 0,
    toQuoteCount, unknownPurchaseCount, capCents,
    diffFromCapCents: capCents !== null ? forecastCents - capCents : null,
    installmentsByMonth,
  };
}

function enxovalProgress(state) {
  let planned = 0, owned = 0, missing = 0, done = 0;
  for (const item of state.enxovalItems) {
    const q = getItemQuantities(item);
    planned += q.plannedQty;
    owned += q.metQty;
    missing += q.missingQty;
    if (q.missingQty === 0) done += 1;
  }
  return { planned, owned, missing, done, items: state.enxovalItems.length, pct: planned === 0 ? 0 : Math.round((owned / planned) * 100) };
}

/* ---------------- rotina do bebê ---------------- */

const ROUTINE_KINDS = {
  mamada: { label: 'Mamada', icon: 'bottle', tone: 'mamada' },
  troca: { label: 'Troca', icon: 'diaper', tone: 'troca' },
  sono: { label: 'Sono', icon: 'moon', tone: 'sono' },
  banho: { label: 'Banho', icon: 'bath', tone: 'banho' },
  anotacao: { label: 'Anotação', icon: 'note', tone: 'anotacao' },
};

function routineLabel(kind) {
  return ROUTINE_KINDS[kind]?.label || 'Registro';
}

function sleepMinutesOf(log) {
  if (log.kind !== 'sono') return null;
  const endDate = log.endDate || log.date;
  const endTime = log.endTime || '';
  if (!endTime) return null;
  const d = calculateSleepDurationMinutes(log.date, log.time, endDate, endTime);
  return d !== null && d >= 0 ? d : null;
}

function logsForDay(logs, dayISO) {
  return logs.filter((l) => l.date === dayISO).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
}

function routineDaySummary(logs, dayISO, now = new Date()) {
  const dayLogs = logsForDay(logs, dayISO);
  const mamadas = dayLogs.filter((l) => l.kind === 'mamada');
  const trocas = dayLogs.filter((l) => l.kind === 'troca');
  const sonos = dayLogs.filter((l) => l.kind === 'sono');
  const banhos = dayLogs.filter((l) => l.kind === 'banho');

  const mamadaTimes = mamadas.map((l) => timeToMinutes(l.time)).filter((v) => v !== null).sort((a, b) => a - b);
  const gaps = mamadaTimes.slice(1).map((t, i) => t - mamadaTimes[i]).filter((g) => g > 0);
  const avgGap = gaps.length ? Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length) : null;

  const sleepDurations = sonos.map(sleepMinutesOf).filter((v) => v !== null);
  const totalSleep = sleepDurations.reduce((a, b) => a + b, 0);

  const nowMin = now.getHours() * 60 + now.getMinutes();
  const isToday = dayISO === isoFromDate(now);
  const pastMamadas = mamadaTimes.filter((t) => !isToday || t <= nowMin);
  const lastMamada = pastMamadas.length ? pastMamadas[pastMamadas.length - 1] : null;
  const sinceLastMamada = isToday && lastMamada !== null ? Math.max(0, nowMin - lastMamada) : null;

  return {
    logs: dayLogs,
    mamadas: {
      count: mamadas.length,
      totalMl: mamadas.reduce((a, l) => a + (Number.isInteger(l.volumeMl) ? l.volumeMl : 0), 0),
      avgGap,
      lastTime: mamadas.length ? mamadas[mamadas.length - 1].time : null,
      sinceLast: sinceLastMamada,
      methods: mamadas.reduce((acc, l) => { const k = l.method || 'Não informado'; acc[k] = (acc[k] || 0) + 1; return acc; }, {}),
    },
    trocas: {
      count: trocas.length,
      xixi: trocas.filter((l) => (l.diaper || '').includes('Xixi')).length,
      coco: trocas.filter((l) => (l.diaper || '').includes('Cocô')).length,
      lastTime: trocas.length ? trocas[trocas.length - 1].time : null,
    },
    sono: {
      count: sonos.length,
      total: totalSleep,
      longest: sleepDurations.length ? Math.max(...sleepDurations) : null,
      last: sonos.length ? sonos[sonos.length - 1] : null,
    },
    banhos: { count: banhos.length, lastTime: banhos.length ? banhos[banhos.length - 1].time : null },
    notas: dayLogs.filter((l) => l.kind === 'anotacao').length,
  };
}

function routineRangeSeries(logs, endISO, days = 7) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = addDaysISO(endISO, -i);
    const s = routineDaySummary(logs, day);
    out.push({
      day,
      label: formatWeekday(day).slice(0, 3),
      mamadas: s.mamadas.count,
      trocas: s.trocas.count,
      sonoMin: s.sono.total,
      ml: s.mamadas.totalMl,
    });
  }
  return out;
}

function lastBathDaysAgo(logs, todayISO) {
  const baths = logs.filter((l) => l.kind === 'banho').map((l) => l.date).sort();
  if (!baths.length) return null;
  return diffCalendarDays(baths[baths.length - 1], todayISO);
}

/* ---------------- cuidado da mãe ---------------- */

function careDay(state, dayISO) {
  return state.careDays?.[dayISO] || { water: [], sleepMinutes: null, symptoms: [] };
}

function waterTotalMl(care) {
  return (care.water || []).reduce((a, w) => a + (Number.isInteger(w.ml) ? w.ml : 0), 0);
}

function careRange(state, endISO, days = 7) {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = addDaysISO(endISO, -i);
    const c = careDay(state, day);
    out.push({
      day,
      label: formatWeekday(day).slice(0, 3),
      water: waterTotalMl(c),
      sleep: Number.isInteger(c.sleepMinutes) ? c.sleepMinutes : null,
      symptoms: (c.symptoms || []).length,
    });
  }
  return out;
}

function symptomCounts(state, days = 7, endISO = todayLocalISO()) {
  const counts = {};
  const from = addDaysISO(endISO, -(days - 1));
  for (const [day, c] of Object.entries(state.careDays || {})) {
    if (day < from || day > endISO) continue;
    for (const s of c.symptoms || []) counts[s.label] = (counts[s.label] || 0) + 1;
  }
  return counts;
}

/* ---------------- glicose ---------------- */

const GLUCOSE_CONTEXTS = ['Jejum', 'Antes da refeição', '1h após a refeição', '2h após a refeição', 'Aleatória'];

function glucoseSeries(readings, limit = 30) {
  const sorted = [...readings]
    .filter((r) => Number.isFinite(r.value) && r.value > 0)
    .sort((a, b) => `${a.date}${a.time || ''}`.localeCompare(`${b.date}${b.time || ''}`));
  return limit ? sorted.slice(-limit) : sorted;
}

function glucoseStats(readings) {
  const vals = readings.map((r) => r.value);
  if (!vals.length) return { count: 0, avg: null, min: null, max: null, last: null };
  return {
    count: vals.length,
    avg: Math.round(vals.reduce((a, b) => a + b, 0) / vals.length),
    min: Math.min(...vals),
    max: Math.max(...vals),
    last: readings[readings.length - 1],
  };
}

/* ---------------- vacinas ---------------- */

function vaccineSummary(vaccines, todayISO = todayLocalISO()) {
  const applied = vaccines.filter((v) => v.date && v.date <= todayISO);
  const planned = vaccines.filter((v) => v.date && v.date > todayISO).sort((a, b) => a.date.localeCompare(b.date));
  const undated = vaccines.filter((v) => !v.date);
  return { applied, planned, undated, next: planned[0] || null, total: vaccines.length };
}

/* ---------------- contrações ---------------- */

function contractionEnd(c) {
  if (!c.endTime) return null;
  const end = new Date(`${c.endDate || c.date}T${c.endTime}:00`);
  return Number.isNaN(end.getTime()) ? null : end;
}

function contractionStart(c) {
  const d = new Date(`${c.date}T${c.time}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
}

function contractionStats(list, now = new Date()) {
  const items = list
    .map((c) => ({ ...c, startAt: contractionStart(c), endAt: contractionEnd(c) }))
    .filter((c) => c.startAt)
    .sort((a, b) => a.startAt - b.startAt);
  const open = items.find((c) => !c.endAt) || null;
  const done = items.filter((c) => c.endAt);
  const durations = done.map((c) => Math.max(0, Math.round((c.endAt - c.startAt) / 1000)));
  const starts = items.map((c) => c.startAt);
  const intervals = [];
  for (let i = 1; i < starts.length; i++) {
    const gap = Math.round((starts[i] - starts[i - 1]) / 1000);
    if (gap > 0 && gap <= 7200) intervals.push(gap);
  }
  const hourAgo = new Date(now.getTime() - 3600 * 1000);
  const lastHour = items.filter((c) => c.startAt >= hourAgo);
  const avg = (arr) => (arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null);
  const lastSix = durations.slice(-6);
  const lastFive = intervals.slice(-5);
  return {
    items, open, done,
    count: items.length,
    countLastHour: lastHour.length,
    lastHour,
    avgDuration: avg(lastSix),
    avgInterval: avg(lastFive),
    lastInterval: intervals.length ? intervals[intervals.length - 1] : null,
    last: done[done.length - 1] || null,
    durations,
    intervals,
  };
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h${String(m % 60).padStart(2, '0')}`;
  }
  return `${m}min${sec ? ` ${String(sec).padStart(2, '0')}s` : ''}`;
}

/* ---------------- estoque de fraldas ---------------- */

const DIAPER_SIZES = ['RN', 'P', 'M', 'G'];

function diaperStockSummary(state, todayISO = todayLocalISO()) {
  const stock = state.diaperStock || { currentSize: 'RN', sizes: {} };
  const size = stock.currentSize || 'RN';
  const entry = stock.sizes?.[size] || { initial: 0, baseline: null };
  const baseline = entry.baseline || '';
  const used = state.routineLogs.filter((l) => {
    if (l.kind !== 'troca') return false;
    if ((l.diaper || '') === 'Seca') return false;
    return `${l.date}T${l.time || '00:00'}` > baseline;
  }).length;
  const remaining = Math.max(0, (entry.initial || 0) - used);

  let total = 0;
  let daysWithData = 0;
  for (let i = 0; i < 7; i++) {
    const day = addDaysISO(todayISO, -i);
    const logs = state.routineLogs.filter((l) => l.date === day);
    if (!logs.length) continue;
    daysWithData += 1;
    total += logs.filter((l) => l.kind === 'troca' && (l.diaper || '') !== 'Seca').length;
  }
  const avg = daysWithData ? total / daysWithData : null;
  const daysLeft = avg && avg > 0 ? remaining / avg : null;
  return { size, initial: entry.initial || 0, used, remaining, avg, daysLeft, sizes: stock.sizes || {} };
}

return { DIAPER_SIZES, GLUCOSE_CONTEXTS, ROUTINE_KINDS, addDaysISO, calculateGestationalAge, calculateSleepDurationMinutes, canSelectOfferForBudget, careDay, careRange, computeBudget, contractionEnd, contractionStart, contractionStats, diaperStockSummary, diffCalendarDays, enxovalProgress, formatBRL, formatClock, formatDateBR, formatDateShort, formatDuration, formatRelativeDay, formatSince, formatWeekday, getItemEstimate, getItemQuantities, getOfferMetrics, glucoseSeries, glucoseStats, isDiaperItem, isValidHttpUrl, isoFromDate, lastBathDaysAgo, litersLabel, logsForDay, nowTimeHM, parseBRLToCents, parseLocalDate, plural, routineDaySummary, routineLabel, routineRangeSeries, sleepMinutesOf, symptomCounts, timeToMinutes, todayLocalISO, vaccineSummary, waterTotalMl };
})();
__m['js/state.js'] = (function () {
const { parseLocalDate, todayLocalISO } = __m['js/calculations.js'];


const STORAGE_KEY = 'diario-do-condado-v1';
const SCHEMA_VERSION = 5;

const ENXOVAL_CATEGORIES = [
  'Roupas e acessórios',
  'Quarto e sono',
  'Fraldas e higiene',
  'Banho',
  'Amamentação e alimentação',
  'Passeio e transporte',
  'Saúde e primeiros cuidados',
  'Estimulação e desenvolvimento',
];

const R = 'Roupas e acessórios';
const Q = 'Quarto e sono';
const F = 'Fraldas e higiene';
const B = 'Banho';
const A = 'Amamentação e alimentação';
const P = 'Passeio e transporte';
const S = 'Saúde e primeiros cuidados';
const E = 'Estimulação e desenvolvimento';

/* Lista base do enxoval: itens repetidos em duas categorias aparecem uma vez só. */
const SEED = [
  // Roupas — tamanhos separados
  ['Bodies manga curta', R, 'RN', 2], ['Bodies manga curta', R, 'P', 4], ['Bodies manga curta', R, 'M', 4],
  ['Bodies manga longa', R, 'RN', 2], ['Bodies manga longa', R, 'P', 3], ['Bodies manga longa', R, 'M', 3],
  ['Macacão curto', R, 'RN', 1], ['Macacão curto', R, 'P', 3], ['Macacão curto', R, 'M', 3],
  ['Macacão longo', R, 'RN', 2], ['Macacão longo', R, 'P', 4], ['Macacão longo', R, 'M', 4],
  ['Calça / mijão', R, 'RN', 2], ['Calça / mijão', R, 'P', 4], ['Calça / mijão', R, 'M', 4],
  ['Short', R, 'P', 2], ['Short', R, 'M', 3],
  ['Casaquinho', R, 'RN', 1], ['Casaquinho', R, 'P', 2], ['Casaquinho', R, 'M', 2],
  ['Par de meias', R, 'RN', 2], ['Par de meias', R, 'P', 4], ['Par de meias', R, 'M', 4],
  ['Touca', R, 'RN', 1], ['Touca', R, 'P', 1], ['Touca', R, 'M', 1],
  ['Luva antirrisco', R, '', 2],
  ['Conjunto de passeio', R, 'P', 2], ['Conjunto de passeio', R, 'M', 2],
  ['Culote sem pezinho', R, 'P', 2], ['Culote sem pezinho', R, 'M', 2],
  ['Saída de maternidade', R, '', 1],
  ['Babador de tecido', R, '', 5],
  ['Paninho de boca', R, '', 10],
  ['Fralda de pano multiuso', R, '', 6],
  // Quarto e sono
  ['Berço certificado', Q, '', 1],
  ['Colchão firme para o berço', Q, '', 1],
  ['Lençol com elástico', Q, '', 3],
  ['Protetor impermeável de colchão', Q, '', 2],
  ['Manta leve (uso supervisionado)', Q, '', 2],
  ['Saco de dormir infantil', Q, '', 2],
  ['Cômoda ou organizador de roupas', Q, '', 1],
  ['Trocador', Q, '', 1],
  ['Luz noturna', Q, '', 1],
  ['Cortina para controlar a luz', Q, '', 1],
  ['Cesto de roupa suja', Q, '', 1],
  ['Organizador de gavetas', Q, '', 1],
  // Fraldas e higiene
  ['Fralda descartável', F, 'RN', 1],
  ['Fralda descartável', F, 'P', 2],
  ['Fralda descartável', F, 'M', 2],
  ['Lenço umedecido sem perfume', F, '', 2],
  ['Pacote de algodão', F, '', 1],
  ['Pomada preventiva para assaduras', F, '', 2],
  ['Trocador portátil', F, '', 1],
  ['Lixeira para fraldas com tampa', F, '', 1],
  ['Shampoo infantil', F, '', 1],
  ['Escova macia para cabelo', F, '', 1],
  ['Kit de unhas (tesoura ou cortador)', F, '', 1],
  ['Aspirador nasal', F, '', 1],
  ['Gaze esterilizada', F, '', 1],
  ['Soro fisiológico 0,9%', F, '', 1],
  ['Necessaire de higiene', F, '', 1],
  ['Recipientes organizadores', F, '', 1],
  // Banho
  ['Banheira infantil', B, '', 1],
  ['Suporte para banheira', B, '', 1, 'Pode esperar'],
  ['Termômetro para água', B, '', 1],
  ['Toalha com capuz', B, '', 3],
  ['Toalha-fralda', B, '', 3],
  ['Paninho de limpeza', B, '', 5],
  ['Sabonete líquido para recém-nascido', B, '', 1],
  ['Organizador de produtos de banho', B, '', 1],
  // Amamentação
  ['Almofada de amamentação', A, '', 1],
  ['Mamadeira pequena de fluxo lento', A, '', 2],
  ['Escova de limpeza para mamadeiras', A, '', 1],
  ['Recipiente para armazenar leite materno', A, '', 1],
  ['Absorvente para seios', A, '', 1],
  ['Sutiã de amamentação', A, '', 3],
  ['Garrafa de água para a mãe', A, '', 1],
  ['Bomba extratora de leite', A, '', 1, 'Pode esperar'],
  ['Bolsa térmica para leite ou alimentos', A, '', 1, 'Pode esperar'],
  // Passeio
  ['Bebê-conforto', P, '', 1],
  ['Carrinho para recém-nascido', P, '', 1],
  ['Bolsa maternidade', P, '', 1],
  ['Sling ou canguru ergonômico', P, '', 1],
  ['Organizador de bolsa', P, '', 1],
  ['Capa de chuva para o carrinho', P, '', 1, 'Pode esperar'],
  ['Mosquiteiro para o carrinho', P, '', 1, 'Pode esperar'],
  ['Manta para passeio', P, '', 2],
  // Saúde
  ['Termômetro digital', S, '', 1],
  ['Pasta para documentos médicos', S, '', 1],
  ['Caderneta de vacinação', S, '', 1],
  ['Organizador de receitas e orientações', S, '', 1],
  // Estimulação
  ['Tapete de atividades', E, '', 1, 'Pode esperar'],
  ['Móbile seguro', E, '', 1, 'Pode esperar'],
  ['Cartões de alto contraste', E, '', 1, 'Pode esperar'],
  ['Livro de tecido ou banho', E, '', 2, 'Pode esperar'],
  ['Chocalho para recém-nascido', E, '', 1, 'Pode esperar'],
  ['Brinquedo sensorial', E, '', 1, 'Pode esperar'],
];

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function seedEnxovalItems() {
  const seen = {};
  return SEED.map(([name, category, size, plannedQty, priority = 'Antes do parto']) => {
    const key = `${slug(name)}-${slug(size) || 'u'}`;
    seen[key] = (seen[key] || 0) + 1;
    return {
      id: `seed-${key}${seen[key] > 1 ? `-${seen[key]}` : ''}`,
      name,
      base: name,
      category,
      subcategory: '',
      size,
      priority,
      plannedQty,
      giftedQty: 0,
      estimatedUnitCents: null,
      link: '',
      notes: '',
      selectedOfferId: null,
      purchases: [],
      offers: [],
    };
  });
}

function defaultFilters() {
  return [
    { id: 'flt-faltando', name: 'Faltando', rules: { status: 'faltando' } },
    { id: 'flt-comprados', name: 'Comprados', rules: { status: 'comprados' } },
    { id: 'flt-presentes', name: 'Presentes', rules: { status: 'presentes' } },
    { id: 'flt-antes', name: 'Antes do parto', rules: { priority: 'Antes do parto' } },
    { id: 'flt-esperar', name: 'Pode esperar', rules: { priority: 'Pode esperar' } },
  ];
}

function createEmptyState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    babyName: '',
    gestationRef: null,
    prenatalAppointments: [],
    prenatalQuestions: [],
    agendaEvents: [],
    lists: [
      { id: 'prep-mala', module: 'preparativos', title: 'Mala da maternidade', notes: '', tasks: [] },
      { id: 'prep-docs', module: 'preparativos', title: 'Documentos', notes: '', tasks: [] },
      { id: 'prep-casa', module: 'preparativos', title: 'Organização da casa', notes: '', tasks: [] },
      { id: 'care-ajuda', module: 'cuidado', title: 'Ajuda em casa', notes: '', tasks: [] },
      { id: 'care-refeicoes', module: 'cuidado', title: 'Refeições', notes: '', tasks: [] },
      { id: 'care-tarefas', module: 'cuidado', title: 'Tarefas de apoio', notes: '', tasks: [] },
      { id: 'care-saude', module: 'cuidado', title: 'Assuntos para conversar com a equipe', notes: '', tasks: [] },
    ],
    enxovalItems: seedEnxovalItems(),
    enxovalCategories: [...ENXOVAL_CATEGORIES],
    enxovalFilters: defaultFilters(),
    budgetCapCents: null,
    careDays: {},
    careSettings: { waterRefMl: 2000, glucoseRefMin: null, glucoseRefMax: null },
    glucoseReadings: [],
    routineLogs: [],
    activeSleep: null,
    vaccines: [],
    // versão 5
    contractions: [], // { id, date, time, endDate, endTime }
    laborGuidance: '',
    memories: [], // { id, date, title, text, photo, photoAlt }
    diaperStock: { currentSize: 'RN', sizes: { RN: { initial: 0, baseline: null }, P: { initial: 0, baseline: null }, M: { initial: 0, baseline: null }, G: { initial: 0, baseline: null } } },
    growth: [], // { id, date, weightG, heightCm, headCm, notes }
    consultationSince: '',
  };
}

function generateId(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ok: true, state: createEmptyState() };
    const parsed = JSON.parse(raw);
    const migrated = validateAndMigrateBackup(parsed, { keepSeed: true });
    if (!migrated.ok) return { ok: false, state: createEmptyState(), error: migrated.error };
    return { ok: true, state: migrated.state };
  } catch (err) {
    return { ok: false, state: createEmptyState(), error: `Falha ao ler os dados salvos neste navegador: ${err.message}` };
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, schemaVersion: SCHEMA_VERSION }));
    return { ok: true };
  } catch {
    return { ok: false, error: 'Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). A alteração não foi confirmada.' };
  }
}

const str = (v, fallback = '') => (typeof v === 'string' ? v : fallback);
const int = (v, min, max) => (Number.isInteger(v) && v >= min && (max === undefined || v <= max) ? v : null);
const timeRe = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const time = (t) => (typeof t === 'string' && timeRe.test(t) ? t : '');

function validateAndMigrateBackup(data, opts = {}) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: 'O arquivo não é um JSON de backup válido.' };
  if (Number.isInteger(data.schemaVersion) && data.schemaVersion > SCHEMA_VERSION) {
    return { ok: false, error: 'Este backup é de uma versão mais nova do Diário do Condado.' };
  }
  const known = ['schemaVersion', 'babyName', 'gestationRef', 'prenatalAppointments', 'prenatalQuestions', 'agendaEvents', 'lists', 'enxovalItems', 'enxovalCategories', 'enxovalFilters', 'budgetCapCents', 'routineLogs', 'careDays', 'glucoseReadings', 'vaccines', 'careSettings', 'contractions', 'memories', 'diaperStock', 'growth'];
  if (!known.some((k) => Object.hasOwn(data, k))) return { ok: false, error: 'Este JSON não parece ser um backup do Diário do Condado.' };
  for (const field of ['prenatalAppointments', 'prenatalQuestions', 'agendaEvents', 'lists', 'enxovalItems', 'routineLogs', 'glucoseReadings', 'vaccines', 'contractions', 'memories', 'growth']) {
    if (field in data && (!Array.isArray(data[field]) || data[field].some((r) => !r || typeof r !== 'object' || Array.isArray(r)))) {
      return { ok: false, error: 'O backup tem registros incompatíveis.' };
    }
  }

  const base = createEmptyState();
  const state = { ...base, schemaVersion: SCHEMA_VERSION };
  state.babyName = str(data.babyName).trim();
  state.prenatalAppointments = Array.isArray(data.prenatalAppointments) ? data.prenatalAppointments.filter((r) => r && typeof r === 'object') : [];
  state.prenatalQuestions = Array.isArray(data.prenatalQuestions) ? data.prenatalQuestions.filter((r) => r && typeof r === 'object') : [];
  state.agendaEvents = Array.isArray(data.agendaEvents) ? data.agendaEvents.filter((r) => r && typeof r === 'object') : [];
  state.routineLogs = Array.isArray(data.routineLogs) ? data.routineLogs.filter((r) => r && typeof r === 'object') : [];
  state.vaccines = Array.isArray(data.vaccines) ? data.vaccines.filter((r) => r && typeof r === 'object') : [];
  state.budgetCapCents = int(data.budgetCapCents, 0);

  if (data.gestationRef && typeof data.gestationRef === 'object') {
    const { date, weeks, days } = data.gestationRef;
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isInteger(weeks) && weeks >= 0 && Number.isInteger(days) && days >= 0 && days <= 6) {
      state.gestationRef = { date, weeks, days };
    }
  }

  if (Array.isArray(data.lists)) {
    state.lists = data.lists
      .filter((l) => l && typeof l === 'object' && str(l.title).trim())
      .map((l) => ({
        id: str(l.id) || generateId('list'),
        module: l.module === 'cuidado' ? 'cuidado' : 'preparativos',
        title: str(l.title).trim(),
        notes: str(l.notes),
        tasks: Array.isArray(l.tasks)
          ? l.tasks.filter((t) => t && typeof t === 'object').map((t) => ({
              id: str(t.id) || generateId('task'),
              title: str(t.title),
              dueDate: typeof t.dueDate === 'string' ? t.dueDate : '',
              assignee: str(t.assignee),
              done: t.done === true,
            }))
          : [],
      }));
  }

  if (Array.isArray(data.enxovalCategories) && data.enxovalCategories.length) {
    state.enxovalCategories = [...new Set(data.enxovalCategories.filter((c) => typeof c === 'string' && c.trim()).map((c) => c.trim()))];
  }

  if (Array.isArray(data.enxovalFilters) && data.enxovalFilters.length) {
    state.enxovalFilters = data.enxovalFilters
      .filter((f) => f && typeof f === 'object' && str(f.name).trim())
      .map((f) => ({
        id: str(f.id) || generateId('flt'),
        name: str(f.name).trim(),
        rules: {
          category: str(f.rules?.category),
          status: str(f.rules?.status, 'todos'),
          priority: str(f.rules?.priority),
          size: str(f.rules?.size),
        },
      }));
  }

  if (Array.isArray(data.enxovalItems)) {
    state.enxovalItems = data.enxovalItems.filter((i) => i && typeof i === 'object').map((item) => ({
      id: str(item.id) || generateId('item'),
      name: str(item.name, 'Item sem nome'),
      base: str(item.base) || str(item.name, 'Item sem nome'),
      category: str(item.category, 'Outros'),
      subcategory: str(item.subcategory),
      size: str(item.size),
      priority: item.priority === 'Pode esperar' ? 'Pode esperar' : 'Antes do parto',
      plannedQty: int(item.plannedQty, 1) ?? 1,
      giftedQty: int(item.giftedQty, 0) ?? 0,
      estimatedUnitCents: int(item.estimatedUnitCents, 0),
      link: str(item.link),
      notes: str(item.notes),
      selectedOfferId: typeof item.selectedOfferId === 'string' ? item.selectedOfferId : null,
      purchases: Array.isArray(item.purchases)
        ? item.purchases.filter((p) => p && typeof p === 'object').map((p) => ({
            id: str(p.id) || generateId('buy'),
            qty: int(p.qty, 1) ?? 1,
            mode: p.mode === 'parcelado' ? 'parcelado' : 'avista',
            totalCents: int(p.totalCents, 0),
            date: str(p.date),
            qtyOnly: p.qtyOnly === true,
            installments: Array.isArray(p.installments)
              ? p.installments.filter((i) => i && typeof i === 'object').map((i) => ({
                  id: str(i.id) || generateId('inst'),
                  amountCents: int(i.amountCents, 0) ?? 0,
                  dueDate: str(i.dueDate),
                  paid: i.paid === true,
                }))
              : [],
          }))
        : [],
      offers: Array.isArray(item.offers)
        ? item.offers.filter((o) => o && typeof o === 'object').map((o) => ({
            id: str(o.id) || generateId('off'),
            store: str(o.store),
            url: str(o.url),
            packagePriceCents: int(o.packagePriceCents, 0),
            unitsPerPackage: int(o.unitsPerPackage, 1),
            shippingCents: int(o.shippingCents, 0),
            diaperSize: str(o.diaperSize),
            reviewConfirmed: o.reviewConfirmed === true,
          }))
        : [],
    }));
  }

  if (data.careDays && typeof data.careDays === 'object' && !Array.isArray(data.careDays)) {
    for (const [day, r] of Object.entries(data.careDays)) {
      if (!parseLocalDate(day) || !r || typeof r !== 'object') continue;
      state.careDays[day] = {
        water: (Array.isArray(r.water) ? r.water : [])
          .filter((w) => w && Number.isInteger(w.ml) && w.ml > 0 && w.ml <= 100000)
          .map((w) => ({ id: str(w.id) || generateId('water'), ml: w.ml, time: time(w.time) })),
        sleepMinutes: int(r.sleepMinutes, 0, 1440),
        symptoms: (Array.isArray(r.symptoms) ? r.symptoms : [])
          .filter((x) => x && typeof x.label === 'string')
          .map((x) => ({ id: str(x.id) || generateId('symptom'), label: x.label, time: time(x.time), notes: str(x.notes) })),
      };
    }
  }

  if (Array.isArray(data.glucoseReadings)) {
    state.glucoseReadings = data.glucoseReadings
      .filter((r) => r && typeof r === 'object' && Number.isFinite(r.value) && r.value > 0 && r.value <= 900)
      .map((r) => ({
        id: str(r.id) || generateId('glu'),
        date: /^\d{4}-\d{2}-\d{2}$/.test(r.date) ? r.date : todayLocalISO(),
        time: time(r.time),
        value: Math.round(r.value),
        context: str(r.context, 'Jejum'),
        notes: str(r.notes),
      }));
  }

  if (data.careSettings && typeof data.careSettings === 'object') {
    state.careSettings = {
      waterRefMl: int(data.careSettings.waterRefMl, 0, 20000) ?? 2000,
      glucoseRefMin: int(data.careSettings.glucoseRefMin, 0, 900),
      glucoseRefMax: int(data.careSettings.glucoseRefMax, 0, 900),
    };
  }

  if (Array.isArray(data.contractions)) {
    state.contractions = data.contractions
      .filter((c) => c && typeof c === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(c.date) && time(c.time))
      .map((c) => ({
        id: str(c.id) || generateId('ctr'),
        date: c.date,
        time: c.time,
        endDate: /^\d{4}-\d{2}-\d{2}$/.test(c.endDate || '') ? c.endDate : '',
        endTime: time(c.endTime),
      }));
  }
  state.laborGuidance = str(data.laborGuidance);

  if (Array.isArray(data.memories)) {
    state.memories = data.memories
      .filter((m) => m && typeof m === 'object')
      .map((m) => ({
        id: str(m.id) || generateId('mem'),
        date: /^\d{4}-\d{2}-\d{2}$/.test(m.date || '') ? m.date : todayLocalISO(),
        title: str(m.title, 'Momento'),
        text: str(m.text),
        photo: typeof m.photo === 'string' && m.photo.startsWith('data:image/') ? m.photo : '',
        photoAlt: str(m.photoAlt),
      }));
  }

  if (data.diaperStock && typeof data.diaperStock === 'object') {
    const sizes = {};
    for (const size of ['RN', 'P', 'M', 'G']) {
      const entry = data.diaperStock.sizes?.[size];
      sizes[size] = {
        initial: int(entry?.initial, 0, 100000) ?? 0,
        baseline: typeof entry?.baseline === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(entry.baseline) ? entry.baseline : null,
      };
    }
    state.diaperStock = {
      currentSize: ['RN', 'P', 'M', 'G'].includes(data.diaperStock.currentSize) ? data.diaperStock.currentSize : 'RN',
      sizes,
    };
  }

  if (Array.isArray(data.growth)) {
    state.growth = data.growth
      .filter((g) => g && typeof g === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(g.date || ''))
      .map((g) => ({
        id: str(g.id) || generateId('gro'),
        date: g.date,
        weightG: int(g.weightG, 0, 30000),
        heightCm: Number.isFinite(g.heightCm) && g.heightCm > 0 && g.heightCm < 200 ? Math.round(g.heightCm * 10) / 10 : null,
        headCm: Number.isFinite(g.headCm) && g.headCm > 0 && g.headCm < 100 ? Math.round(g.headCm * 10) / 10 : null,
        notes: str(g.notes),
      }));
  }

  state.consultationSince = /^\d{4}-\d{2}-\d{2}$/.test(data.consultationSince || '') ? data.consultationSince : '';

  if (data.activeSleep && typeof data.activeSleep === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(data.activeSleep.date) && time(data.activeSleep.time)) {
    state.activeSleep = { date: data.activeSleep.date, time: data.activeSleep.time };
  }

  if (!opts.keepSeed && Array.isArray(data.enxovalItems) && data.enxovalItems.length === 0) state.enxovalItems = [];
  return { ok: true, state };
}

return { ENXOVAL_CATEGORIES, SCHEMA_VERSION, STORAGE_KEY, createEmptyState, defaultFilters, generateId, loadState, saveState, seedEnxovalItems, validateAndMigrateBackup };
})();
__m['js/components.js'] = (function () {
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
const esc = escapeHtml;

let returnFocus = null;

function openModal(title, htmlContent, onBind) {
  const backdrop = document.getElementById('modal-root');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  if (backdrop.classList.contains('hidden')) returnFocus = document.activeElement;
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;
  backdrop.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
  if (typeof onBind === 'function') onBind(bodyEl, closeModal);
  const first = [...bodyEl.querySelectorAll('input:not([type="hidden"]),select,textarea,button,a[href]')].find(
    (el) => !el.disabled && !el.closest('[hidden]') && el.getClientRects().length
  );
  (first || document.getElementById('modal-close')).focus({ preventScroll: true });
}

function closeModal() {
  const backdrop = document.getElementById('modal-root');
  if (!backdrop || backdrop.classList.contains('hidden')) return;
  backdrop.classList.add('hidden');
  document.getElementById('modal-body').innerHTML = '';
  document.body.style.overflow = '';
  (returnFocus?.isConnected ? returnFocus : document.getElementById('app-main'))?.focus({ preventScroll: true });
  returnFocus = null;
}

function showGlobalAlert(msg, kind = '') {
  const el = document.getElementById('global-alert');
  if (!el) return;
  if (!msg) {
    el.classList.add('hidden');
    el.textContent = '';
    el.classList.remove('error');
    return;
  }
  el.textContent = msg;
  el.classList.toggle('error', kind === 'error');
  el.classList.remove('hidden');
}

function confirmAction(message) {
  return window.confirm(message);
}

let toastTimer = null;
function toast(message, action) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  root.innerHTML = '';
  const el = document.createElement('div');
  el.className = 'toast';
  const text = document.createElement('span');
  text.textContent = message;
  el.append(text);
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      action.run();
      dismiss();
    });
    el.append(btn);
  }
  root.append(el);
  clearTimeout(toastTimer);
  const dismiss = () => {
    clearTimeout(toastTimer);
    el.style.opacity = '0';
    el.style.transform = 'translateY(8px)';
    setTimeout(() => el.remove(), 180);
  };
  toastTimer = setTimeout(dismiss, action ? 7000 : 3200);
}

/** Marca o primeiro controle correspondente para foco após re-render. */
function focusLater(selector) {
  requestAnimationFrame(() => {
    const el = document.querySelector(selector);
    if (el) el.focus({ preventScroll: false });
  });
}

function emptyState(iconSvg, title, text, actionHtml = '') {
  return `<div class="empty-state">${iconSvg || ''}<p><strong>${escapeHtml(title)}</strong></p>${text ? `<p class="help-text">${escapeHtml(text)}</p>` : ''}${actionHtml}</div>`;
}

return { closeModal, confirmAction, emptyState, esc, escapeHtml, focusLater, openModal, showGlobalAlert, toast };
})();
__m['js/icons.js'] = (function () {
const P = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/>',
  calendar: '<rect x="3.2" y="5" width="17.6" height="16" rx="2.6"/><path d="M3.2 10h17.6"/><path d="M8 3v4M16 3v4"/><path d="M7.5 14h2M11 14h2M14.5 14h2M7.5 17.4h2M11 17.4h2"/>',
  heart: '<path d="M12 20.3s-7.6-4.6-7.6-9.6A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.6 3.1c0 5-7.6 9.6-7.6 9.6Z"/>',
  basket: '<path d="M3.5 9.5h17l-1.6 9.2a2 2 0 0 1-2 1.7H7.1a2 2 0 0 1-2-1.7Z"/><path d="M8 9.5 10.4 3.6M16 9.5 13.6 3.6"/><path d="M9.4 13v4M14.6 13v4"/>',
  moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.4 8.4 0 1 0 20 14.2Z"/>',
  syringe: '<path d="m18 3 3 3"/><path d="m16.5 6.5 1.5-1.5 1.5 1.5L18 8"/><path d="M14.6 5.9 18.1 9.4 9.9 17.6l-3.5-3.5Z"/><path d="m6.4 14.1-2.9 2.9"/><path d="m9.9 17.6-1.4 1.4"/><path d="m11.9 11.9 1.8 1.8M9.9 13.9l1.8 1.8"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.56V21a2 2 0 1 1-4 0v-.11a1.7 1.7 0 0 0-1.06-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1H3a2 2 0 1 1 0-4h.11A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.56V3a2 2 0 1 1 4 0v.11a1.7 1.7 0 0 0 1 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9v.11a1.7 1.7 0 0 0 1.56 1H21a2 2 0 1 1 0 4h-.11a1.7 1.7 0 0 0-1.49 1Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  chevronDown: '<path d="m5 9 7 7 7-7"/>',
  trash: '<path d="M4 7h16"/><path d="M9.5 4h5"/><path d="M6.5 7l.9 12.2a2 2 0 0 0 2 1.8h5.2a2 2 0 0 0 2-1.8L17.5 7"/><path d="M10.5 11v6M13.5 11v6"/>',
  edit: '<path d="M12.5 5.5H6.8A2.8 2.8 0 0 0 4 8.3v8.9A2.8 2.8 0 0 0 6.8 20h8.9a2.8 2.8 0 0 0 2.8-2.8v-5.7"/><path d="m17.2 3.8 3 3L12 15l-3.6.6.6-3.6Z"/>',
  droplet: '<path d="M12 3.2c3.2 3.6 5.6 6.3 5.6 9.1a5.6 5.6 0 0 1-11.2 0c0-2.8 2.4-5.5 5.6-9.1Z"/>',
  chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="m7 15 3.6-4.4 3 2.4L20 6.5"/>',
  clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.8"/>',
  bottle: '<path d="M10 3.5h4"/><path d="M10.6 3.5v2.2a3 3 0 0 0-1.6 2.6v1.2h6v-1.2a3 3 0 0 0-1.6-2.6V3.5"/><path d="M9 9.5h6v8a3.5 3.5 0 0 1-3.5 3.5h-0A3.5 3.5 0 0 1 9 17.5Z"/>',
  diaper: '<path d="M4 6.5h16v5.2a7.2 7.2 0 0 1-7.2 7.2h-1.6A7.2 7.2 0 0 1 4 11.7Z"/><path d="M4 9.6c2.6 0 3.2 1.6 8 1.6s5.4-1.6 8-1.6"/>',
  bath: '<path d="M3 12h18"/><path d="M5 12v3.6a4 4 0 0 0 4 4h6a4 4 0 0 0 4-4V12"/><path d="M8 12V6.2A2.2 2.2 0 0 1 10.2 4c1.1 0 1.8.6 2.2 1.4"/><path d="M6.5 19.4 5.6 21M17.5 19.4l.9 1.6"/>',
  note: '<path d="M6 3.5h8.5L19 8v12.5H6Z"/><path d="M14 3.5V8h4.5"/><path d="M9 12.5h6M9 16h4"/>',
  water: '<path d="M7 4h10l-1 16H8Z"/><path d="M7.6 9.5h8.8"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4 5.2 18.8"/>',
  alert: '<path d="M12 4 3 20h18Z"/><path d="M12 9.5v5M12 17.2v.1"/>',
  arrowLeft: '<path d="m14 6-6 6 6 6"/>',
  arrowRight: '<path d="m10 6 6 6-6 6"/>',
  search: '<circle cx="11" cy="11" r="6.4"/><path d="m16 16 4.5 4.5"/>',
  filter: '<path d="M4 5h16l-6.2 7.4V20l-3.6-2v-5.6Z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>',
  list: '<path d="M8 6.5h12M8 12h12M8 17.5h12"/><path d="M4 6.5h.01M4 12h.01M4 17.5h.01"/>',
  tag: '<path d="M4 11.6V5.2A1.2 1.2 0 0 1 5.2 4h6.4a1.6 1.6 0 0 1 1.1.5l6.4 6.4a1.6 1.6 0 0 1 0 2.2l-6 6a1.6 1.6 0 0 1-2.2 0L4.5 12.7a1.6 1.6 0 0 1-.5-1.1Z"/><path d="M8.2 8.2h.01"/>',
  link: '<path d="M10.5 13.5a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 0 0-5.7-5.7l-1.3 1.3"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-2.3 2.3a4 4 0 0 0 5.7 5.7l1.3-1.3"/>',
  download: '<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 19.5h15"/>',
  upload: '<path d="M12 19V8"/><path d="m7.5 12.5 4.5-4.5 4.5 4.5"/><path d="M4.5 4.5h15"/>',
  sparkle: '<path d="M12 3.5 13.8 9l5.5 1.8-5.5 1.8L12 18.2l-1.8-5.6L4.7 10.8 10.2 9Z"/>',
  baby: '<circle cx="12" cy="9" r="4.6"/><path d="M9.8 8.6h.01M14.2 8.6h.01"/><path d="M10.4 11.2a2.4 2.4 0 0 0 3.2 0"/><path d="M6.5 20.5a5.8 5.8 0 0 1 11 0"/>',
  scale: '<path d="M5 20h14"/><path d="M7 20V9.5A5 5 0 0 1 12 4.5a5 5 0 0 1 5 5V20"/><path d="M12 9.5v3"/>',
  more: '<circle cx="5.5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
  moonStars: '<path d="M17 15.4A6.2 6.2 0 0 1 9.6 8a6.4 6.4 0 1 0 7.4 7.4Z"/><path d="M15 3.6l.6 1.6 1.6.6-1.6.6-.6 1.6-.6-1.6-1.6-.6 1.6-.6Z"/>',
};

function icon(name, cls = '') {
  const body = P[name] || P.sparkle;
  return `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
}

return { icon };
})();
__m['js/charts.js'] = (function () {
const { escapeHtml } = __m['js/components.js'];


let uid = 0;

/**
 * Gráfico de linha em SVG puro.
 * points: [{ label, value, title }]
 */
function lineChart(points, opts = {}) {
  const width = opts.width || 640;
  const height = opts.height || 190;
  const pad = { top: 14, right: 14, bottom: 26, left: 34 };
  const id = `ch${++uid}`;
  const values = points.map((p) => p.value);
  if (!points.length) return `<div class="chart-empty">Sem registros para desenhar o gráfico ainda.</div>`;

  let lo = Math.min(...values);
  let hi = Math.max(...values);
  if (Number.isFinite(opts.refMin)) { lo = Math.min(lo, opts.refMin); hi = Math.max(hi, opts.refMax ?? hi); }
  if (Number.isFinite(opts.refMax)) hi = Math.max(hi, opts.refMax);
  if (lo === hi) { lo -= 10; hi += 10; }
  if (opts.refMin === undefined) {
    const margin = Math.max(4, (hi - lo) * 0.18);
    lo -= margin;
    hi += margin;
  }
  // Escala com passos "redondos" (1, 2, 2.5, 5, 10...) para rótulos legíveis.
  const rawStep = (hi - lo) / 4;
  const mag = Math.pow(10, Math.floor(Math.log10(Math.max(rawStep, 1e-6))));
  const norm = rawStep / mag;
  const step = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10) * mag;
  let min = Math.floor(lo / step) * step;
  let max = Math.ceil(hi / step) * step;
  if (min < 0) min = 0;
  if (max - min < step) max = min + step;

  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const x = (i) => (points.length === 1 ? pad.left + innerW / 2 : pad.left + (innerW * i) / (points.length - 1));
  const y = (v) => pad.top + innerH - ((v - min) / (max - min)) * innerH;

  const ticks = Math.max(2, Math.min(6, Math.round((max - min) / step)));
  let grid = '';
  for (let i = 0; i <= ticks; i++) {
    const v = min + step * i;
    const yy = y(v);
    grid += `<line class="grid-line" x1="${pad.left}" y1="${yy.toFixed(1)}" x2="${width - pad.right}" y2="${yy.toFixed(1)}"></line>`;
    grid += `<text class="axis-label" x="${pad.left - 6}" y="${(yy + 3).toFixed(1)}" text-anchor="end">${opts.yFormat ? opts.yFormat(v) : Math.round(v)}</text>`;
  }

  const pts = points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`);
  const line = `M${pts.join(' L')}`;
  const area = `${line} L${x(points.length - 1).toFixed(1)},${(pad.top + innerH).toFixed(1)} L${x(0).toFixed(1)},${(pad.top + innerH).toFixed(1)} Z`;

  let band = '';
  if (Number.isFinite(opts.refMin) && Number.isFinite(opts.refMax)) {
    band = `<rect class="ref-band" x="${pad.left}" y="${y(opts.refMax).toFixed(1)}" width="${innerW}" height="${Math.max(1, y(opts.refMin) - y(opts.refMax)).toFixed(1)}"></rect>
      <line class="ref-line" x1="${pad.left}" y1="${y(opts.refMin).toFixed(1)}" x2="${width - pad.right}" y2="${y(opts.refMin).toFixed(1)}"></line>
      <line class="ref-line" x1="${pad.left}" y1="${y(opts.refMax).toFixed(1)}" x2="${width - pad.right}" y2="${y(opts.refMax).toFixed(1)}"></line>`;
  }

  const dots = points
    .map((p, i) => `<circle class="dot" cx="${x(i).toFixed(1)}" cy="${y(p.value).toFixed(1)}" r="3.6" tabindex="0" role="img" aria-label="${escapeHtml(p.title || String(p.value))}"><title>${escapeHtml(p.title || String(p.value))}</title></circle>`)
    .join('');

  const labelEvery = Math.max(1, Math.ceil(points.length / 6));
  const xLabels = points
    .map((p, i) => (i % labelEvery === 0 || i === points.length - 1
      ? `<text class="axis-label" x="${x(i).toFixed(1)}" y="${height - 8}" text-anchor="middle">${escapeHtml(p.label)}</text>`
      : ''))
    .join('');

  return `<svg class="chart-svg" viewBox="0 0 ${width} ${height}" preserveAspectRatio="xMidYMid meet" role="group" aria-label="${escapeHtml(opts.ariaLabel || 'Gráfico de linha')}">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="var(--moss-2)" stop-opacity="0.30"></stop>
      <stop offset="100%" stop-color="var(--moss-2)" stop-opacity="0.02"></stop>
    </linearGradient></defs>
    ${grid}${band}
    <path class="area-path" d="${area}" fill="url(#${id})"></path>
    <path class="line-path" d="${line}"></path>
    ${dots}${xLabels}
  </svg>`;
}

function barChart(items, opts = {}) {
  const total = items.reduce((a, i) => a + (i.value || 0), 0);
  if (total === 0) return `<div class="chart-empty" style="min-height:84px">Sem registros nos últimos dias.</div>`;
  const max = Math.max(1, ...items.map((i) => i.value || 0));
  const tone = opts.tone || '';
  return `<div class="bars" role="img" aria-label="${escapeHtml(opts.ariaLabel || 'Últimos dias')}">
    ${items
      .map((i) => {
        const h = Math.round(((i.value || 0) / max) * 100);
        return `<div class="bar-col" title="${escapeHtml(i.title || `${i.label}: ${i.value}`)}">
          <span class="bar-val">${i.value ? escapeHtml(String(opts.format ? opts.format(i.value) : i.value)) : ''}</span>
          <span class="bar-track"><span class="bar-fill ${tone}" style="height:${h}%"></span></span>
          <span class="bar-label">${escapeHtml(i.label)}</span>
        </div>`;
      })
      .join('')}
  </div>`;
}

function ring(pct, label, size = 84) {
  const r = (size - 10) / 2;
  const c = 2 * Math.PI * r;
  const dash = (Math.min(100, Math.max(0, pct)) / 100) * c;
  return `<div class="hero-ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true">
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="7"></circle>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#F0DFB4" stroke-width="7" stroke-linecap="round"
        stroke-dasharray="${dash.toFixed(1)} ${(c - dash).toFixed(1)}"></circle>
    </svg>
    <span class="hero-ring-label">${escapeHtml(label)}</span>
  </div>`;
}

return { barChart, lineChart, ring };
})();
__m['js/actions.js'] = (function () {
const { generateId } = __m['js/state.js'];
const { todayLocalISO, nowTimeHM, formatSince, sleepMinutesOf, formatDuration, litersLabel } = __m['js/calculations.js'];
const { toast, escapeHtml } = __m['js/components.js'];




/** Registra água do dia com desfazer. */
function addWater(ctx, ml, dayISO = todayLocalISO()) {
  const day = dayISO;
  const entry = { id: generateId('water'), ml, time: nowTimeHM() };
  const ok = ctx.updateState((s) => {
    const d = (s.careDays[day] ||= { water: [], sleepMinutes: null, symptoms: [] });
    d.water.push(entry);
  });
  if (!ok) return false;
  toast(`${litersLabel(ml)} registrados`, {
    label: 'Desfazer',
    run: () => ctx.updateState((s) => {
      const d = s.careDays[day];
      if (!d) return;
      d.water = d.water.filter((w) => w.id !== entry.id);
      if (!d.water.length && d.sleepMinutes === null && !d.symptoms.length) delete s.careDays[day];
    }),
  });
  return true;
}

function setCareSleep(ctx, dayISO, minutes) {
  return ctx.updateState((s) => {
    const d = (s.careDays[dayISO] ||= { water: [], sleepMinutes: null, symptoms: [] });
    d.sleepMinutes = minutes;
  });
}

function addSymptom(ctx, dayISO, label, notes = '', time = nowTimeHM()) {
  const entry = { id: generateId('symptom'), label, notes, time };
  const ok = ctx.updateState((s) => {
    const d = (s.careDays[dayISO] ||= { water: [], sleepMinutes: null, symptoms: [] });
    d.symptoms.push(entry);
  });
  if (ok) {
    toast(`${label} registrado`, {
      label: 'Desfazer',
      run: () => ctx.updateState((s) => {
        const d = s.careDays[dayISO];
        if (!d) return;
        d.symptoms = d.symptoms.filter((x) => x.id !== entry.id);
        if (!d.water.length && d.sleepMinutes === null && !d.symptoms.length) delete s.careDays[dayISO];
      }),
    });
  }
  return ok;
}

function addGlucose(ctx, reading) {
  const rec = { id: generateId('glu'), notes: '', ...reading };
  const ok = ctx.updateState((s) => s.glucoseReadings.push(rec));
  if (ok) {
    toast(`${rec.value} mg/dL registrado`, {
      label: 'Desfazer',
      run: () => ctx.updateState((s) => {
        s.glucoseReadings = s.glucoseReadings.filter((r) => r.id !== rec.id);
      }),
    });
  }
  return ok;
}

/** Registro rápido da rotina: uma toque, sem formulário. */
function quickLog(ctx, kind, extra = {}) {
  const rec = {
    id: generateId('log'),
    kind,
    date: todayLocalISO(),
    time: nowTimeHM(),
    endDate: '',
    endTime: '',
    notes: '',
    ...extra,
  };
  const ok = ctx.updateState((s) => s.routineLogs.push(rec));
  if (!ok) return false;
  const label = { mamada: 'Mamada', troca: 'Troca', banho: 'Banho', anotacao: 'Anotação', sono: 'Sono' }[kind] || 'Registro';
  toast(`${label} às ${rec.time}`, {
    label: 'Desfazer',
    run: () => ctx.updateState((s) => {
      s.routineLogs = s.routineLogs.filter((l) => l.id !== rec.id);
    }),
  });
  return true;
}

function startSleep(ctx) {
  const start = { date: todayLocalISO(), time: nowTimeHM() };
  const ok = ctx.updateState((s) => {
    s.activeSleep = start;
  });
  if (ok) toast(`Sono iniciado às ${start.time}`);
  return ok;
}

function stopSleep(ctx) {
  const start = ctx.state.activeSleep;
  if (!start) return false;
  const rec = {
    id: generateId('log'),
    kind: 'sono',
    date: start.date,
    time: start.time,
    endDate: todayLocalISO(),
    endTime: nowTimeHM(),
    notes: '',
  };
  const ok = ctx.updateState((s) => {
    s.routineLogs.push(rec);
    s.activeSleep = null;
  });
  if (ok) {
    const dur = sleepMinutesOf(rec);
    toast(`Sono de ${formatDuration(dur)} registrado`, {
      label: 'Desfazer',
      run: () => ctx.updateState((s) => {
        s.routineLogs = s.routineLogs.filter((l) => l.id !== rec.id);
        s.activeSleep = start;
      }),
    });
  }
  return ok;
}

function sleepElapsedMinutes(activeSleep) {
  if (!activeSleep) return null;
  const start = new Date(`${activeSleep.date}T${activeSleep.time}:00`);
  if (Number.isNaN(start.getTime())) return null;
  return Math.max(0, Math.round((Date.now() - start.getTime()) / 60000));
}

function sinceLabel(minutes) {
  return formatSince(minutes);
}

function removeLogWithUndo(ctx, log) {
  const ok = ctx.updateState((s) => {
    s.routineLogs = s.routineLogs.filter((l) => l.id !== log.id);
  });
  if (ok) {
    toast('Registro excluído', {
      label: 'Desfazer',
      run: () => ctx.updateState((s) => s.routineLogs.push(log)),
    });
  }
  return ok;
}

function html(strings) {
  return strings;
}

const escText = (v) => escapeHtml(v);

return { addGlucose, addSymptom, addWater, escText, html, quickLog, removeLogWithUndo, setCareSleep, sinceLabel, sleepElapsedMinutes, startSleep, stopSleep };
})();
__m['js/fruitArt.js'] = (function () {
/* Desenhos em pixel art das frutas e legumes usados no cartão "A semana de vocês".
   Cada desenho é montado em uma grade de 16x16 e vira SVG de retângulos. */

const N = 16;

const P = {
  leaf: '#5F8A46', leafD: '#456B34', leafL: '#7FA85C',
  stem: '#7A5A3A', stemD: '#5A4029',
  brown: '#9A7550', brownD: '#6E5236',
  red: '#C9543C', redD: '#9E3B29', redL: '#DE7561',
  pink: '#E28B77', pinkD: '#BE6754',
  orange: '#DE8A2B', orangeD: '#B3651A',
  yellow: '#E9C559', yellowD: '#C29C36',
  green: '#93B356', greenD: '#6C8B3C', lime: '#B4C766', pale: '#CBD9A2',
  purple: '#7E5E9C', purpleD: '#5C4275',
  blue: '#4C6FA6', blueD: '#34507A',
  cream: '#F0E4C9', creamD: '#D3C3A0',
  white: '#F8F4E9', palePink: '#EDA99B', pinkRed: '#D2705F',
};

function grid() {
  return Array.from({ length: N }, () => Array(N).fill(null));
}

function set(g, x, y, color) {
  if (x < 0 || y < 0 || x >= N || y >= N) return;
  g[Math.round(y)][Math.round(x)] = color;
}

function ell(g, cx, cy, rx, ry, color) {
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) set(g, x, y, color);
    }
  }
}

function dot(g, x, y, color) { set(g, x, y, color); }

function leaf(g, x, y, color = P.leaf, dark = P.leafD) {
  dot(g, x, y, color);
  dot(g, x + 1, y, color);
  dot(g, x, y + 1, color);
  dot(g, x + 1, y + 1, dark);
}

/* ---------- desenhos ---------- */

const ART = {
  poppy: (g) => {
    ell(g, 8, 8.5, 0.9, 0.9, P.brownD);
    dot(g, 7, 7, P.brown);
  },
  sesame: (g) => {
    ell(g, 8, 8.5, 1.2, 1.6, P.creamD);
    dot(g, 8, 7, P.cream);
    dot(g, 8, 8, P.cream);
  },
  lentil: (g) => {
    ell(g, 8, 8.5, 2.0, 1.6, '#8E7B4E');
    ell(g, 8, 8.5, 1.2, 0.8, '#A99560');
  },
  blueberry: (g) => {
    ell(g, 8, 9, 3.4, 3.2, P.blue);
    ell(g, 7.2, 8.2, 1.6, 1.4, '#5C80B6');
    dot(g, 8, 6, P.blueD); dot(g, 7, 6, P.blueD); dot(g, 9, 6, P.blueD);
    dot(g, 8, 5, P.blueD);
  },
  raspberry: (g) => {
    ell(g, 8, 9.5, 3.4, 3.2, P.pinkRed);
    for (const [x, y] of [[6, 8], [9, 8], [7, 10], [10, 10], [8, 11], [6, 11], [9, 12], [11, 8], [8, 8]]) dot(g, x, y, '#B8534A');
    ell(g, 8, 6.4, 2.0, 1.0, P.leafD);
    dot(g, 8, 5, P.stem);
  },
  grape: (g) => {
    ell(g, 5.5, 10, 1.7, 1.6, P.purple);
    ell(g, 8.5, 10, 1.7, 1.6, P.purpleD);
    ell(g, 11.5, 10, 1.7, 1.6, P.purple);
    ell(g, 7, 7.4, 1.7, 1.6, P.purpleD);
    ell(g, 10, 7.4, 1.7, 1.6, P.purple);
    ell(g, 8.5, 5, 1.7, 1.6, P.purple);
    dot(g, 8, 3, P.stem); dot(g, 9, 3, P.leaf);
  },
  strawberry: (g) => {
    ell(g, 8, 8.5, 3.6, 3.0, P.red);
    for (let y = 11; y < 14; y++) for (let x = 8 - (13 - y); x <= 8 + (13 - y); x++) set(g, x, y, P.red);
    for (const [x, y] of [[6, 7], [9, 7], [7, 9], [10, 9], [8, 11], [6, 10], [10, 7]]) dot(g, x, y, P.cream);
    ell(g, 8, 5.6, 2.4, 0.9, P.leafD);
    dot(g, 8, 4, P.stem); dot(g, 6, 5, P.leaf); dot(g, 10, 5, P.leaf);
  },
  fig: (g) => {
    ell(g, 8, 9, 3.0, 3.4, P.purple);
    ell(g, 8, 8, 2.0, 2.2, '#9375AE');
    for (let y = 5; y < 8; y++) for (let x = 7; x <= 8; x++) set(g, x, y, P.purpleD);
    dot(g, 8, 3, P.stem); dot(g, 9, 4, P.leaf);
  },
  lemon: (g) => {
    ell(g, 8, 8.5, 4.6, 3.0, P.yellow);
    dot(g, 2, 8, P.yellowD); dot(g, 13, 9, P.yellowD);
    ell(g, 7.2, 7.6, 2.2, 1.2, '#F2D97E');
    leaf(g, 10, 4);
  },
  peach: (g) => {
    ell(g, 8, 8.8, 3.8, 3.6, P.pink);
    ell(g, 7, 8.2, 2.2, 2.0, '#EDB2A2');
    for (let y = 6; y < 13; y++) { dot(g, 8, y, P.pinkD); if (y > 8) dot(g, 9, y, '#F0BEAF'); }
    dot(g, 8, 4, P.stem); leaf(g, 9, 4);
  },
  apple: (g) => {
    ell(g, 8, 9, 3.8, 3.4, P.red);
    ell(g, 6.6, 8, 1.6, 1.4, P.redL);
    for (let y = 5; y < 7; y++) dot(g, 8, y, P.redD);
    dot(g, 8, 3, P.stem); dot(g, 8, 4, P.stem); leaf(g, 9, 3);
  },
  avocado: (g) => {
    ell(g, 8, 6.0, 2.6, 2.4, P.greenD);
    ell(g, 8, 10.2, 3.8, 3.4, P.greenD);
    ell(g, 8, 9.8, 2.9, 2.6, '#DCE6B4');
    ell(g, 8, 10.2, 1.9, 1.8, P.brownD);
    ell(g, 7.2, 9.4, 0.8, 0.7, P.brown);
    dot(g, 8, 3, P.stem);
  },
  pear: (g) => {
    ell(g, 8, 5.6, 2.2, 2.0, P.lime);
    ell(g, 8, 10, 3.4, 3.2, P.lime);
    ell(g, 6.8, 9.4, 1.4, 1.6, '#CDDB92');
    dot(g, 8, 3, P.stem); leaf(g, 9, 3);
  },
  pepper: (g) => {
    ell(g, 6.4, 9.6, 2.8, 3.0, P.red);
    ell(g, 9.6, 9.6, 2.8, 3.0, P.red);
    ell(g, 8, 9.2, 2.4, 3.0, P.redL);
    dot(g, 8, 11, P.redD); dot(g, 8, 12, P.redD);
    for (let x = 6; x <= 10; x++) dot(g, x, 5, P.leafD);
    dot(g, 8, 4, P.stem); dot(g, 8, 3, P.stem);
  },
  mango: (g) => {
    ell(g, 8, 9, 3.8, 3.6, P.orange);
    ell(g, 6.6, 7.6, 2.0, 1.6, '#E8A24A');
    ell(g, 9.6, 10.4, 1.6, 1.4, P.orangeD);
    dot(g, 8, 4, P.stem); leaf(g, 9, 4);
  },
  banana: (g) => {
    // meia-lua: arco externo menos o interno
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const ox = x + 0.5 - 8, oy = y + 0.5 - 2.5;
        const ix = x + 0.5 - 8, iy = y + 0.5 - 0.6;
        const outer = ox * ox / (5.6 * 5.6) + oy * oy / (7.4 * 7.4) <= 1;
        const inner = ix * ix / (3.6 * 3.6) + iy * iy / (6.2 * 6.2) <= 1;
        if (outer && !inner) set(g, x, y, P.yellow);
      }
    }
    for (let x = 0; x < N; x++) if (g[12][x]) set(g, x, 12, P.yellowD);
    dot(g, 3, 5, P.stemD); dot(g, 12, 5, P.stemD);
    for (let x = 4; x < 12; x++) if (g[8][x]) set(g, x, 8, '#F4DA84');
  },
  carrot: (g) => {
    for (let i = 0; i < 8; i++) {
      const y = 6 + i;
      const half = Math.max(0, Math.round((8 - i) / 2));
      for (let x = 8 - half; x <= 8 + half; x++) set(g, x, y, i < 4 ? P.orange : P.orangeD);
    }
    dot(g, 8, 13, P.orangeD);
    for (const [x, y] of [[7, 2], [8, 1], [9, 2], [6, 3], [10, 3]]) dot(g, x, y, P.leaf);
    for (const [x, y] of [[7, 3], [8, 2], [9, 3], [8, 4], [7, 4], [9, 4]]) dot(g, x, y, P.leafD);
  },
  papaya: (g) => {
    ell(g, 8, 9, 3.0, 4.4, P.orange);
    ell(g, 7.2, 9, 1.4, 3.0, '#EDA04A');
    ell(g, 8, 5.4, 2.4, 1.4, P.leafD);
    dot(g, 8, 4, P.stem);
  },
  grapefruit: (g) => {
    ell(g, 8, 8.6, 4.2, 3.8, P.pinkRed);
    ell(g, 8, 8.6, 3.2, 2.8, P.palePink);
    for (const [x, y] of [[8, 6], [8, 7], [8, 9], [8, 10], [6, 8], [10, 8], [7, 7], [9, 9]]) dot(g, x, y, '#F2C4B8');
    dot(g, 12, 5, P.leaf); dot(g, 13, 5, P.leafD);
  },
  corn: (g) => {
    ell(g, 8, 8.6, 2.6, 4.4, P.yellow);
    for (let y = 5; y < 13; y += 2) for (let x = 6; x <= 10; x++) dot(g, x, y, P.yellowD);
    for (let y = 6; y < 13; y += 2) for (let x = 7; x <= 9; x++) dot(g, x, y, P.yellowD);
    for (let y = 5; y < 13; y++) { dot(g, 5, y, P.leafD); dot(g, 11, y, P.leafD); }
    for (let y = 11; y < 14; y++) { dot(g, 5, y, P.leaf); dot(g, 11, y, P.leaf); }
  },
  turnip: (g) => {
    ell(g, 8, 10, 3.4, 2.8, P.white);
    ell(g, 8, 6.6, 2.6, 1.6, P.purple);
    ell(g, 8, 6.2, 1.4, 0.8, P.purpleD);
    for (const [x, y] of [[8, 2], [7, 3], [9, 3], [6, 4], [10, 4]]) dot(g, x, y, P.leaf);
    dot(g, 8, 4, P.leafD); dot(g, 7, 4, P.leafD); dot(g, 9, 4, P.leafD);
  },
  onion: (g) => {
    ell(g, 8, 9.6, 3.4, 2.8, P.brown);
    ell(g, 7.2, 9, 1.4, 1.6, '#B98F63');
    for (const x of [6, 8, 10]) { dot(g, x, 7, P.brownD); dot(g, x, 8, P.brownD); dot(g, x, 11, P.brownD); }
    dot(g, 8, 6, P.leafD); dot(g, 8, 5, P.leaf); dot(g, 7, 4, P.leaf); dot(g, 9, 4, P.leaf);
  },
  cauliflower: (g) => {
    ell(g, 8, 7.6, 3.4, 2.6, P.cream);
    ell(g, 6, 9, 1.8, 1.6, P.cream);
    ell(g, 10, 9, 1.8, 1.6, P.cream);
    ell(g, 8, 9.6, 2.0, 1.6, P.creamD);
    for (const [x, y] of [[6, 6], [9, 6], [8, 8]]) dot(g, x, y, P.creamD);
    for (let x = 4; x < 12; x++) { dot(g, x, 12, P.leafD); dot(g, x, 11, P.leaf); }
    dot(g, 3, 12, P.leaf); dot(g, 12, 12, P.leaf);
  },
  eggplant: (g) => {
    ell(g, 8, 9.6, 3.2, 3.6, P.purple);
    ell(g, 6.8, 9, 1.2, 2.0, '#9A7BB6');
    ell(g, 8, 5.4, 2.6, 1.2, P.leafD);
    dot(g, 8, 3, P.leaf); dot(g, 8, 4, P.leafD);
  },
  pumpkin: (g) => {
    ell(g, 8, 9, 4.4, 3.4, P.orange);
    for (const x of [5, 8, 11]) for (let y = 6; y < 13; y++) dot(g, x, y, P.orangeD);
    ell(g, 6, 8, 1.0, 2.0, '#EDA04A');
    dot(g, 8, 4, P.stem); dot(g, 8, 5, P.stem); dot(g, 9, 4, P.stemD);
  },
  cabbage: (g) => {
    ell(g, 8, 9, 4.2, 3.6, P.green);
    ell(g, 8, 9, 2.8, 2.4, P.leafL);
    for (const [x, y] of [[5, 7], [11, 7], [6, 11], [10, 11]]) dot(g, x, y, P.greenD);
    for (let x = 6; x <= 10; x++) dot(g, x, 9, P.greenD);
    dot(g, 8, 5, P.leafL);
  },
  coconut: (g) => {
    ell(g, 8, 9, 3.8, 3.6, P.brown);
    ell(g, 7, 8, 1.6, 1.4, '#B08A62');
    for (const [x, y] of [[7, 7], [9, 7], [8, 9]]) dot(g, x, y, P.brownD);
    for (const [x, y] of [[5, 10], [11, 10], [8, 12]]) dot(g, x, y, P.brownD);
  },
  squash: (g) => {
    ell(g, 8, 9, 4.0, 3.2, P.orange);
    ell(g, 8, 6.4, 2.4, 1.4, P.greenD);
    for (const x of [6, 8, 10]) for (let y = 7; y < 12; y++) dot(g, x, y, P.orangeD);
    dot(g, 8, 4, P.stem);
  },
  pineapple: (g) => {
    ell(g, 8, 10, 3.4, 3.4, P.yellow);
    for (let y = 7; y < 14; y++) for (let x = 5; x <= 11; x++) if (g[y][x] && (x + y) % 2 === 0) set(g, x, y, P.yellowD);
    for (const [x, y] of [[8, 1], [7, 2], [9, 2], [8, 2], [6, 3], [8, 3], [10, 3], [7, 4], [9, 4], [5, 4], [11, 4]]) dot(g, x, y, P.leaf);
    dot(g, 8, 4, P.leafD); dot(g, 8, 5, P.leafD); dot(g, 7, 5, P.leafD); dot(g, 9, 5, P.leafD);
  },
  melon: (g) => {
    ell(g, 8, 9, 4.2, 3.8, P.lime);
    for (let y = 6; y < 13; y++) for (let x = 4; x < 13; x++) if ((x + y) % 3 === 0 && g[y][x]) set(g, x, y, P.pale);
    dot(g, 8, 4, P.stem); dot(g, 9, 4, P.leaf);
  },
  honeydew: (g) => {
    ell(g, 8, 9, 4.2, 3.8, P.pale);
    ell(g, 6.6, 8, 1.6, 1.4, '#DCE8B8');
    dot(g, 8, 4, P.stem);
  },
  romaine: (g) => {
    ell(g, 8, 8, 2.6, 4.6, P.green);
    ell(g, 8, 8.4, 1.4, 3.4, P.leafL);
    for (const y of [5, 7, 9, 11]) { dot(g, 6, y, P.greenD); dot(g, 10, y, P.greenD); }
    for (let x = 6; x <= 10; x++) dot(g, x, 13, P.greenD);
  },
  chard: (g) => {
    ell(g, 6, 7, 2.2, 2.6, P.leaf);
    ell(g, 10, 7, 2.2, 2.6, P.leafD);
    ell(g, 8, 9.6, 1.4, 1.6, P.leaf);
    for (let y = 9; y < 14; y++) dot(g, 8, y, P.white);
    for (const [x, y] of [[6, 5], [10, 5], [8, 6]]) dot(g, x, y, P.leafL);
  },
  leek: (g) => {
    // talo branco grosso e folhas longas em tiras
    for (let y = 9; y < 15; y++) { set(g, 7, y, P.white); set(g, 8, y, P.white); }
    for (let y = 9; y < 14; y++) set(g, 9, y, P.creamD);
    const strips = [[5, 2, 8, P.leafD], [6, 1, 9, P.leaf], [7, 2, 9, P.leafL], [9, 3, 9, P.leaf], [10, 4, 8, P.leafD]];
    for (const [x, y0, y1, color] of strips) {
      for (let y = y0; y <= y1; y++) set(g, x, y, color);
    }
    for (let y = 6; y < 9; y++) { set(g, 8, y, P.leafL); }
  },
  watermelon: (g) => {
    ell(g, 8, 8.6, 4.6, 4.2, P.green);
    for (const x of [5, 8, 11]) for (let y = 5; y < 13; y++) if (g[y] && g[y][x]) dot(g, x, y, P.greenD);
    ell(g, 6.6, 7, 1.2, 1.0, P.leafL);
  },
};

function fruitArt(name) {
  const g = grid();
  (ART[name] || ART.poppy)(g);
  let rects = '';
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const color = g[y][x];
      if (!color) continue;
      rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${color}"/>`;
    }
  }
  return rects;
}

function fruitNames() {
  return Object.keys(ART);
}

return { fruitArt, fruitNames };
})();
__m['js/weeks.js'] = (function () {
const { fruitArt } = __m['js/fruitArt.js'];


/* Tamanho aproximado por semana (valores médios de referência; cada bebê cresce no seu ritmo). */

const LEN = {
  4: [0.05, 0.1], 5: [0.1, 0.2], 6: [0.3, 0.5], 7: [0.8, 1.2], 8: [1.4, 1.8],
  9: [2.1, 2.5], 10: [2.9, 3.3], 11: [3.9, 4.3], 12: [5.2, 5.6], 13: [7.2, 7.6],
  14: [8.5, 8.9], 15: [9.9, 10.3], 16: [11.4, 11.8], 17: [12.8, 13.2], 18: [14.0, 14.4],
  19: [15.1, 15.5], 20: [25.4, 25.8], 21: [26.5, 26.9], 22: [27.6, 28.0], 23: [28.7, 29.1],
  24: [29.8, 30.2], 25: [34.4, 34.8], 26: [35.4, 35.8], 27: [36.4, 36.8], 28: [37.4, 37.8],
  29: [38.4, 38.8], 30: [39.7, 40.1], 31: [40.9, 41.3], 32: [42.2, 42.6], 33: [43.5, 43.9],
  34: [44.8, 45.2], 35: [46.0, 46.4], 36: [47.2, 47.6], 37: [48.4, 48.8], 38: [49.6, 50.0],
  39: [50.5, 50.9], 40: [51.0, 51.5],
};

const WEIGHT = {
  4: [0, 1], 5: [0, 1], 6: [0, 1], 7: [0.5, 1.5], 8: [0.5, 1.5], 9: [1, 3], 10: [3, 5],
  11: [6, 8], 12: [12, 16], 13: [21, 25], 14: [41, 45], 15: [68, 72], 16: [98, 102],
  17: [138, 142], 18: [188, 192], 19: [238, 242], 20: [298, 302], 21: [358, 362],
  22: [428, 432], 23: [499, 503], 24: [598, 602], 25: [658, 662], 26: [758, 762],
  27: [873, 877], 28: [1003, 1007], 29: [1151, 1155], 30: [1317, 1321], 31: [1500, 1504],
  32: [1700, 1704], 33: [1916, 1920], 34: [2144, 2148], 35: [2381, 2385], 36: [2620, 2624],
  37: [2857, 2861], 38: [3081, 3085], 39: [3286, 3290], 40: [3460, 3464],
};

const FRUIT = {
  4: 'semente de papoula', 5: 'semente de gergelim', 6: 'grão de lentilha', 7: 'mirtilo',
  8: 'framboesa', 9: 'uva', 10: 'morango', 11: 'figo', 12: 'limão', 13: 'pêssego',
  14: 'limão siciliano', 15: 'maçã', 16: 'abacate', 17: 'pera', 18: 'pimentão',
  19: 'manga', 20: 'banana', 21: 'cenoura', 22: 'mamão', 23: 'grapefruit', 24: 'espiga de milho',
  25: 'nabo', 26: 'cebola', 27: 'couve-flor', 28: 'berinjela', 29: 'abóbora', 30: 'repolho',
  31: 'coco', 32: 'abóbora cabotiá', 33: 'abacaxi', 34: 'melão', 35: 'melão doce',
  36: 'alface romana', 37: 'acelga', 38: 'alho-poró', 39: 'melancia pequena', 40: 'melancia',
};

const SPRITE = {
  4: 'poppy', 5: 'sesame', 6: 'lentil', 7: 'blueberry', 8: 'raspberry', 9: 'grape',
  10: 'strawberry', 11: 'fig', 12: 'lemon', 13: 'peach', 14: 'lemon', 15: 'apple',
  16: 'avocado', 17: 'pear', 18: 'pepper', 19: 'mango', 20: 'banana', 21: 'carrot',
  22: 'papaya', 23: 'grapefruit', 24: 'corn', 25: 'turnip', 26: 'onion',
  27: 'cauliflower', 28: 'eggplant', 29: 'pumpkin', 30: 'cabbage', 31: 'coconut',
  32: 'squash', 33: 'pineapple', 34: 'melon', 35: 'honeydew', 36: 'romaine',
  37: 'chard', 38: 'leek', 39: 'watermelon', 40: 'watermelon',
};

const SEGMENTS = [
  { from: 4, to: 5, dev: 'Implantação no útero e início da formação do tubo neural.', tip: 'Anote a data da última menstruação e marque a primeira consulta.' },
  { from: 6, to: 8, dev: 'O coração começa a bater e braços e pernas aparecem como brotos.', tip: 'Leve suas dúvidas por escrito para o primeiro ultrassom.' },
  { from: 9, to: 12, dev: 'Os órgãos principais se formam; o bebê já se mexe, mesmo que você ainda não sinta.', tip: 'Assuma as tarefas mais pesadas da casa e ofereça pausas para ela deitar.' },
  { from: 13, to: 16, dev: 'Os ossos ganham força e o rosto fica mais definido.', tip: 'Comece a lista do enxoval e combine quem ajuda nas primeiras semanas.' },
  { from: 17, to: 20, dev: 'A audição se apura: o bebê começa a perceber a sua voz.', tip: 'Fale e leia perto da barriga; ele já escuta.' },
  { from: 21, to: 24, dev: 'Movimentos mais fortes e horários de sono próprios.', tip: 'Pergunte na consulta sobre a curva glicêmica e o melhor momento de fazer.' },
  { from: 25, to: 28, dev: 'Os pulmões amadurecem e os olhos começam a abrir.', tip: 'Reserve um fim de semana para montar o berço e o quarto.' },
  { from: 29, to: 32, dev: 'Ganha peso rápido e começa a se posicionar para o parto.', tip: 'Deixe a mala da maternidade pronta e o caminho até ela combinado.' },
  { from: 33, to: 36, dev: 'Ossos mais firmes e menos espaço para se mexer.', tip: 'Combine com a equipe os sinais de trabalho de parto e quando ir.' },
  { from: 37, to: 40, dev: 'Considerado a termo; continua ganhando peso até o nascimento.', tip: 'Mantenha o celular carregado e o carro com gasolina.' },
];

function pixelArt(name, pixel = 6) {
  return `<svg class="pixel-art" viewBox="0 0 16 16" width="${pixel * 16}" height="${pixel * 16}" shape-rendering="crispEdges" role="img" aria-hidden="true">${fruitArt(name)}</svg>`;
}

const clampWeek = (w) => Math.min(40, Math.max(4, Math.round(w)));

function weekInfo(weeks) {
  if (!Number.isFinite(weeks)) return null;
  const w = clampWeek(weeks);
  const len = LEN[w] || LEN[40];
  const weight = WEIGHT[w] || WEIGHT[40];
  const seg = SEGMENTS.find((s) => w >= s.from && w <= s.to) || SEGMENTS[SEGMENTS.length - 1];
  const px = 3 + Math.round((w - 4) * 0.55);
  return {
    week: w,
    lengthCm: len,
    weightG: weight,
    fruit: FRUIT[w] || FRUIT[40],
    sprite: SPRITE[w] || 'melon',
    dev: seg.dev,
    tip: seg.tip,
    pixel: px,
  };
}

function formatLength([a, b]) {
  if (a < 1) return `${String(a).replace('.', ',')}–${String(b).replace('.', ',')} cm`;
  return `${Math.round(a)}–${Math.round(b)} cm`;
}

function formatWeight([a, b]) {
  if (b < 1) return 'menos de 1 g';
  if (b < 1000) return `${Math.round(a)}–${Math.round(b)} g`;
  const g = (v) => (v / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${g(a)}–${g(b)} kg`;
}

return { formatLength, formatWeight, pixelArt, weekInfo };
})();
__m['js/views/today.js'] = (function () {
const { calculateGestationalAge, todayLocalISO, formatDateBR, formatDuration, formatBRL, routineDaySummary, routineRangeSeries, careDay, waterTotalMl, careRange, glucoseSeries, glucoseStats, enxovalProgress, vaccineSummary, sleepMinutesOf, formatRelativeDay, litersLabel, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, openModal, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { ring, barChart } = __m['js/charts.js'];
const { addWater, quickLog, startSleep, stopSleep, sleepElapsedMinutes } = __m['js/actions.js'];
const { weekInfo, pixelArt, formatLength, formatWeight } = __m['js/weeks.js'];







function insightRow(iconName, main, sub) {
  return `<div class="insight"><span class="insight-icon">${icon(iconName)}</span><div class="insight-body"><strong>${main}</strong>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
}

function renderTodayView(root, ctx) {
  const { state, navigate } = ctx;
  const today = todayLocalISO();
  const ga = calculateGestationalAge(state.gestationRef, today);
  const babyLabel = state.babyName ? esc(state.babyName) : 'Bebê';
  const weekPct = ga ? Math.min(100, Math.round((ga.totalDays / 280) * 100)) : 0;

  // Próximos compromissos
  const upcoming = [
    ...state.prenatalAppointments.filter((a) => a.date && a.date >= today && a.status !== 'Realizado' && a.status !== 'Revisado com a equipe')
      .map((a) => ({ date: a.date, time: a.time || '', title: a.title, tag: a.kind === 'exame' ? 'Exame' : 'Pré-natal' })),
    ...state.agendaEvents.filter((e) => e.date && e.date >= today)
      .map((e) => ({ date: e.date, time: e.time || '', title: e.title, tag: e.type || 'Agenda' })),
  ].sort((a, b) => `${a.date}${a.time || '99:99'}`.localeCompare(`${b.date}${b.time || '99:99'}`));

  const examsToBook = state.prenatalAppointments.filter((a) => a.kind === 'exame' && (a.status === 'A marcar' || a.status === 'Realizado'));

  // Rotina e cuidados
  const routine = routineDaySummary(state.routineLogs, today);
  const series = routineRangeSeries(state.routineLogs, today, 7);
  const care = careDay(state, today);
  const waterMl = waterTotalMl(care);
  const waterRef = state.careSettings?.waterRefMl || 2000;
  const careWeek = careRange(state, today, 7);
  const waterAvg = Math.round(careWeek.reduce((a, d) => a + d.water, 0) / careWeek.length);
  const sleepAvg = careWeek.filter((d) => d.sleep !== null);
  const sleepAvgMin = sleepAvg.length ? Math.round(sleepAvg.reduce((a, d) => a + d.sleep, 0) / sleepAvg.length) : null;
  const glucose = glucoseStats(glucoseSeries(state.glucoseReadings, 0));
  const enx = enxovalProgress(state);
  const budget = state.budgetCapCents !== null ? formatBRL(state.budgetCapCents) : null;
  const vac = vaccineSummary(state.vaccines, today);
  const activeSleepMin = sleepElapsedMinutes(state.activeSleep);
  const mamadasWeek = series.reduce((a, d) => a + d.mamadas, 0);

  const nextAppt = upcoming[0];

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h2 class="page-title">Hoje</h2>
        <p class="page-subtitle">O essencial do dia em um lugar, com atalhos de um toque.</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="btn-consulta">${icon('note')} Preparar consulta</button>
        <button type="button" class="btn btn-secondary" id="btn-gestation">${icon('baby')} Gestação</button>
      </div>
    </div>

    <section class="hero">
      <div class="hero-main">
        <span class="hero-kicker">${ga ? 'Idade gestacional' : 'Configurar gestação'}</span>
        <span class="hero-name">${babyLabel}</span>
        ${ga
          ? `<span class="hero-ga">${ga.weeks} sem ${ga.days} d</span>
             <span class="hero-meta">${280 - ga.totalDays} dias para 40 semanas · referência ${state.gestationRef.weeks}s${state.gestationRef.days}d em ${formatDateBR(state.gestationRef.date)}</span>`
          : `<span class="hero-ga">—</span><span class="hero-meta">Informe a data e a idade indicada na última consulta.</span>`}
      </div>
      <div class="hero-side">
        ${ga ? ring(weekPct, `${weekPct}%`) : `<img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+CiAgCiAgPHJlY3QgeD0iNyIgeT0iNCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjIiIGZpbGw9IiMyOTJCMjQiIC8+CiAgPHJlY3QgeD0iNiIgeT0iNiIgd2lkdGg9IjEyIiBoZWlnaHQ9IjciIGZpbGw9IiMyOTJCMjQiIC8+CiAgPHJlY3QgeD0iNyIgeT0iNSIgd2lkdGg9IjEwIiBoZWlnaHQ9IjciIGZpbGw9IiNGNENGQTgiIC8+CiAgPHJlY3QgeD0iOCIgeT0iNCIgd2lkdGg9IjgiIGhlaWdodD0iMiIgZmlsbD0iIzdENUEzQiIgLz4KICA8cmVjdCB4PSIxMCIgeT0iMyIgd2lkdGg9IjQiIGhlaWdodD0iMiIgZmlsbD0iIzdENUEzQiIgLz4KICAKICA8cmVjdCB4PSI5IiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIyIiBmaWxsPSIjMjkyQjI0IiAvPgogIDxyZWN0IHg9IjE0IiB5PSI4IiB3aWR0aD0iMSIgaGVpZ2h0PSIyIiBmaWxsPSIjMjkyQjI0IiAvPgogIDxyZWN0IHg9IjgiIHk9IjEwIiB3aWR0aD0iMiIgaGVpZ2h0PSIxIiBmaWxsPSIjRTM5QThCIiAvPgogIDxyZWN0IHg9IjE0IiB5PSIxMCIgd2lkdGg9IjIiIGhlaWdodD0iMSIgZmlsbD0iI0UzOUE4QiIgLz4KICA8cmVjdCB4PSIxMSIgeT0iMTAiIHdpZHRoPSIyIiBoZWlnaHQ9IjEiIGZpbGw9IiM5MTQ5MzkiIC8+CiAgCiAgPHJlY3QgeD0iNSIgeT0iMTIiIHdpZHRoPSIxNCIgaGVpZ2h0PSI4IiBmaWxsPSIjMjkyQjI0IiAvPgogIDxyZWN0IHg9IjYiIHk9IjEzIiB3aWR0aD0iMTIiIGhlaWdodD0iNiIgZmlsbD0iIzZGOUE3MyIgLz4KICA8cmVjdCB4PSI2IiB5PSIxMyIgd2lkdGg9IjEyIiBoZWlnaHQ9IjIiIGZpbGw9IiM5Q0M0OUEiIC8+CiAgPHJlY3QgeD0iOCIgeT0iMTUiIHdpZHRoPSI4IiBoZWlnaHQ9IjEiIGZpbGw9IiM0RDczNTIiIC8+CiAgPHJlY3QgeD0iNyIgeT0iMjAiIHdpZHRoPSIxMCIgaGVpZ2h0PSIxIiBmaWxsPSIjMjkyQjI0IiAvPgo8L3N2Zz4=" alt="" class="sprite sprite-lg" />`}
      </div>
    </section>

    ${(() => {
      const info = ga ? weekInfo(ga.weeks) : null;
      if (!info) return '';
      return `<section class="card week-card">
        <div class="week-art" style="--px:${info.pixel}">${pixelArt(info.sprite, info.pixel)}</div>
        <div class="week-body">
          <p class="eyebrow">A semana de vocês · ${info.week}</p>
          <h3 style="margin:0">Do tamanho de ${/^[aeiouáéíóú]/i.test(info.fruit) ? 'uma' : 'um'} ${esc(info.fruit)}</h3>
          <p class="help-text">${formatLength(info.lengthCm)} · ${formatWeight(info.weightG)} <span class="muted">(média; cada bebê cresce no seu ritmo)</span></p>
          <p class="help-text muted" style="margin-top:.1rem">Comprimento cabeça-nádega até a 19ª semana; da 20ª em diante, cabeça-calcanhar.</p>
          <p style="margin:.35rem 0 .3rem">${esc(info.dev)}</p>
          <div class="week-tip">${icon('heart')}<span><strong>Para você:</strong> ${esc(info.tip)}</span></div>
        </div>
      </section>`;
    })()}

    <div class="quick-grid" aria-label="Registro rápido">
      <button type="button" class="quick tone-mamada" data-quick="mamada"><span class="quick-icon">${icon('bottle')}</span><strong>Mamada</strong><small>registrar agora</small><span class="quick-plus">+</span></button>
      <button type="button" class="quick tone-troca" data-quick="troca"><span class="quick-icon">${icon('diaper')}</span><strong>Troca</strong><small>registrar agora</small><span class="quick-plus">+</span></button>
      <button type="button" class="quick tone-sono" data-quick="sono"><span class="quick-icon">${icon('moon')}</span><strong>${state.activeSleep ? 'Encerrar sono' : 'Sono'}</strong><small>${state.activeSleep ? `há ${formatDuration(activeSleepMin)}` : 'iniciar cronômetro'}</small><span class="quick-plus">${state.activeSleep ? '■' : '+'}</span></button>
      <button type="button" class="quick tone-anotacao" data-quick="agua"><span class="quick-icon">${icon('droplet')}</span><strong>Água</strong><small>+250 mL</small><span class="quick-plus">+</span></button>
    </div>

    <div class="stat-strip">
      <div class="stat">
        <span class="stat-label">Próximo compromisso</span>
        <span class="stat-val">${nextAppt ? esc(nextAppt.time || 'a definir') : '—'}</span>
        <span class="stat-note">${nextAppt ? `${esc(nextAppt.title)} · ${formatRelativeDay(nextAppt.date, today)}` : 'Nada marcado.'}</span>
      </div>
      <div class="stat ${enx.missing === 0 ? 'ok' : ''}">
        <span class="stat-label">Enxoval</span>
        <span class="stat-val">${enx.missing} <small class="muted" style="font-size:.7rem;font-weight:600">faltam</small></span>
        <span class="stat-note">${enx.owned}/${enx.planned} peças · ${enx.pct}%</span>
      </div>
      <div class="stat">
        <span class="stat-label">Última mamada</span>
        <span class="stat-val">${routine.mamadas.sinceLast !== null ? formatDuration(routine.mamadas.sinceLast) : '—'}</span>
        <span class="stat-note">${routine.mamadas.count} hoje${routine.mamadas.avgGap ? ` · intervalo ${formatDuration(routine.mamadas.avgGap)}` : ''}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Água dela</span>
        <span class="stat-val">${litersLabel(waterMl)}</span>
        <span class="stat-note">referência ${litersLabel(waterRef)} · média ${litersLabel(waterAvg)}</span>
      </div>
    </div>

    <div class="split">
      <div class="stack">
        <section class="card">
          <div class="section-head"><div><h3>O que os registros dizem</h3><p class="help-text">Resumo automático dos últimos 7 dias.</p></div>
            <button type="button" class="btn btn-ghost btn-sm" data-go="bebe">Ver rotina</button></div>
          ${insightRow('bottle', `${mamadasWeek} mamadas em 7 dias`, routine.mamadas.count ? `Hoje: ${routine.mamadas.count}${routine.mamadas.totalMl ? ` · ${routine.mamadas.totalMl} mL na mamadeira` : ''}${routine.mamadas.sinceLast !== null ? ` · última há ${formatDuration(routine.mamadas.sinceLast)}` : ''}` : 'Nenhum registro hoje ainda. Use o atalho acima.')}
          ${insightRow('diaper', `${routine.trocas.count} trocas hoje`, routine.trocas.count ? `${routine.trocas.xixi} com xixi · ${routine.trocas.coco} com cocô` : 'Sem trocas registradas hoje.')}
          ${insightRow('moon', routine.sono.count ? `${formatDuration(routine.sono.total)} de sono hoje` : 'Sono sem registro hoje', routine.sono.count ? `${routine.sono.count} período(s) · maior ${formatDuration(routine.sono.longest)}` : 'Inicie o cronômetro no atalho Sono.')}
          ${insightRow('droplet', `${litersLabel(waterMl)} de água hoje`, `média de ${litersLabel(waterAvg)} nos últimos 7 dias${sleepAvgMin !== null ? ` · sono médio ${formatDuration(sleepAvgMin)}` : ''}`)}
          ${glucose.count ? insightRow('chart', `Glicose: ${glucose.last.value} mg/dL no último registro`, `${plural(glucose.count, 'registro', 'registros')} · média ${glucose.avg} · faixa ${glucose.min}–${glucose.max} mg/dL`) : insightRow('chart', 'Glicose sem registros', 'Adicione medições em Cuidados para ver o gráfico ao longo do tempo.')}
        </section>

        <section class="card">
          <div class="section-head"><div><h3>Mamadas por dia</h3><p class="help-text">Últimos 7 dias.</p></div></div>
          ${barChart(series.map((d) => ({ label: d.label, value: d.mamadas, title: `${formatDateBR(d.day)}: ${d.mamadas} mamada(s)` })), { ariaLabel: 'Mamadas nos últimos 7 dias' })}
        </section>
      </div>

      <div class="stack">
        <section class="card">
          <div class="section-head"><div><h3>Próximos</h3></div><button type="button" class="btn btn-ghost btn-sm" data-go="agenda">Agenda</button></div>
          ${upcoming.length
            ? `<div class="timeline stacked">${upcoming.slice(0, 5).map((a) => `<div class="tl-item"><span class="tl-time">${formatDateBR(a.date)}${a.time ? ` · ${esc(a.time)}` : ''}</span><div class="tl-body">${esc(a.title)} <span class="badge">${esc(a.tag)}</span></div></div>`).join('')}</div>`
            : '<p class="help-text">Nenhum compromisso futuro.</p>'}
          ${examsToBook.length ? `<p class="help-text" style="margin-top:.6rem">${plural(examsToBook.length, 'exame', 'exames')} para marcar ou revisar. <button type="button" class="btn btn-ghost btn-sm" data-go="agenda" data-section="prenatal">Abrir pré-natal</button></p>` : ''}
        </section>

        <section class="card">
          <div class="section-head"><div><h3>Enxoval</h3></div><button type="button" class="btn btn-ghost btn-sm" data-go="enxoval">Abrir</button></div>
          <div class="progress-row"><div class="progress"><div class="progress-fill" style="width:${enx.pct}%"></div></div><span class="progress-num">${enx.pct}%</span></div>
          <p class="help-text" style="margin-top:.5rem">${enx.done} de ${enx.items} itens completos · ${enx.missing} peça(s) faltando${budget ? ` · teto ${budget}` : ''}</p>
        </section>

        <section class="card">
          <div class="section-head"><div><h3>Vacinas</h3></div><button type="button" class="btn btn-ghost btn-sm" data-go="bebe" data-section="vacinas">Abrir</button></div>
          <p class="help-text">${vac.total === 0 ? 'Nenhuma vacina registrada.' : vac.next ? `Próxima prevista: ${esc(vac.next.name)} em ${formatDateBR(vac.next.date)}.` : `${vac.applied.length} dose(s) registradas.`}</p>
        </section>
      </div>
    </div>
  `;

  root.querySelector('#btn-gestation').onclick = () => openGestationModal(ctx);
  root.querySelector('#btn-consulta').onclick = () => ctx.navigate('consulta');
  root.querySelectorAll('[data-go]').forEach((b) => {
    b.onclick = () => ctx.navigate(b.dataset.go, b.dataset.section);
  });
  root.querySelectorAll('[data-quick]').forEach((b) => {
    b.onclick = () => {
      const what = b.dataset.quick;
      if (what === 'mamada') quickLog(ctx, 'mamada', { method: 'Peito' });
      else if (what === 'troca') quickLog(ctx, 'troca', { diaper: 'Xixi' });
      else if (what === 'sono') (state.activeSleep ? stopSleep(ctx) : startSleep(ctx));
      else if (what === 'agua') addWater(ctx, 250);
    };
  });
}

function openGestationModal(ctx) {
  const { state } = ctx;
  const ref = state.gestationRef || { date: todayLocalISO(), weeks: '', days: '' };
  openModal(
    'Gestação',
    `<form id="gestation-form" class="form-grid" novalidate>
      <div class="form-field full">
        <label for="baby-name">Nome do bebê (opcional)</label>
        <input id="baby-name" type="text" value="${esc(state.babyName)}" placeholder="Deixe vazio para mostrar Bebê" />
      </div>
      <div class="form-field full">
        <label for="ref-date">Data da última referência</label>
        <input id="ref-date" type="date" max="${todayLocalISO()}" value="${esc(ref.date)}" />
      </div>
      <div class="form-field">
        <label for="ref-weeks">Semanas nessa data</label>
        <input id="ref-weeks" type="number" min="0" max="45" step="1" value="${esc(ref.weeks)}" />
      </div>
      <div class="form-field">
        <label for="ref-days">Dias (0 a 6)</label>
        <input id="ref-days" type="number" min="0" max="6" step="1" value="${esc(ref.days)}" />
      </div>
      <p class="help-text form-field full">A idade gestacional é calculada a partir dessa referência. Nada aqui substitui a conta da equipe de pré-natal.</p>
      <div id="gest-error" class="field-error form-field full" role="alert"></div>
      <div class="form-field full btn-row">
        <button type="submit" class="btn btn-primary">Salvar</button>
        <button type="button" class="btn btn-secondary" id="gest-cancel">Cancelar</button>
      </div>
    </form>`,
    (body, close) => {
      body.querySelector('#gest-cancel').onclick = close;
      body.querySelector('#gestation-form').onsubmit = (e) => {
        e.preventDefault();
        const err = body.querySelector('#gest-error');
        const babyName = body.querySelector('#baby-name').value.trim();
        const date = body.querySelector('#ref-date').value.trim();
        const weeks = Number(body.querySelector('#ref-weeks').value);
        const days = Number(body.querySelector('#ref-days').value);
        const wantsRef = date || body.querySelector('#ref-weeks').value !== '';
        let nextRef = null;
        if (wantsRef) {
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayLocalISO()) { err.textContent = 'Informe uma data válida e não futura.'; return; }
          if (!Number.isInteger(weeks) || weeks < 0 || weeks > 45 || !Number.isInteger(days) || days < 0 || days > 6) {
            err.textContent = 'Use semanas inteiras (0 a 45) e dias de 0 a 6.'; return;
          }
          nextRef = { date, weeks, days };
        }
        if (ctx.updateState((s) => { s.babyName = babyName; s.gestationRef = nextRef; })) close();
      };
    }
  );
}

return { openGestationModal, renderTodayView };
})();
__m['js/views/appointment.js'] = (function () {
const { escapeHtml: esc, openModal, confirmAction } = __m['js/components.js'];
const { generateId } = __m['js/state.js'];
const { todayLocalISO, formatDateBR } = __m['js/calculations.js'];




const STATUSES = ['A marcar', 'Marcado', 'Realizado', 'Revisado com a equipe'];
const TITLES = {
  agenda: ['Consulta odontológica', 'Aula de gestante', 'Visita à maternidade', 'Sessão de fotos', 'Encontro com a doula'],
  consulta: ['Consulta de pré-natal', 'Consulta com obstetra', 'Consulta de alto risco', 'Retorno ao pré-natal'],
  exame: ['Ultrassom', 'Exame de sangue', 'Curva glicêmica', 'Teste rápido', 'Cardiotocografia', 'Cultura de urina'],
};

function removeAppointment(ctx, record, source) {
  const question = source === 'prenatal'
    ? 'Excluir este registro de pré-natal? Ele também sai do calendário.'
    : 'Excluir este compromisso?';
  if (!confirmAction(question)) return;
  ctx.updateState((s) => {
    if (source === 'prenatal') s.prenatalAppointments = s.prenatalAppointments.filter((r) => r.id !== record.id);
    else s.agendaEvents = s.agendaEvents.filter((r) => r.id !== record.id);
  });
}

function setAppointmentStatus(ctx, record, status) {
  ctx.updateState((s) => {
    const target = s.prenatalAppointments.find((r) => r.id === record.id);
    if (target) target.status = status;
  });
}

function openAppointment(ctx, existing = null, source = 'agenda', initialDate = '') {
  const r = existing || { title: '', type: '', date: initialDate || todayLocalISO(), time: '', location: '', notes: '' };
  let kind = source === 'prenatal' ? (r.kind === 'exame' ? 'exame' : 'consulta') : 'agenda';
  const status = r.status || (r.date ? 'Marcado' : 'A marcar');

  const kindOptions = [
    ['agenda', 'Compromisso'],
    ['consulta', 'Consulta de pré-natal'],
    ['exame', 'Exame'],
  ];

  openModal(
    existing ? 'Editar registro' : 'Novo registro',
    `<form id="appt-form" class="stack" novalidate>
      <div class="segmented" role="group" aria-label="Tipo de registro">
        ${kindOptions.map(([k, label]) => `<button type="button" data-kind="${k}" class="${k === kind ? 'active' : ''}" aria-pressed="${k === kind}">${label}</button>`).join('')}
      </div>
      <div class="form-field">
        <label for="ap-title">Título</label>
        <input id="ap-title" value="${esc(r.title)}" maxlength="120" placeholder="Ex.: Ultrassom morfológico" />
        <div class="chip-row" id="ap-suggest"></div>
      </div>
      <div class="form-grid">
        <div class="form-field"><label for="ap-date">Data</label><input type="date" id="ap-date" value="${esc(r.date)}"></div>
        <div class="form-field"><label for="ap-time">Horário</label><input type="time" id="ap-time" value="${esc(r.time)}"></div>
      </div>
      <div class="form-field"><label for="ap-loc">Local (opcional)</label><input id="ap-loc" value="${esc(r.location)}" placeholder="Clínica, hospital, endereço"></div>
      <div class="form-field" id="ap-status-group">
        <label>Status no pré-natal</label>
        <div class="chip-row" id="ap-status"></div>
      </div>
      <details class="fold" id="ap-notes-fold"><summary>Notas e lembretes <span class="fold-chev">›</span></summary>
        <div class="fold-body"><div class="form-field"><label for="ap-notes">Anotações</label><textarea id="ap-notes" placeholder="O que levar, perguntas, resultado">${esc(r.notes)}</textarea></div></div>
      </details>
      <p class="field-error" id="ap-error" role="alert"></p>
      <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="ap-cancel">Cancelar</button></div>
    </form>`,
    (body, close) => {
      const el = (id) => body.querySelector(`#ap-${id}`);
      let chosenStatus = status;

      const drawSuggest = () => {
        const list = TITLES[kind] || [];
        el('suggest').innerHTML = list.map((t) => `<button type="button" class="chip" data-sug="${esc(t)}">${esc(t)}</button>`).join('');
        el('suggest').querySelectorAll('[data-sug]').forEach((b) => {
          b.onclick = () => { el('title').value = b.dataset.sug; el('title').focus(); };
        });
      };
      const drawStatus = () => {
        el('status').innerHTML = STATUSES.map((s) => `<button type="button" class="chip ${s === chosenStatus ? 'active' : ''}" data-status="${esc(s)}">${esc(s)}</button>`).join('');
        el('status').querySelectorAll('[data-status]').forEach((b) => {
          b.onclick = () => { chosenStatus = b.dataset.status; drawStatus(); };
        });
      };
      const sync = () => {
        el('status-group').hidden = kind === 'agenda';
        body.querySelectorAll('[data-kind]').forEach((b) => {
          const active = b.dataset.kind === kind;
          b.classList.toggle('active', active);
          b.setAttribute('aria-pressed', active);
        });
        drawSuggest();
      };

      body.querySelectorAll('[data-kind]').forEach((b) => {
        b.onclick = () => { kind = b.dataset.kind; sync(); };
      });
      drawStatus();
      sync();
      el('date').addEventListener('change', () => {
        if (!existing && el('date').value && chosenStatus === 'A marcar') { chosenStatus = 'Marcado'; drawStatus(); }
      });
      el('cancel').onclick = close;

      body.querySelector('form').onsubmit = (e) => {
        e.preventDefault();
        const title = el('title').value.trim();
        const date = el('date').value;
        const time = el('time').value;
        const err = el('error');
        if (!title) { err.textContent = 'Informe o título.'; el('title').focus(); return; }
        if (kind === 'agenda' && !date) { err.textContent = 'Informe a data do compromisso.'; el('date').focus(); return; }
        const general = kind === 'agenda';
        const record = {
          id: existing?.id || generateId(general ? 'evt' : 'pre'),
          title, date, time,
          location: el('loc').value.trim(),
          notes: el('notes').value.trim(),
          ...(general ? { type: 'Compromisso' } : { kind, status: chosenStatus }),
        };
        const ok = ctx.updateState((s) => {
          const key = general ? 'agendaEvents' : 'prenatalAppointments';
          if (existing) {
            s[key] = s[key].map((a) => (a.id === existing.id ? record : a));
            // Troca de tipo: remove o registro da coleção antiga.
            const other = general ? 'prenatalAppointments' : 'agendaEvents';
            s[other] = s[other].filter((a) => a.id !== existing.id);
          } else {
            s[key].push(record);
          }
        });
        if (ok) close();
      };
    }
  );
}

function quickAddQuestion(ctx) {
  openModal('Nova pergunta para a equipe', `<form id="q-form" class="stack">
    <div class="form-field"><label for="q-text">Pergunta</label><textarea id="q-text" placeholder="Ex.: preciso repetir o ultrassom?"></textarea></div>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="q-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#q-cancel').onclick = close;
    body.querySelector('#q-form').onsubmit = (e) => {
      e.preventDefault();
      const text = body.querySelector('#q-text').value.trim();
      if (!text) return;
      if (ctx.updateState((s) => s.prenatalQuestions.push({ id: generateId('q'), text, done: false }))) close();
    };
  });
}

function appointmentLabel(record, source) {
  if (source === 'prenatal') return record.kind === 'exame' ? 'Exame' : 'Pré-natal';
  return record.type || 'Compromisso';
}

function appointmentWhen(record) {
  return `${formatDateBR(record.date)}${record.time ? ` · ${record.time}` : ''}`;
}

return { appointmentLabel, appointmentWhen, openAppointment, quickAddQuestion, removeAppointment, setAppointmentStatus };
})();
__m['js/views/agenda.js'] = (function () {
const { todayLocalISO, formatDateBR, parseLocalDate, isoFromDate, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, confirmAction } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { openAppointment, removeAppointment, setAppointmentStatus, quickAddQuestion } = __m['js/views/appointment.js'];
const { generateId } = __m['js/state.js'];






const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const fullFmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

let tab = 'calendario';
let mode = 'month';
let anchor = todayLocalISO();
let selected = '';

const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monday = (d) => add(d, -((d.getDay() + 6) % 7));
const order = (a, b) => `${a.record.date}${a.record.time || '99:99'}`.localeCompare(`${b.record.date}${b.record.time || '99:99'}`);

function allRecords(state) {
  return [
    ...state.agendaEvents.map((record) => ({ record, source: 'agenda' })),
    ...state.prenatalAppointments.filter((r) => r.date).map((record) => ({ record, source: 'prenatal' })),
  ].filter(({ record }) => parseLocalDate(record.date)).sort(order);
}

function renderAgendaView(root, ctx) {
  const { state } = ctx;
  if (ctx.section) { tab = ctx.section; ctx.section = undefined; }
  const today = todayLocalISO();

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Planejamento</p>
        <h2 class="page-title">Agenda</h2>
        <p class="page-subtitle">Consultas, exames e compromissos no mesmo calendário. Um registro serve às duas seções.</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="btn-new">${icon('plus')} Novo</button>
      </div>
    </div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab-btn ${tab === 'calendario' ? 'active' : ''}" data-tab="calendario" role="tab" aria-selected="${tab === 'calendario'}">Calendário</button>
      <button type="button" class="tab-btn ${tab === 'prenatal' ? 'active' : ''}" data-tab="prenatal" role="tab" aria-selected="${tab === 'prenatal'}">Pré-natal</button>
    </div>
    <div id="agenda-body"></div>
  `;

  root.querySelector('#btn-new').onclick = () => openAppointment(ctx, null, tab === 'prenatal' ? 'prenatal' : 'agenda', selected || today);
  root.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => { tab = b.dataset.tab; renderAgendaView(root, ctx); };
  });

  const body = root.querySelector('#agenda-body');
  if (tab === 'calendario') renderCalendar(body, ctx);
  else renderPrenatal(body, ctx);
}

function renderCalendar(body, ctx) {
  const { state } = ctx;
  const today = todayLocalISO();
  const pivot = parseLocalDate(anchor) || parseLocalDate(today);
  const first = mode === 'month' ? new Date(pivot.getFullYear(), pivot.getMonth(), 1) : monday(pivot);
  const last = mode === 'month' ? new Date(pivot.getFullYear(), pivot.getMonth() + 1, 0) : add(first, 6);
  const from = isoFromDate(first);
  const to = isoFromDate(last);
  const all = allRecords(state);
  const shown = mode === 'list'
    ? all.filter(({ record }) => record.date >= today)
    : all.filter(({ record }) => (selected ? record.date === selected : record.date >= from && record.date <= to));

  const counts = new Map();
  for (const { record } of all) counts.set(record.date, (counts.get(record.date) || 0) + 1);

  const start = mode === 'month' ? monday(first) : first;
  const gridLast = mode === 'month' ? add(monday(last), 6) : last;
  let cells = '';
  for (let d = start; d <= gridLast; d = add(d, 1)) {
    const value = isoFromDate(d);
    const count = counts.get(value) || 0;
    const outside = d < first || d > last;
    cells += `<button type="button" class="cal-day ${outside ? 'outside' : ''} ${value === today ? 'is-today' : ''}" data-day="${value}" aria-pressed="${value === selected}" aria-label="${fullFmt.format(d)}${count ? `, ${plural(count, 'registro', 'registros')}` : ''}">
      <span class="cal-num">${d.getDate()}</span>
      <span class="cal-dots" aria-hidden="true">${Array.from({ length: Math.min(count, 3) }, () => '<i></i>').join('')}</span>
    </button>`;
  }

  const heading = mode === 'month'
    ? monthFmt.format(first).replace(/^./, (c) => c.toLocaleUpperCase('pt-BR'))
    : mode === 'week' ? `${formatDateBR(from)} a ${formatDateBR(to)}` : 'Todos os próximos';

  body.innerHTML = `
    <section class="card">
      <div class="cal-toolbar">
        <div class="segmented" role="group" aria-label="Visualização">
          ${[['week', 'Semana'], ['month', 'Mês'], ['list', 'Lista']].map(([v, l]) => `<button type="button" data-mode="${v}" class="${v === mode ? 'active' : ''}" aria-pressed="${v === mode}">${l}</button>`).join('')}
        </div>
        ${mode !== 'list' ? `<div class="btn-row">
          <button type="button" class="btn btn-secondary btn-sm" data-shift="-1" aria-label="${mode === 'week' ? 'Semana anterior' : 'Mês anterior'}">${icon('arrowLeft')}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-shift="0">Hoje</button>
          <button type="button" class="btn btn-secondary btn-sm" data-shift="1" aria-label="${mode === 'week' ? 'Próxima semana' : 'Próximo mês'}">${icon('arrowRight')}</button>
        </div>` : ''}
      </div>
      ${mode !== 'list' ? `<h4 class="cal-period" aria-live="polite">${heading}</h4><div class="cal-grid">${weekdays.map((d) => `<span class="cal-wd">${d}</span>`).join('')}${cells}</div>` : ''}
    </section>

    <section class="card">
      <div class="section-head">
        <div><h3>${selected && mode !== 'list' ? fullFmt.format(parseLocalDate(selected)).replace(/^./, (c) => c.toLocaleUpperCase('pt-BR')) : mode === 'list' ? 'Próximos registros' : 'No período'}</h3>
        <p class="help-text">${plural(shown.length, 'registro', 'registros')}.</p></div>
        <div class="btn-row">
          ${selected && mode !== 'list' ? `<button type="button" class="btn btn-ghost btn-sm" id="clear-day">Ver período</button>` : ''}
          <button type="button" class="btn btn-secondary btn-sm" id="add-day">${icon('plus')} ${selected && mode !== 'list' ? 'Neste dia' : 'Adicionar'}</button>
        </div>
      </div>
      ${shown.length
        ? shown.map(({ record: r, source }, i) => `
          <div class="list-item">
            <div class="li-main">
              <div class="hstack" style="gap:.4rem">
                <span class="badge ${source === 'prenatal' ? 'badge-ok' : 'badge-sky'}">${source === 'prenatal' ? (r.kind === 'exame' ? 'Exame' : 'Pré-natal') : 'Compromisso'}</span>
                <span class="mono-num" style="font-size:.8rem;font-weight:700">${formatDateBR(r.date)}${r.time ? ` · ${esc(r.time)}` : ''}</span>
                ${r.status ? `<span class="badge ${r.status === 'A marcar' ? 'badge-warn' : r.status === 'Realizado' ? 'badge-ok' : ''}">${esc(r.status)}</span>` : ''}
              </div>
              <div style="margin-top:.2rem"><strong>${esc(r.title)}</strong></div>
              ${r.location ? `<div class="help-text">${esc(r.location)}</div>` : ''}
              ${r.notes ? `<div class="help-text note-text">${esc(r.notes)}</div>` : ''}
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary btn-sm" data-edit="${i}">Abrir</button>
              <button type="button" class="icon-btn danger" data-del="${i}" aria-label="Excluir ${esc(r.title)}">${icon('trash')}</button>
            </div>
          </div>`).join('')
        : `<p class="help-text">${selected ? 'Nada marcado neste dia.' : 'Nenhum registro no período.'}</p>`}
    </section>
  `;

  body.querySelectorAll('[data-mode]').forEach((b) => {
    b.onclick = () => { mode = b.dataset.mode; if (selected) anchor = selected; selected = ''; renderAgendaView(body.closest('.view-root'), ctx); };
  });
  body.querySelectorAll('[data-shift]').forEach((b) => {
    const shift = Number(b.dataset.shift);
    b.onclick = () => {
      anchor = shift === 0 ? today : isoFromDate(mode === 'week' ? add(pivot, 7 * shift) : new Date(pivot.getFullYear(), pivot.getMonth() + shift, 1));
      selected = '';
      renderAgendaView(body.closest('.view-root'), ctx);
    };
  });
  body.querySelectorAll('[data-day]').forEach((b) => {
    b.onclick = () => {
      selected = selected === b.dataset.day ? '' : b.dataset.day;
      if (selected && (selected < from || selected > to)) anchor = selected;
      renderAgendaView(body.closest('.view-root'), ctx);
    };
  });
  body.querySelector('#clear-day')?.addEventListener('click', () => { selected = ''; renderAgendaView(body.closest('.view-root'), ctx); });
  body.querySelector('#add-day').onclick = () => openAppointment(ctx, null, 'agenda', selected || (mode === 'list' ? today : anchor));
  body.querySelectorAll('[data-edit]').forEach((b) => {
    b.onclick = () => { const { record, source } = shown[Number(b.dataset.edit)]; openAppointment(ctx, record, source); };
  });
  body.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => { const { record, source } = shown[Number(b.dataset.del)]; removeAppointment(ctx, record, source); };
  });
}

function renderPrenatal(body, ctx) {
  const { state } = ctx;
  const active = state.prenatalAppointments.filter((a) => a.status !== 'Realizado' && a.status !== 'Revisado com a equipe');
  const history = state.prenatalAppointments.filter((a) => a.status === 'Realizado' || a.status === 'Revisado com a equipe');
  const toBook = active.filter((a) => a.status === 'A marcar');
  const openQuestions = state.prenatalQuestions.filter((q) => !q.done);

  body.innerHTML = `
    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Em acompanhamento</span><span class="stat-val">${active.length}</span><span class="stat-note">${toBook.length} a marcar</span></div>
      <div class="stat"><span class="stat-label">Histórico</span><span class="stat-val">${history.length}</span><span class="stat-note">realizados e revisados</span></div>
      <div class="stat"><span class="stat-label">Perguntas abertas</span><span class="stat-val">${openQuestions.length}</span><span class="stat-note">para levar à consulta</span></div>
    </div>

    <section class="card">
      <div class="section-head"><div><h3>Em acompanhamento</h3><p class="help-text">O status só muda por ação sua. “Revisado com a equipe” não indica resultado normal.</p></div>
        <button type="button" class="btn btn-primary btn-sm" id="new-prenatal">${icon('plus')} Consulta ou exame</button></div>
      ${active.length ? active.map((a) => `
        <div class="list-item">
          <div class="li-main">
            <div class="hstack" style="gap:.4rem">
              <span class="badge badge-ok">${a.kind === 'exame' ? 'Exame' : 'Consulta'}</span>
              <span class="mono-num" style="font-size:.8rem;font-weight:700">${a.date ? formatDateBR(a.date) : 'Data a definir'}${a.time ? ` · ${esc(a.time)}` : ''}</span>
            </div>
            <div style="margin-top:.2rem"><strong>${esc(a.title)}</strong></div>
            ${a.location ? `<div class="help-text">${esc(a.location)}</div>` : ''}
            ${a.notes ? `<div class="help-text note-text">${esc(a.notes)}</div>` : ''}
            <div class="chip-row" style="margin-top:.4rem">
              ${['A marcar', 'Marcado', 'Realizado', 'Revisado com a equipe'].map((s) => `<button type="button" class="chip ${a.status === s ? 'active' : ''}" data-set-status="${a.id}" data-status="${esc(s)}">${esc(s)}</button>`).join('')}
            </div>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-secondary btn-sm" data-edit="${a.id}">Abrir</button>
            <button type="button" class="icon-btn danger" data-del="${a.id}" aria-label="Excluir ${esc(a.title)}">${icon('trash')}</button>
          </div>
        </div>`).join('') : '<p class="help-text">Nenhuma consulta ou exame em aberto.</p>'}
    </section>

    <details class="fold">
      <summary>Histórico (${history.length}) <span class="fold-chev">›</span></summary>
      <div class="fold-body">
        ${history.length ? history.map((a) => `
          <div class="list-item">
            <div class="li-main"><strong>${esc(a.title)}</strong> <span class="badge badge-ok">${esc(a.status)}</span>
              <div class="help-text">${formatDateBR(a.date)}${a.time ? ` · ${esc(a.time)}` : ''}${a.location ? ` · ${esc(a.location)}` : ''}</div>
              ${a.notes ? `<div class="help-text note-text">${esc(a.notes)}</div>` : ''}
            </div>
            <div class="btn-row">
              <button type="button" class="btn btn-secondary btn-sm" data-edit="${a.id}">Abrir</button>
              <button type="button" class="icon-btn danger" data-del="${a.id}" aria-label="Excluir ${esc(a.title)}">${icon('trash')}</button>
            </div>
          </div>`).join('') : '<p class="help-text">Nada no histórico ainda.</p>'}
      </div>
    </details>

    <section class="card">
      <div class="section-head"><div><h3>Perguntas para a equipe</h3><p class="help-text">Marque quando levar a pergunta à consulta.</p></div></div>
      <form id="q-inline" class="inline-input" style="margin-bottom:.5rem">
        <input type="text" id="q-input" maxlength="200" placeholder="Nova pergunta e Enter" aria-label="Nova pergunta">
        <button type="submit" class="btn btn-primary btn-sm">${icon('plus')}</button>
      </form>
      ${state.prenatalQuestions.length ? state.prenatalQuestions.map((q) => `
        <div class="check-row">
          <input type="checkbox" class="check-box" data-toggle-q="${q.id}" ${q.done ? 'checked' : ''} aria-label="${esc(q.text)}">
          <div class="check-body"><span class="${q.done ? 'done-text' : ''}">${esc(q.text)}</span></div>
          <button type="button" class="icon-btn danger" data-del-q="${q.id}" aria-label="Excluir pergunta">${icon('trash')}</button>
        </div>`).join('') : '<p class="help-text">Nenhuma pergunta anotada.</p>'}
    </section>
  `;

  body.querySelector('#new-prenatal').onclick = () => openAppointment(ctx, null, 'prenatal', todayLocalISO());
  body.querySelectorAll('[data-edit]').forEach((b) => {
    b.onclick = () => {
      const rec = state.prenatalAppointments.find((x) => x.id === b.dataset.edit);
      if (rec) openAppointment(ctx, rec, 'prenatal');
    };
  });
  body.querySelectorAll('[data-del]').forEach((b) => {
    b.onclick = () => {
      const rec = state.prenatalAppointments.find((x) => x.id === b.dataset.del);
      if (rec) removeAppointment(ctx, rec, 'prenatal');
    };
  });
  body.querySelectorAll('[data-set-status]').forEach((b) => {
    b.onclick = () => {
      const rec = state.prenatalAppointments.find((x) => x.id === b.dataset.setStatus);
      if (rec) setAppointmentStatus(ctx, rec, b.dataset.status);
    };
  });
  body.querySelector('#q-inline').onsubmit = (e) => {
    e.preventDefault();
    const input = body.querySelector('#q-input');
    const text = input.value.trim();
    if (!text) return;
    ctx.updateState((s) => s.prenatalQuestions.push({ id: generateId('q'), text, done: false }));
    body.querySelector('#q-input')?.focus();
  };
  body.querySelectorAll('[data-toggle-q]').forEach((cb) => {
    cb.onchange = () => ctx.updateState((s) => {
      const q = s.prenatalQuestions.find((x) => x.id === cb.dataset.toggleQ);
      if (q) q.done = cb.checked;
    });
  });
  body.querySelectorAll('[data-del-q]').forEach((b) => {
    b.onclick = () => {
      if (!confirmAction('Excluir esta pergunta?')) return;
      ctx.updateState((s) => { s.prenatalQuestions = s.prenatalQuestions.filter((x) => x.id !== b.dataset.delQ); });
    };
  });
}

return { renderAgendaView };
})();
__m['js/views/glucose.js'] = (function () {
const { glucoseSeries, glucoseStats, GLUCOSE_CONTEXTS, todayLocalISO, nowTimeHM, formatDateBR, formatDateShort, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, openModal, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { lineChart } = __m['js/charts.js'];
const { addGlucose } = __m['js/actions.js'];






function glucoseCardHtml(state) {
  const all = glucoseSeries(state.glucoseReadings, 0);
  const stats = glucoseStats(all);
  const shown = glucoseSeries(state.glucoseReadings, 20);
  const refMin = state.careSettings?.glucoseRefMin;
  const refMax = state.careSettings?.glucoseRefMax;
  const hasRef = Number.isFinite(refMin) && Number.isFinite(refMax);

  const points = shown.map((r) => ({
    label: formatDateShort(r.date),
    value: r.value,
    title: `${formatDateBR(r.date)}${r.time ? ` ${r.time}` : ''} · ${r.value} mg/dL${r.context ? ` · ${r.context}` : ''}`,
  }));

  return `
    <section class="card chart-card">
      <div class="chart-head">
        <div>
          <p class="eyebrow">Glicose</p>
          <h3 style="margin:0">${stats.count ? `${stats.last.value} <small style="font-size:.7rem;font-weight:600;color:var(--ink-faint)">mg/dL no último registro</small>` : 'Sem registros'}</h3>
          <p class="help-text">${stats.count ? `${plural(stats.count, 'medição', 'medições')} · média ${stats.avg} · mínima ${stats.min} · máxima ${stats.max} mg/dL` : 'Registre as medições para acompanhar a linha do tempo.'}</p>
        </div>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary btn-sm" id="glu-ref">${icon('scale')} Faixa de referência</button>
        </div>
      </div>

      <form id="glu-form" class="hstack" style="gap:.4rem;margin:.3rem 0 .6rem">
        <input id="glu-value" type="number" inputmode="numeric" min="20" max="900" step="1" placeholder="mg/dL" aria-label="Valor da glicose" style="max-width:110px;padding:.45rem .6rem;border:1px solid var(--line-strong);border-radius:var(--r-pill);font:inherit;font-size:.88rem">
        <div class="chip-row" id="glu-context" role="group" aria-label="Momento da medição"></div>
        <button type="submit" class="btn btn-primary btn-sm">Registrar</button>
      </form>

      ${points.length ? lineChart(points, { refMin: hasRef ? refMin : undefined, refMax: hasRef ? refMax : undefined, ariaLabel: 'Glicose ao longo do tempo', height: 200 })
        : `<div class="chart-empty">O gráfico aparece a partir do primeiro registro.<br>${icon('chart')}</div>`}

      ${hasRef ? `<p class="help-text" style="margin-top:.3rem">Faixa informada por você: ${refMin}–${refMax} mg/dL. O app não interpreta os valores.</p>` : '<p class="help-text" style="margin-top:.3rem">O app mostra os valores registrados e não interpreta resultados. A faixa é opcional e serve só como linha visual.</p>'}

      ${all.length ? `<details class="fold" style="margin-top:.6rem"><summary>Ver medições (${all.length}) <span class="fold-chev">›</span></summary>
        <div class="fold-body">
          ${[...all].reverse().slice(0, 40).map((r) => `
            <div class="list-item">
              <div class="li-main"><strong class="mono-num">${r.value} mg/dL</strong> <span class="badge">${esc(r.context || 'Sem contexto')}</span>
                <div class="help-text">${formatDateBR(r.date)}${r.time ? ` · ${esc(r.time)}` : ''}${r.notes ? ` · ${esc(r.notes)}` : ''}</div>
              </div>
              <button type="button" class="icon-btn danger" data-del-glu="${r.id}" aria-label="Excluir medição">${icon('trash')}</button>
            </div>`).join('')}
        </div></details>` : ''}
    </section>`;
}

function bindGlucoseCard(root, ctx) {
  const { state } = ctx;
  let context = 'Jejum';

  const drawContext = () => {
    const box = root.querySelector('#glu-context');
    if (!box) return;
    box.innerHTML = GLUCOSE_CONTEXTS.map((c) => `<button type="button" class="chip ${c === context ? 'active' : ''}" data-ctx="${esc(c)}">${esc(c)}</button>`).join('');
    box.querySelectorAll('[data-ctx]').forEach((b) => {
      b.onclick = () => { context = b.dataset.ctx; drawContext(); };
    });
  };
  drawContext();

  const form = root.querySelector('#glu-form');
  if (form) {
    form.onsubmit = (e) => {
      e.preventDefault();
      const input = root.querySelector('#glu-value');
      const value = Number(input.value);
      if (!Number.isFinite(value) || value < 20 || value > 900) {
        toast('Informe um valor entre 20 e 900 mg/dL');
        input.focus();
        return;
      }
      addGlucose(ctx, { date: todayLocalISO(), time: nowTimeHM(), value: Math.round(value), context });
    };
  }

  root.querySelector('#glu-ref')?.addEventListener('click', () => {
    const s = state.careSettings || {};
    openModal('Faixa de referência (opcional)', `<form id="ref-form" class="stack">
      <p class="help-text">Se a equipe informou uma faixa, registre aqui só para desenhar a linha no gráfico. O app não classifica nem interpreta os valores.</p>
      <div class="form-grid">
        <div class="form-field"><label for="ref-min">Mínimo (mg/dL)</label><input id="ref-min" type="number" min="0" max="900" value="${Number.isFinite(s.glucoseRefMin) ? s.glucoseRefMin : ''}" placeholder="ex.: 70"></div>
        <div class="form-field"><label for="ref-max">Máximo (mg/dL)</label><input id="ref-max" type="number" min="0" max="900" value="${Number.isFinite(s.glucoseRefMax) ? s.glucoseRefMax : ''}" placeholder="ex.: 140"></div>
      </div>
      <p class="field-error" id="ref-err" role="alert"></p>
      <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="ref-clear">Remover faixa</button></div>
    </form>`, (body, close) => {
      const save = (min, max) => {
        if (ctx.updateState((st) => { st.careSettings = { ...(st.careSettings || {}), glucoseRefMin: min, glucoseRefMax: max }; })) close();
      };
      body.querySelector('#ref-clear').onclick = () => save(null, null);
      body.querySelector('#ref-form').onsubmit = (e) => {
        e.preventDefault();
        const min = body.querySelector('#ref-min').value.trim();
        const max = body.querySelector('#ref-max').value.trim();
        const nMin = min === '' ? null : Number(min);
        const nMax = max === '' ? null : Number(max);
        if ((nMin === null) !== (nMax === null) || (nMin !== null && (!Number.isFinite(nMin) || !Number.isFinite(nMax) || nMin >= nMax))) {
          body.querySelector('#ref-err').textContent = 'Informe os dois valores, com o mínimo menor que o máximo.';
          return;
        }
        save(nMin, nMax);
      };
    });
  });

  root.querySelectorAll('[data-del-glu]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.delGlu;
      const removed = state.glucoseReadings.find((r) => r.id === id);
      if (!removed) return;
      const ok = ctx.updateState((st) => { st.glucoseReadings = st.glucoseReadings.filter((r) => r.id !== id); });
      if (ok) toast('Medição excluída', { label: 'Desfazer', run: () => ctx.updateState((st) => st.glucoseReadings.push(removed)) });
    };
  });
}

return { bindGlucoseCard, glucoseCardHtml };
})();
__m['js/views/cuidados.js'] = (function () {
const { todayLocalISO, formatDateBR, formatDuration, litersLabel, addDaysISO, parseLocalDate, careDay, waterTotalMl, careRange, symptomCounts, formatRelativeDay, nowTimeHM, contractionStats, formatClock, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, openModal, confirmAction, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { barChart } = __m['js/charts.js'];
const { generateId } = __m['js/state.js'];
const { addWater, setCareSleep, addSymptom } = __m['js/actions.js'];
const { glucoseCardHtml, bindGlucoseCard } = __m['js/views/glucose.js'];








let tab = 'listas';
let careDayISO = todayLocalISO();
const openLists = new Set(['prep-mala']);

const SYMPTOMS = ['Dor de cabeça', 'Enjoo', 'Mal-estar', 'Tontura', 'Azia', 'Cólica', 'Inchaço'];

function renderCuidadosView(root, ctx) {
  if (ctx.section) { tab = ctx.section; ctx.section = undefined; }

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Organização da família</p>
        <h2 class="page-title">Cuidados</h2>
        <p class="page-subtitle">Listas de preparação e o diário da mãe, com retorno do que foi registrado.</p>
      </div>
      <div class="btn-row" id="cuidados-actions"></div>
    </div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab-btn ${tab === 'listas' ? 'active' : ''}" data-tab="listas" role="tab" aria-selected="${tab === 'listas'}">Listas</button>
      <button type="button" class="tab-btn ${tab === 'mae' ? 'active' : ''}" data-tab="mae" role="tab" aria-selected="${tab === 'mae'}">Cuidado da mãe</button>
      <button type="button" class="tab-btn ${tab === 'parto' ? 'active' : ''}" data-tab="parto" role="tab" aria-selected="${tab === 'parto'}">Parto</button>
    </div>
    <div id="cuidados-body"></div>
  `;

  root.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => { tab = b.dataset.tab; renderCuidadosView(root, ctx); };
  });

  const body = root.querySelector('#cuidados-body');
  if (tab === 'listas') renderLists(body, ctx, root.querySelector('#cuidados-actions'));
  else if (tab === 'parto') renderParto(body, ctx, root.querySelector('#cuidados-actions'));
  else renderCare(body, ctx, root.querySelector('#cuidados-actions'));
}

/* ------------------------------ listas ------------------------------ */

function renderLists(body, ctx, actions) {
  const { state } = ctx;
  const groups = [
    { module: 'preparativos', title: 'Preparativos', hint: 'Malas, documentos e casa.' },
    { module: 'cuidado', title: 'Cuidado com a mãe', hint: 'Apoio, refeições e assuntos para a equipe.' },
  ];

  actions.innerHTML = `
    <button type="button" class="btn btn-secondary" id="toggle-all">${icon('chevronDown')} Expandir tudo</button>
    <button type="button" class="btn btn-primary" id="new-list">${icon('plus')} Nova lista</button>
  `;

  const totalTasks = state.lists.reduce((a, l) => a + l.tasks.length, 0);
  const doneTasks = state.lists.reduce((a, l) => a + l.tasks.filter((t) => t.done).length, 0);

  body.innerHTML = `
    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Tarefas</span><span class="stat-val">${doneTasks}/${totalTasks}</span><span class="stat-note">concluídas</span></div>
      <div class="stat"><span class="stat-label">Listas</span><span class="stat-val">${state.lists.length}</span><span class="stat-note">em duas seções</span></div>
      <div class="stat"><span class="stat-label">Progresso</span><span class="stat-val">${totalTasks ? Math.round((doneTasks / totalTasks) * 100) : 0}%</span>
        <span class="stat-note">${totalTasks - doneTasks} em aberto</span></div>
    </div>
    ${groups.map((g) => {
      const lists = state.lists.filter((l) => l.module === g.module);
      return `<section style="margin-bottom:1.2rem">
        <div class="divider-label">${esc(g.title)} · ${esc(g.hint)}</div>
        ${lists.length ? lists.map((list) => foldHtml(list)).join('') : `<p class="help-text">Nenhuma lista nesta seção.</p>`}
      </section>`;
    }).join('')}
  `;

  actions.querySelector('#new-list').onclick = () => openListModal(ctx, null);
  actions.querySelector('#toggle-all').onclick = () => {
    const allOpen = state.lists.every((l) => openLists.has(l.id));
    state.lists.forEach((l) => (allOpen ? openLists.delete(l.id) : openLists.add(l.id)));
    renderCuidadosView(body.closest('.view-root'), ctx);
  };

  body.querySelectorAll('details.fold').forEach((d) => {
    d.addEventListener('toggle', () => {
      if (d.open) openLists.add(d.dataset.listId);
      else openLists.delete(d.dataset.listId);
    });
  });
  body.querySelectorAll('[data-toggle-task]').forEach((cb) => {
    cb.onchange = () => {
      const [lid, tid] = cb.dataset.toggleTask.split('|');
      ctx.updateState((s) => {
        const l = s.lists.find((x) => x.id === lid);
        const t = l?.tasks.find((x) => x.id === tid);
        if (t) t.done = cb.checked;
      });
    };
  });
  body.querySelectorAll('[data-add-task]').forEach((form) => {
    form.onsubmit = (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="text"]');
      const title = input.value.trim();
      if (!title) return;
      const lid = form.dataset.addTask;
      openLists.add(lid);
      if (ctx.updateState((s) => {
        const l = s.lists.find((x) => x.id === lid);
        if (l) l.tasks.push({ id: generateId('task'), title, dueDate: '', assignee: '', done: false });
      })) {
        // mantém o foco no campo para adicionar várias
        requestAnimationFrame(() => body.querySelector(`[data-add-task="${lid}"] input[type="text"]`)?.focus());
      }
    };
  });
  body.querySelectorAll('[data-del-task]').forEach((b) => {
    b.onclick = () => {
      const [lid, tid] = b.dataset.delTask.split('|');
      const list = state.lists.find((x) => x.id === lid);
      const task = list?.tasks.find((t) => t.id === tid);
      if (!task) return;
      const ok = ctx.updateState((s) => {
        const l = s.lists.find((x) => x.id === lid);
        if (l) l.tasks = l.tasks.filter((t) => t.id !== tid);
      });
      if (ok) toast('Tarefa removida', { label: 'Desfazer', run: () => ctx.updateState((s) => s.lists.find((x) => x.id === lid)?.tasks.push(task)) });
    };
  });
  body.querySelectorAll('[data-edit-list]').forEach((b) => {
    b.onclick = () => {
      const list = state.lists.find((x) => x.id === b.dataset.editList);
      if (list) openListModal(ctx, list);
    };
  });
  body.querySelectorAll('[data-del-list]').forEach((b) => {
    b.onclick = () => {
      const list = state.lists.find((x) => x.id === b.dataset.delList);
      if (!list) return;
      if (!confirmAction(`Excluir a lista "${list.title}" e suas tarefas?`)) return;
      const idx = state.lists.findIndex((x) => x.id === list.id);
      const ok = ctx.updateState((s) => { s.lists = s.lists.filter((x) => x.id !== list.id); });
      if (ok) toast('Lista excluída', { label: 'Desfazer', run: () => ctx.updateState((s) => s.lists.splice(idx, 0, list)) });
    };
  });
  body.querySelectorAll('[data-task-due]').forEach((b) => {
    b.onclick = () => {
      const [lid, tid] = b.dataset.taskDue.split('|');
      openTaskDetail(ctx, lid, tid);
    };
  });
}

function foldHtml(list) {
  const total = list.tasks.length;
  const done = list.tasks.filter((t) => t.done).length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const today = todayLocalISO();
  return `<details class="fold" data-list-id="${esc(list.id)}" ${openLists.has(list.id) ? 'open' : ''}>
    <summary>
      <span>${esc(list.title)}</span>
      <span class="fold-count">${done}/${total}</span>
      <span class="progress" style="width:64px;height:5px"><span class="progress-fill" style="width:${pct}%"></span></span>
      <span class="fold-chev">${icon('chevron')}</span>
    </summary>
    <div class="fold-body">
      ${list.notes ? `<p class="help-text note-text">${esc(list.notes)}</p>` : ''}
      ${list.tasks.map((t) => {
        const overdue = !t.done && t.dueDate && t.dueDate < today;
        return `<div class="check-row">
          <input type="checkbox" class="check-box" data-toggle-task="${esc(list.id)}|${esc(t.id)}" ${t.done ? 'checked' : ''} aria-label="${esc(t.title)}">
          <div class="check-body">
            <span class="check-title ${t.done ? 'done-text' : ''}">${esc(t.title)}</span>
            ${t.dueDate || t.assignee ? `<div class="check-meta">${t.dueDate ? `${formatDateBR(t.dueDate)} ${overdue ? '<span class="badge badge-warn">atrasada</span>' : ''}` : ''}${t.assignee ? ` · ${esc(t.assignee)}` : ''}</div>` : ''}
          </div>
          <button type="button" class="icon-btn" data-task-due="${esc(list.id)}|${esc(t.id)}" aria-label="Detalhes de ${esc(t.title)}">${icon('edit')}</button>
          <button type="button" class="icon-btn danger" data-del-task="${esc(list.id)}|${esc(t.id)}" aria-label="Excluir ${esc(t.title)}">${icon('trash')}</button>
        </div>`;
      }).join('')}
      <form class="inline-input" data-add-task="${esc(list.id)}" style="margin-top:.5rem">
        <input type="text" placeholder="Adicionar tarefa e Enter" aria-label="Nova tarefa em ${esc(list.title)}" maxlength="160">
        <button type="submit" class="btn btn-secondary btn-sm">${icon('plus')}</button>
      </form>
      <div class="btn-row" style="margin-top:.5rem">
        <button type="button" class="btn btn-ghost btn-sm" data-edit-list="${esc(list.id)}">Renomear / notas</button>
        <button type="button" class="btn btn-ghost btn-sm" data-del-list="${esc(list.id)}">Excluir lista</button>
      </div>
    </div>
  </details>`;
}

function openListModal(ctx, list) {
  const isNew = !list;
  openModal(isNew ? 'Nova lista' : 'Editar lista', `<form id="list-form" class="stack">
    <div class="form-field"><label for="l-title">Nome da lista</label><input id="l-title" type="text" maxlength="80" value="${esc(list?.title || '')}"></div>
    <div class="form-field"><label for="l-module">Seção</label>
      <select id="l-module">
        <option value="preparativos" ${list?.module !== 'cuidado' ? 'selected' : ''}>Preparativos</option>
        <option value="cuidado" ${list?.module === 'cuidado' ? 'selected' : ''}>Cuidado com a mãe</option>
      </select>
    </div>
    <div class="form-field"><label for="l-notes">Notas (opcional)</label><textarea id="l-notes" maxlength="1000">${esc(list?.notes || '')}</textarea></div>
    <p class="field-error" id="l-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="l-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#l-cancel').onclick = close;
    body.querySelector('#list-form').onsubmit = (e) => {
      e.preventDefault();
      const title = body.querySelector('#l-title').value.trim();
      const module = body.querySelector('#l-module').value;
      const notes = body.querySelector('#l-notes').value.trim();
      if (!title) { body.querySelector('#l-err').textContent = 'Informe o nome da lista.'; return; }
      const ok = ctx.updateState((s) => {
        if (isNew) s.lists.push({ id: generateId('list'), module, title, notes, tasks: [] });
        else {
          const target = s.lists.find((x) => x.id === list.id);
          if (target) Object.assign(target, { title, module, notes });
        }
      });
      if (ok) { if (isNew) openLists.add(ctx.state.lists.at(-1)?.id); close(); }
    };
  });
}

function openTaskDetail(ctx, lid, tid) {
  const list = ctx.state.lists.find((x) => x.id === lid);
  const task = list?.tasks.find((t) => t.id === tid);
  if (!task) return;
  openModal('Tarefa', `<form id="task-form" class="stack">
    <div class="form-field"><label for="t-title">Tarefa</label><input id="t-title" type="text" value="${esc(task.title)}" maxlength="160"></div>
    <div class="form-grid">
      <div class="form-field"><label for="t-due">Prazo (opcional)</label><input id="t-due" type="date" value="${esc(task.dueDate)}"></div>
      <div class="form-field"><label for="t-asg">Responsável (opcional)</label><input id="t-asg" type="text" value="${esc(task.assignee)}" maxlength="60"></div>
    </div>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="t-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#t-cancel').onclick = close;
    body.querySelector('#task-form').onsubmit = (e) => {
      e.preventDefault();
      const title = body.querySelector('#t-title').value.trim();
      if (!title) return;
      const ok = ctx.updateState((s) => {
        const l = s.lists.find((x) => x.id === lid);
        const t = l?.tasks.find((x) => x.id === tid);
        if (t) Object.assign(t, { title, dueDate: body.querySelector('#t-due').value, assignee: body.querySelector('#t-asg').value.trim() });
      });
      if (ok) close();
    };
  });
}

/* --------------------------- cuidado da mãe --------------------------- */

function renderCare(body, ctx, actions) {
  const { state } = ctx;
  const today = todayLocalISO();
  if (careDayISO > today) careDayISO = today;
  const day = careDayISO;
  const care = careDay(state, day);
  const water = waterTotalMl(care);
  const ref = state.careSettings?.waterRefMl || 2000;
  const pct = ref ? Math.min(100, Math.round((water / ref) * 100)) : 0;
  const week = careRange(state, today, 7);
  const waterAvg = Math.round(week.reduce((a, d) => a + d.water, 0) / week.length);
  const sleepDays = week.filter((d) => d.sleep !== null);
  const sleepAvg = sleepDays.length ? Math.round(sleepDays.reduce((a, d) => a + d.sleep, 0) / sleepDays.length) : null;
  const symptoms7 = symptomCounts(state, 7, today);
  const symptomTotal = Object.values(symptoms7).reduce((a, b) => a + b, 0);
  const isToday = day === today;

  actions.innerHTML = `<button type="button" class="btn btn-secondary" id="care-ref">${icon('droplet')} Referência de água</button>`;

  body.innerHTML = `
    <section class="card card-tight">
      <div class="hstack" style="justify-content:space-between">
        <div class="hstack">
          <button type="button" class="icon-btn" id="day-prev" aria-label="Dia anterior">${icon('arrowLeft')}</button>
          <div>
            <strong>${isToday ? 'Hoje' : formatDateBR(day)}</strong>
            <div class="help-text">${isToday ? formatDateBR(day) : formatRelativeDay(day, today)}</div>
          </div>
          <button type="button" class="icon-btn" id="day-next" aria-label="Próximo dia" ${isToday ? 'disabled' : ''}>${icon('arrowRight')}</button>
        </div>
        <div class="hstack">
          ${!isToday ? '<button type="button" class="btn btn-ghost btn-sm" id="day-today">Voltar para hoje</button>' : ''}
          <input type="date" id="day-pick" max="${today}" value="${day}" aria-label="Escolher dia" style="max-width:150px;padding:.35rem .5rem;border:1px solid var(--line-strong);border-radius:var(--r-pill);font:inherit;font-size:.8rem">
        </div>
      </div>
    </section>

    <div class="card-grid two">
      <section class="card tile-accent-sky">
        <div class="chart-head">
          <div><p class="eyebrow">Hidratação</p><h3 style="margin:0">${litersLabel(water)}</h3>
            <p class="help-text">${pct}% da referência de ${litersLabel(ref)} · média de ${litersLabel(waterAvg)} em 7 dias</p></div>
        </div>
        <div class="progress-row" style="margin:.4rem 0 .7rem"><div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div><span class="progress-num">${pct}%</span></div>
        <div class="chip-row">
          ${[200, 250, 300, 500].map((ml) => `<button type="button" class="chip" data-water="${ml}">+${ml} mL</button>`).join('')}
          <button type="button" class="chip chip-add" id="water-other">Outro valor</button>
        </div>
        ${care.water.length ? `<details class="fold" style="margin-top:.7rem"><summary>Registros de água (${care.water.length}) <span class="fold-chev">›</span></summary>
          <div class="fold-body">${[...care.water].reverse().map((w) => `<div class="list-item"><div class="li-main"><strong class="mono-num">${w.ml} mL</strong> <span class="badge">${esc(w.time || '—')}</span></div>
            <button type="button" class="icon-btn danger" data-del-water="${w.id}" aria-label="Remover registro">${icon('trash')}</button></div>`).join('')}</div></details>` : ''}
      </section>

      <section class="card tile-accent-sky">
        <p class="eyebrow">Sono</p>
        <h3 style="margin:0">${care.sleepMinutes === null ? 'Sem registro' : formatDuration(care.sleepMinutes)}</h3>
        <p class="help-text">${isToday && careDay(state, addDaysISO(today, -1)).sleepMinutes !== null ? `Ontem: ${formatDuration(careDay(state, addDaysISO(today, -1)).sleepMinutes)} · ` : ''}${sleepAvg !== null ? `média de ${formatDuration(sleepAvg)}` : 'total do dia, incluindo cochilos se quiser'}</p>
        <div class="chip-row" style="margin-top:.6rem">
          ${[6, 7, 8].map((h) => `<button type="button" class="chip" data-sleep="${h * 60}">${h}h</button>`).join('')}
          <button type="button" class="chip chip-add" id="sleep-other">Outro</button>
          ${care.sleepMinutes !== null ? `<button type="button" class="chip" id="sleep-clear">Limpar</button>` : ''}
        </div>
      </section>

      <section class="card">
        <div class="chart-head"><div><p class="eyebrow">Bem-estar</p><h3 style="margin:0">Ocorrências</h3>
          <p class="help-text">${care.symptoms.length} neste dia · ${symptomTotal} nos últimos 7 dias</p></div></div>
        <div class="chip-row" style="margin-bottom:.5rem">
          ${SYMPTOMS.map((s) => `<button type="button" class="chip" data-symptom="${esc(s)}">${esc(s)}</button>`).join('')}
          <button type="button" class="chip chip-add" id="symptom-other">Outra</button>
        </div>
        ${care.symptoms.length ? care.symptoms.map((s) => `<div class="list-item"><div class="li-main"><strong>${esc(s.label)}</strong> <span class="badge">${esc(s.time || '—')}</span>
          ${s.notes ? `<div class="help-text note-text">${esc(s.notes)}</div>` : ''}</div>
          <button type="button" class="icon-btn danger" data-del-symptom="${s.id}" aria-label="Excluir ocorrência">${icon('trash')}</button></div>`).join('')
          : '<p class="help-text">Nenhuma ocorrência registrada neste dia.</p>'}
      </section>

      <section class="card" style="grid-column:1/-1">
        <div class="chart-head"><div><p class="eyebrow">Últimos 7 dias</p>
          <h3 style="margin:0">O que os registros mostram</h3>
          <p class="help-text">${waterAvg ? `Água: média de ${litersLabel(waterAvg)} por dia` : 'Sem registros de água'}${sleepAvg !== null ? ` · sono: média de ${formatDuration(sleepAvg)}` : ''}${symptomTotal ? ` · ${plural(symptomTotal, 'ocorrência', 'ocorrências')}` : ''}</p></div></div>
        <div class="card-grid two">
          <div>
            <p class="help-text">Água por dia</p>
            ${barChart(week.map((d) => ({ label: d.label, value: d.water, title: `${formatDateBR(d.day)}: ${litersLabel(d.water)}` })), { tone: 'sky', format: (v) => litersLabel(v), ariaLabel: 'Água nos últimos 7 dias' })}
          </div>
          <div>
            <p class="help-text">Sono por dia</p>
            ${barChart(week.map((d) => ({ label: d.label, value: d.sleep || 0, title: `${formatDateBR(d.day)}: ${d.sleep === null ? 'sem registro' : formatDuration(d.sleep)}` })), { format: (v) => formatDuration(v), ariaLabel: 'Sono nos últimos 7 dias' })}
          </div>
        </div>
        ${symptomTotal ? `<p class="help-text" style="margin-top:.7rem">Ocorrências: ${Object.entries(symptoms7).map(([k, v]) => `${esc(k)} (${v})`).join(' · ')}</p>` : ''}
      </section>
    </div>

    <div id="glucose-slot">${glucoseCardHtml(state)}</div>
  `;

  bindGlucoseCard(body, ctx);

  actions.querySelector('#care-ref').onclick = () => openRefModal(ctx);
  body.querySelector('#day-prev').onclick = () => { careDayISO = addDaysISO(day, -1); renderCuidadosView(body.closest('.view-root'), ctx); };
  body.querySelector('#day-next').onclick = () => {
    const next = addDaysISO(day, 1);
    if (next <= today) { careDayISO = next; renderCuidadosView(body.closest('.view-root'), ctx); }
  };
  body.querySelector('#day-today')?.addEventListener('click', () => { careDayISO = today; renderCuidadosView(body.closest('.view-root'), ctx); });
  body.querySelector('#day-pick').onchange = (e) => {
    if (parseLocalDate(e.target.value)) { careDayISO = e.target.value; renderCuidadosView(body.closest('.view-root'), ctx); }
  };
  body.querySelectorAll('[data-water]').forEach((b) => { b.onclick = () => addWater(ctx, Number(b.dataset.water), day); });
  body.querySelector('#water-other').onclick = () => {
    openModal('Registrar água', `<form id="w-form" class="stack">
      <div class="form-field"><label for="w-ml">Volume em mL</label><input id="w-ml" type="number" min="1" max="5000" step="10" inputmode="numeric" placeholder="ex.: 350"></div>
      <div class="btn-row"><button type="submit" class="btn btn-primary">Adicionar</button></div>
    </form>`, (b2, close) => {
      b2.querySelector('#w-form').onsubmit = (e) => {
        e.preventDefault();
        const ml = Number(b2.querySelector('#w-ml').value);
        if (!Number.isInteger(ml) || ml < 1 || ml > 5000) return;
        if (addWater(ctx, ml, day)) close();
      };
    });
  };
  body.querySelectorAll('[data-del-water]').forEach((b) => {
    b.onclick = () => {
      const entry = care.water.find((w) => w.id === b.dataset.delWater);
      if (!entry) return;
      const ok = ctx.updateState((s) => {
        const d = s.careDays[day];
        if (!d) return;
        d.water = d.water.filter((w) => w.id !== entry.id);
        if (!d.water.length && d.sleepMinutes === null && !d.symptoms.length) delete s.careDays[day];
      });
      if (ok) toast('Registro removido', { label: 'Desfazer', run: () => ctx.updateState((s) => { (s.careDays[day] ||= { water: [], sleepMinutes: null, symptoms: [] }).water.push(entry); }) });
    };
  });
  body.querySelectorAll('[data-sleep]').forEach((b) => { b.onclick = () => setCareSleep(ctx, day, Number(b.dataset.sleep)); });
  body.querySelector('#sleep-clear')?.addEventListener('click', () => setCareSleep(ctx, day, null));
  body.querySelector('#sleep-other').onclick = () => {
    openModal('Horas de sono', `<form id="s-form" class="form-grid">
      <div class="form-field"><label for="s-h">Horas</label><input id="s-h" type="number" min="0" max="24" step="1" value="${Math.floor((care.sleepMinutes || 0) / 60)}"></div>
      <div class="form-field"><label for="s-m">Minutos</label><input id="s-m" type="number" min="0" max="59" step="5" value="${(care.sleepMinutes || 0) % 60}"></div>
      <div class="btn-row form-field full"><button type="submit" class="btn btn-primary">Salvar</button></div>
    </form>`, (b2, close) => {
      b2.querySelector('#s-form').onsubmit = (e) => {
        e.preventDefault();
        const min = Number(b2.querySelector('#s-h').value) * 60 + Number(b2.querySelector('#s-m').value);
        if (!Number.isInteger(min) || min < 0 || min > 1440) return;
        if (setCareSleep(ctx, day, min)) close();
      };
    });
  };
  body.querySelectorAll('[data-symptom]').forEach((b) => { b.onclick = () => addSymptom(ctx, day, b.dataset.symptom); });
  body.querySelector('#symptom-other').onclick = () => {
    openModal('Outra ocorrência', `<form id="o-form" class="stack">
      <div class="form-field"><label for="o-label">O que aconteceu</label><input id="o-label" type="text" maxlength="60" placeholder="ex.: dor nas costas"></div>
      <div class="form-field"><label for="o-notes">Observação (opcional)</label><textarea id="o-notes" maxlength="500"></textarea></div>
      <p class="field-error" id="o-err" role="alert"></p>
      <div class="btn-row"><button type="submit" class="btn btn-primary">Registrar</button></div>
    </form>`, (b2, close) => {
      b2.querySelector('#o-form').onsubmit = (e) => {
        e.preventDefault();
        const label = b2.querySelector('#o-label').value.trim();
        if (!label) { b2.querySelector('#o-err').textContent = 'Escreva o que aconteceu.'; return; }
        if (addSymptom(ctx, day, label, b2.querySelector('#o-notes').value.trim())) close();
      };
    });
  };
  body.querySelectorAll('[data-del-symptom]').forEach((b) => {
    b.onclick = () => {
      const entry = care.symptoms.find((s) => s.id === b.dataset.delSymptom);
      if (!entry) return;
      const ok = ctx.updateState((s) => {
        const d = s.careDays[day];
        if (!d) return;
        d.symptoms = d.symptoms.filter((x) => x.id !== entry.id);
        if (!d.water.length && d.sleepMinutes === null && !d.symptoms.length) delete s.careDays[day];
      });
      if (ok) toast('Ocorrência removida', { label: 'Desfazer', run: () => ctx.updateState((s) => { (s.careDays[day] ||= { water: [], sleepMinutes: null, symptoms: [] }).symptoms.push(entry); }) });
    };
  });
}

function openRefModal(ctx) {
  const ref = ctx.state.careSettings?.waterRefMl || 2000;
  openModal('Referência de água', `<form id="ref-form" class="stack">
    <p class="help-text">É só uma referência pessoal para a barra de progresso. O app não calcula meta de saúde.</p>
    <div class="form-field"><label for="ref-ml">Referência diária (mL)</label><input id="ref-ml" type="number" min="0" max="20000" step="100" value="${ref}"></div>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="ref-off">Sem referência</button></div>
  </form>`, (body, close) => {
    const save = (ml) => {
      if (ctx.updateState((s) => { s.careSettings = { ...(s.careSettings || {}), waterRefMl: ml }; })) close();
    };
    body.querySelector('#ref-off').onclick = () => save(0);
    body.querySelector('#ref-form').onsubmit = (e) => {
      e.preventDefault();
      const ml = Number(body.querySelector('#ref-ml').value);
      if (!Number.isInteger(ml) || ml < 0 || ml > 20000) return;
      save(ml);
    };
  });
}


/* ------------------------------- parto ------------------------------- */

let partoTimer = null;

function stopPartoTimer() {
  if (partoTimer) {
    clearInterval(partoTimer);
    partoTimer = null;
  }
}

function renderParto(body, ctx, actions) {
  const { state } = ctx;
  stopPartoTimer();
  const stats = contractionStats(state.contractions, new Date());
  const today = todayLocalISO();

  actions.innerHTML = `<button type="button" class="btn btn-secondary" id="labor-guidance">${icon('note')} Orientação da equipe</button>`;

  body.innerHTML = `
    <section class="card contraction-card ${stats.open ? 'is-open' : ''}">
      <div class="contraction-main">
        <div>
          <p class="eyebrow">Contador de contrações</p>
          <h3 style="margin:0 0 .2rem">${stats.open ? 'Contração em andamento' : 'Toque quando começar'}</h3>
          <p class="help-text">${stats.open ? `Começou às ${esc(stats.open.time)}. Toque em Parou quando passar.` : 'Um toque marca o começo, outro marca o fim. O app calcula duração e intervalo.'}</p>
        </div>
        ${stats.open ? `<div class="contraction-readout" id="ctr-elapsed" aria-live="polite">${formatClock((Date.now() - stats.open.startAt.getTime()) / 1000)}</div>` : ''}
      </div>
      <div class="btn-row" style="margin-top:.6rem">
        ${stats.open
          ? '<button type="button" class="btn btn-danger btn-lg" id="ctr-stop">Parou</button>'
          : '<button type="button" class="btn btn-primary btn-lg" id="ctr-start">Começou</button>'}
        <button type="button" class="btn btn-secondary" id="ctr-manual">Registrar horários</button>
      </div>
    </section>

    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Na última hora</span><span class="stat-val">${stats.countLastHour}</span><span class="stat-note">contrações</span></div>
      <div class="stat"><span class="stat-label">Duração média</span><span class="stat-val">${stats.avgDuration !== null ? formatClock(stats.avgDuration) : '—'}</span><span class="stat-note">últimas 6</span></div>
      <div class="stat"><span class="stat-label">Intervalo médio</span><span class="stat-val">${stats.avgInterval !== null ? formatClock(stats.avgInterval) : '—'}</span><span class="stat-note">${stats.lastInterval !== null ? `último ${formatClock(stats.lastInterval)}` : 'entre começos'}</span></div>
      <div class="stat"><span class="stat-label">Total</span><span class="stat-val">${stats.count}</span><span class="stat-note">registradas</span></div>
    </div>

    <section class="card">
      <div class="section-head"><div><h3>Quando ir para a maternidade</h3>
        <p class="help-text">O app só mede. A hora de sair é combinada com a equipe de pré-natal.</p></div></div>
      <div class="guidance-box">
        ${state.laborGuidance
          ? `<p style="margin:0;white-space:pre-wrap">${esc(state.laborGuidance)}</p>`
          : `<p class="help-text" style="margin:0">Escreva aqui a orientação que a equipe passar (por exemplo, de quanto em quanto tempo ligar ou ir). Ela fica sempre nesta tela.</p>`}
        <button type="button" class="btn btn-ghost btn-sm" id="labor-guidance-2">${state.laborGuidance ? 'Editar' : 'Escrever orientação'}</button>
      </div>
      <p class="help-text" style="margin-top:.6rem">Se algo parecer diferente do combinado, ligue para a maternidade ou para o obstetra. Em emergência, SAMU 192.</p>
    </section>

    <section class="card">
      <div class="section-head"><div><h3>Histórico</h3><p class="help-text">Horário de início, duração e intervalo desde a anterior.</p></div>
        ${stats.items.length ? '<button type="button" class="btn btn-ghost btn-sm" id="ctr-clear">Limpar tudo</button>' : ''}</div>
      ${stats.items.length ? `<div class="table-wrap"><table><thead><tr><th>Começo</th><th class="num">Duração</th><th class="num">Intervalo</th><th></th></tr></thead><tbody>
        ${[...stats.items].reverse().slice(0, 40).map((c, idx) => {
          const i = stats.items.indexOf(c);
          const dur = c.endAt ? Math.round((c.endAt - c.startAt) / 1000) : null;
          const prev = stats.items[i - 1];
          const gap = prev ? Math.round((c.startAt - prev.startAt) / 1000) : null;
          return `<tr>
            <td>${formatDateBR(c.date)} <strong class="mono-num">${esc(c.time)}</strong>${c.date === today ? '' : ''}</td>
            <td class="num">${dur !== null ? formatClock(dur) : '<span class="badge badge-warn">em andamento</span>'}</td>
            <td class="num">${gap !== null && gap > 0 && gap <= 7200 ? formatClock(gap) : '—'}</td>
            <td><div class="btn-row">
              <button type="button" class="btn btn-ghost btn-sm" data-edit-ctr="${esc(c.id)}">Corrigir</button>
              <button type="button" class="icon-btn danger" data-del-ctr="${esc(c.id)}" aria-label="Excluir contração">${icon('trash')}</button>
            </div></td>
          </tr>`;
        }).join('')}
      </tbody></table></div>` : '<p class="help-text">Nenhuma contração registrada.</p>'}
    </section>
  `;

  if (stats.open) {
    partoTimer = setInterval(() => {
      const el = document.getElementById('ctr-elapsed');
      if (!el || !document.body.contains(el)) { stopPartoTimer(); return; }
      el.textContent = formatClock((Date.now() - stats.open.startAt.getTime()) / 1000);
    }, 1000);
  }

  body.querySelector('#ctr-start')?.addEventListener('click', () => {
    const rec = { id: `ctr-${Date.now().toString(36)}`, date: today, time: nowTimeHM(), endDate: '', endTime: '' };
    if (ctx.updateState((s) => s.contractions.push(rec))) toast(`Contração iniciada às ${rec.time}`);
  });
  body.querySelector('#ctr-stop')?.addEventListener('click', () => {
    const open = stats.open;
    if (!open) return;
    const ok = ctx.updateState((s) => {
      const c = s.contractions.find((x) => x.id === open.id);
      if (c) { c.endDate = today; c.endTime = nowTimeHM(); }
    });
    if (ok) {
      const dur = Math.round((new Date(`${today}T${nowTimeHM()}:00`) - open.startAt) / 1000);
      toast(`Contração de ${formatClock(dur)} registrada`);
    }
  });
  body.querySelector('#ctr-manual').onclick = () => openContractionModal(ctx, null);
  const editGuidance = () => openGuidanceModal(ctx);
  actions.querySelector('#labor-guidance').onclick = editGuidance;
  body.querySelector('#labor-guidance-2').onclick = editGuidance;
  body.querySelectorAll('[data-edit-ctr]').forEach((b) => {
    b.onclick = () => {
      const c = state.contractions.find((x) => x.id === b.dataset.editCtr);
      if (c) openContractionModal(ctx, c);
    };
  });
  body.querySelectorAll('[data-del-ctr]').forEach((b) => {
    b.onclick = () => {
      const c = state.contractions.find((x) => x.id === b.dataset.delCtr);
      if (!c) return;
      const idx = state.contractions.findIndex((x) => x.id === c.id);
      const ok = ctx.updateState((s) => { s.contractions = s.contractions.filter((x) => x.id !== c.id); });
      if (ok) toast('Contração excluída', { label: 'Desfazer', run: () => ctx.updateState((s) => s.contractions.splice(idx, 0, c)) });
    };
  });
  body.querySelector('#ctr-clear')?.addEventListener('click', () => {
    if (!confirmAction('Apagar todas as contrações registradas?')) return;
    const backup = [...state.contractions];
    const ok = ctx.updateState((s) => { s.contractions = []; });
    if (ok) toast('Histórico limpo', { label: 'Desfazer', run: () => ctx.updateState((s) => { s.contractions = backup; }) });
  });
}

function openGuidanceModal(ctx) {
  openModal('Orientação da equipe', `<form id="guide-form" class="stack">
    <p class="help-text">Copie aqui o que a equipe combinou com vocês. Fica visível na aba Parto, sem internet.</p>
    <div class="form-field"><label for="g-text">Orientação</label><textarea id="g-text" maxlength="800" placeholder="ex.: ligar para a maternidade quando as contrações estiverem de 5 em 5 minutos">${esc(ctx.state.laborGuidance)}</textarea></div>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="g-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#g-cancel').onclick = close;
    body.querySelector('#guide-form').onsubmit = (e) => {
      e.preventDefault();
      if (ctx.updateState((s) => { s.laborGuidance = body.querySelector('#g-text').value.trim(); })) close();
    };
  });
}

function openContractionModal(ctx, existing) {
  const c = existing || { date: todayLocalISO(), time: nowTimeHM(), endDate: todayLocalISO(), endTime: nowTimeHM() };
  openModal(existing ? 'Corrigir contração' : 'Registrar horários', `<form id="ctr-form" class="form-grid">
    <div class="form-field"><label for="c-date">Começo — data</label><input id="c-date" type="date" value="${esc(c.date)}"></div>
    <div class="form-field"><label for="c-time">Começo — hora</label><input id="c-time" type="time" value="${esc(c.time)}"></div>
    <div class="form-field"><label for="c-edate">Fim — data</label><input id="c-edate" type="date" value="${esc(c.endDate || c.date)}"></div>
    <div class="form-field"><label for="c-etime">Fim — hora</label><input id="c-etime" type="time" value="${esc(c.endTime || '')}"></div>
    <p class="field-error form-field full" id="c-err" role="alert"></p>
    <div class="btn-row form-field full"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="c-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#c-cancel').onclick = close;
    body.querySelector('#ctr-form').onsubmit = (e) => {
      e.preventDefault();
      const date = body.querySelector('#c-date').value;
      const time = body.querySelector('#c-time').value;
      const endDate = body.querySelector('#c-edate').value;
      const endTime = body.querySelector('#c-etime').value;
      const err = body.querySelector('#c-err');
      if (!date || !time) { err.textContent = 'Informe o começo.'; return; }
      if (endTime) {
        const start = new Date(`${date}T${time}:00`);
        const end = new Date(`${endDate || date}T${endTime}:00`);
        if (!(end > start)) { err.textContent = 'O fim precisa ser depois do começo.'; return; }
      }
      const rec = { id: existing?.id || `ctr-${Date.now().toString(36)}`, date, time, endDate: endTime ? endDate || date : '', endTime };
      const ok = ctx.updateState((s) => {
        if (existing) s.contractions = s.contractions.map((x) => (x.id === existing.id ? rec : x));
        else s.contractions.push(rec);
      });
      if (ok) close();
    };
  });
}

return { renderCuidadosView };
})();
__m['js/storeMatcher.js'] = (function () {
const SUPPORTED_STORES = [
  { name: 'Mercado Livre', domains: ['mercadolivre.com.br','mercadolibre.com'], short: ['meli.la'] },
  { name: 'Amazon Brasil', domains: ['amazon.com.br'], short: ['amzn.to'] },
  { name: 'Shopee Brasil', domains: ['shopee.com.br'], short: ['shope.ee','s.shopee.com.br'] },
  { name: 'SHEIN Brasil', domains: ['shein.com','shein.com.br'], short: ['onelink.shein.com'] },
  { name: 'Magalu', domains: ['magazineluiza.com.br','magalu.com'], short: [] },
];

function recognizeStoreFromUrl(rawUrl) {
  const trimmed = String(rawUrl ?? '').trim();
  const invalid = { valid: false, store: '', hostname: '', url: '', short: false };
  if (!trimmed || /[\s\\]/.test(trimmed)) return invalid;
  const input = /^https?:\/\//i.test(trimmed) ? trimmed : /^[a-z\d][a-z\d.-]*\.[a-z]{2,}(?:[/?#:]|$)/i.test(trimmed) ? `https://${trimmed}` : '';
  if (!input) return invalid;
  try {
    const u = new URL(input);
    if (!['http:','https:'].includes(u.protocol) || u.username || u.password || !u.hostname.includes('.')) return invalid;
    const hostname=u.hostname.toLowerCase().replace(/\.$/,'');
    const matches=(domain)=>hostname===domain || hostname.endsWith(`.${domain}`);
    const store=SUPPORTED_STORES.find((s)=>s.domains.some(matches)||s.short.some((alias)=>matches(alias)));
    const short=Boolean(store?.short.some((alias)=>matches(alias))) || (/^\/sec\//.test(u.pathname) && matches('mercadolivre.com.br'));
    return { valid: true, store: store?.name || '', hostname, url: u.href, short };
  } catch { return invalid; }
}

return { SUPPORTED_STORES, recognizeStoreFromUrl };
})();
__m['js/views/enxoval.js'] = (function () {
const { formatBRL, parseBRLToCents, formatDateBR, isDiaperItem, getItemQuantities, getOfferMetrics, canSelectOfferForBudget, getItemEstimate, computeBudget, enxovalProgress, todayLocalISO } = __m['js/calculations.js'];
const { recognizeStoreFromUrl, SUPPORTED_STORES } = __m['js/storeMatcher.js'];
const { escapeHtml: esc, openModal, confirmAction, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { generateId, seedEnxovalItems, ENXOVAL_CATEGORIES } = __m['js/state.js'];






let view = 'grade';
let activeFilters = new Set();
let query = '';
let editFilters = false;
let showCategories = false;
let budgetScope = 'Antes do parto';
let selectedMonth = null;

const SIZES = ['RN', 'P', 'M', 'G'];
const TONES = ['#2E4A33', '#A65A43', '#B98B3F', '#46688A', '#AE5F7C', '#5B6E4F', '#8A6B4A', '#4F6F6B'];

const tone = (name) => TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % TONES.length];
const productLink = (raw, label = 'Abrir anúncio') => {
  const r = recognizeStoreFromUrl(raw);
  return r.valid ? `<a class="store-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>` : '';
};

function renderEnxovalView(root, ctx) {
  const { state, updateState } = ctx;
  const progress = enxovalProgress(state);
  const budget = computeBudget(state, budgetScope);
  const categories = state.enxovalCategories;
  const selectedFilters = state.enxovalFilters.filter((f) => activeFilters.has(f.id));

  const visible = state.enxovalItems.filter((item) => {
    for (const filter of selectedFilters) {
      const r = filter.rules || {};
      if (r.category && item.category !== r.category) return false;
      if (r.priority && item.priority !== r.priority) return false;
      if (r.size && item.size !== r.size) return false;
      const q = getItemQuantities(item);
      if (r.status === 'faltando' && q.missingQty === 0) return false;
      if (r.status === 'completo' && q.missingQty > 0) return false;
      if (r.status === 'comprados' && q.boughtQty === 0) return false;
      if (r.status === 'presentes' && q.giftedQty === 0) return false;
    }
    if (query) {
      const hay = `${item.name} ${item.category} ${item.size} ${item.notes}`.toLowerCase();
      if (!hay.includes(query.toLowerCase())) return false;
    }
    return true;
  });

  const months = Object.keys(budget.installmentsByMonth).sort();
  if (selectedMonth && !months.includes(selectedMonth)) selectedMonth = null;
  const maxMonth = Math.max(1, ...months.map((m) => budget.installmentsByMonth[m].totalCents));

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Caderno de compras</p>
        <h2 class="page-title">Enxoval</h2>
        <p class="page-subtitle">Cada item em uma coluna de “tenho”, com comprados e presentes juntos. Tudo editável aqui mesmo.</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="btn-cats">${icon('tag')} Categorias</button>
        <button type="button" class="btn btn-secondary" id="btn-link">${icon('link')} Oferta por link</button>
        <button type="button" class="btn btn-primary" id="btn-new">${icon('plus')} Item</button>
      </div>
    </div>

    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Progresso</span><span class="stat-val">${progress.pct}%</span>
        <span class="stat-note">${progress.owned}/${progress.planned} peças · ${progress.done}/${progress.items} itens completos</span></div>
      <div class="stat ${progress.missing ? '' : 'ok'}"><span class="stat-label">Faltando</span><span class="stat-val">${progress.missing}</span><span class="stat-note">peças para completar</span></div>
      <div class="stat"><span class="stat-label">Já pago</span><span class="stat-val">${formatBRL(budget.paidCents)}</span>
        <span class="stat-note">${formatBRL(budget.openInstallmentsCents)} em parcelas abertas</span></div>
      <div class="stat"><span class="stat-label">Previsão</span><span class="stat-val">${formatBRL(budget.forecastCents)}</span>
        <span class="stat-note">${budget.isPartial ? 'parcial: há itens a cotar' : budget.capCents !== null ? `teto ${formatBRL(budget.capCents)}` : 'sem teto definido'}</span></div>
    </div>

    ${!state.enxovalItems.some((i) => String(i.id).startsWith('seed-')) ? `<div class="alert-banner" style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap;background:var(--moss-tint);border-color:#CBE0CB;color:var(--moss)">
      <strong>Sua lista ainda não tem a base do enxoval.</strong>
      <span>${seedEnxovalItems().length} itens com tamanhos RN, P e M, sem duplicar o que já existe.</span>
      <button type="button" class="btn btn-primary btn-sm right" id="btn-seed-top">Carregar lista base</button>
    </div>` : ''}
    <div class="card card-tight">
      <div class="search-row">
        <div class="segmented" role="group" aria-label="Modo de visualização">
          <button type="button" data-view="grade" class="${view === 'grade' ? 'active' : ''}">${icon('grid')} Grade</button>
          <button type="button" data-view="cards" class="${view === 'cards' ? 'active' : ''}">${icon('list')} Cartões</button>
        </div>
        <input type="search" id="ex-search" placeholder="Buscar item, categoria ou tamanho" value="${esc(query)}" aria-label="Buscar no enxoval">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-cap">${icon('scale')} Teto</button>
      </div>
      <div class="chip-row" id="filter-chips"></div>
      <p class="help-text" id="ex-count" style="margin-top:.4rem">${visible.length} de ${state.enxovalItems.length} itens${selectedFilters.length ? ` · filtros: ${selectedFilters.map((f) => esc(f.name)).join(' + ')}` : ''}</p>
    </div>

    <div id="cats-panel" class="${showCategories ? '' : 'hidden'}"></div>
    <div id="ex-list"></div>

    <details class="fold" style="margin-top:1rem">
      <summary>Orçamento, parcelas e subtotais <span class="fold-chev">›</span></summary>
      <div class="fold-body">
        <div class="segmented" style="margin-bottom:.6rem">
          <button type="button" data-scope="Antes do parto" class="${budgetScope === 'Antes do parto' ? 'active' : ''}">Antes do parto</button>
          <button type="button" data-scope="Todo o enxoval" class="${budgetScope === 'Todo o enxoval' ? 'active' : ''}">Todo o enxoval</button>
        </div>
        <div class="table-wrap">
          <table><thead><tr><th>Grupo</th><th class="num">Estimativa restante</th><th class="num">A cotar</th></tr></thead><tbody>
            ${subtotals(state, budgetScope).map((g) => `<tr><td>${esc(g.category)}</td><td class="num">${formatBRL(g.knownCents)}</td><td class="num">${g.toQuote || '—'}</td></tr>`).join('')}
          </tbody></table>
        </div>
        ${months.length ? `<h4 style="margin-top:1rem">Parcelas em aberto por mês</h4>
          <div class="bars" style="height:110px">
            ${months.map((m) => {
              const total = budget.installmentsByMonth[m].totalCents;
              return `<button type="button" class="bar-col" data-month="${m}" style="border:none;background:none;cursor:pointer" title="${esc(m)}: ${formatBRL(total)}">
                <span class="bar-val">${formatBRL(total)}</span>
                <span class="bar-track"><span class="bar-fill ${selectedMonth === m ? 'clay' : ''}" style="height:${Math.max(6, Math.round((total / maxMonth) * 100))}%"></span></span>
                <span class="bar-label">${esc(m.slice(5))}/${esc(m.slice(2, 4))}</span>
              </button>`;
            }).join('')}
          </div>
          ${selectedMonth ? `<div class="table-wrap" style="margin-top:.6rem"><table><thead><tr><th>Item</th><th>Vencimento</th><th class="num">Valor</th><th></th></tr></thead><tbody>
            ${budget.installmentsByMonth[selectedMonth].rows.map((r) => `<tr><td>${esc(r.itemName)}</td><td>${formatDateBR(r.dueDate)} ${r.overdue ? '<span class="badge badge-warn">atrasada</span>' : ''}</td><td class="num">${formatBRL(r.amountCents)}</td>
              <td><button type="button" class="btn btn-secondary btn-sm" data-pay="${esc(r.itemId)}|${esc(r.purchaseId)}|${esc(r.installmentId)}">Marcar paga</button></td></tr>`).join('')}
          </tbody></table></div>` : '<p class="help-text">Toque em um mês para ver as parcelas.</p>'}
        ` : '<p class="help-text">Nenhuma compra parcelada registrada.</p>'}
      </div>
    </details>
  `;

  /* filtros */
  const chips = root.querySelector('#filter-chips');
  chips.innerHTML = [
    `<button type="button" class="chip ${activeFilters.size === 0 ? 'active' : ''}" data-filter="">Todos</button>`,
    ...state.enxovalFilters.map((f) => `<span class="hstack" style="gap:.15rem">
      <button type="button" class="chip ${activeFilters.has(f.id) ? 'active' : ''}" data-filter="${esc(f.id)}" aria-pressed="${activeFilters.has(f.id)}">${esc(f.name)}</button>
      ${editFilters ? `<button type="button" class="icon-btn" data-edit-filter="${esc(f.id)}" aria-label="Editar filtro ${esc(f.name)}">${icon('edit')}</button>
      <button type="button" class="icon-btn danger" data-del-filter="${esc(f.id)}" aria-label="Excluir filtro ${esc(f.name)}">${icon('trash')}</button>` : ''}
    </span>`),
    `<button type="button" class="chip chip-add" id="btn-filter">+ Filtro</button>`,
    state.enxovalFilters.length ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-edit-filters">${editFilters ? 'Concluir' : 'Editar filtros'}</button>` : '',
  ].join('');

  chips.querySelectorAll('[data-filter]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.filter;
      if (!id) activeFilters.clear();
      else if (activeFilters.has(id)) activeFilters.delete(id);
      else activeFilters.add(id);
      renderEnxovalView(root, ctx);
    };
  });
  chips.querySelectorAll('[data-edit-filter]').forEach((b) => {
    b.onclick = () => openFilterModal(ctx, state.enxovalFilters.find((f) => f.id === b.dataset.editFilter));
  });
  chips.querySelectorAll('[data-del-filter]').forEach((b) => {
    b.onclick = () => {
      const f = state.enxovalFilters.find((x) => x.id === b.dataset.delFilter);
      if (!f) return;
      activeFilters.delete(f.id);
      const idx = state.enxovalFilters.findIndex((x) => x.id === f.id);
      const ok = updateState((s) => { s.enxovalFilters = s.enxovalFilters.filter((x) => x.id !== f.id); });
      if (ok) toast('Filtro excluído', { label: 'Desfazer', run: () => updateState((s) => s.enxovalFilters.splice(idx, 0, f)) });
    };
  });

  root.querySelector('#btn-filter').onclick = () => openFilterModal(ctx, null);
  root.querySelector('#btn-edit-filters')?.addEventListener('click', () => { editFilters = !editFilters; renderEnxovalView(root, ctx); });
  root.querySelectorAll('[data-view]').forEach((b) => {
    b.onclick = () => { view = b.dataset.view; renderEnxovalView(root, ctx); };
  });
  root.querySelector('#ex-search').oninput = (e) => {
    query = e.target.value;
    const box = root.querySelector('#ex-list');
    drawList(box, ctx, visible);
    root.querySelector('#ex-count').textContent = `${box.querySelectorAll('[data-item-row], [data-item-card]').length} de ${state.enxovalItems.length} itens`;
  };
  root.querySelector('#btn-new').onclick = () => openItemModal(ctx, null, selectedFilters[0]?.rules?.category || '');
  root.querySelector('#btn-link').onclick = () => openLinkModal(ctx);
  root.querySelector('#btn-cats').onclick = () => { showCategories = !showCategories; renderEnxovalView(root, ctx); };
  root.querySelector('#btn-cap').onclick = () => openCapModal(ctx);
  root.querySelector('#btn-seed-top')?.addEventListener('click', () => {
    const seed = seedEnxovalItems();
    const ok = updateState((s) => {
      const existing = new Set(s.enxovalItems.map((i) => `${i.name}|${i.size}`));
      s.enxovalItems.push(...seed.filter((i) => !existing.has(`${i.name}|${i.size}`)));
      s.enxovalCategories = [...new Set([...s.enxovalCategories, ...seed.map((i) => i.category)])];
    });
    if (ok) toast('Lista base adicionada');
  });
  root.querySelectorAll('[data-scope]').forEach((b) => {
    b.onclick = () => { budgetScope = b.dataset.scope; renderEnxovalView(root, ctx); };
  });
  root.querySelectorAll('[data-month]').forEach((b) => {
    b.onclick = () => { selectedMonth = selectedMonth === b.dataset.month ? null : b.dataset.month; renderEnxovalView(root, ctx); };
  });
  root.querySelectorAll('[data-pay]').forEach((b) => {
    b.onclick = () => {
      const [iid, pid, instId] = b.dataset.pay.split('|');
      updateState((s) => {
        const inst = s.enxovalItems.find((x) => x.id === iid)?.purchases.find((x) => x.id === pid)?.installments.find((x) => x.id === instId);
        if (inst) inst.paid = true;
      });
    };
  });

  drawCategories(root.querySelector('#cats-panel'), ctx, categories);
  drawList(root.querySelector('#ex-list'), ctx, visible);
}

function subtotals(state, scope) {
  const map = new Map();
  for (const item of state.enxovalItems) {
    if (scope !== 'Todo o enxoval' && item.priority !== 'Antes do parto') continue;
    const g = map.get(item.category) || { category: item.category, knownCents: 0, toQuote: 0 };
    const est = getItemEstimate(item);
    if (est.status === 'to_quote') g.toQuote += 1;
    else g.knownCents += est.cents;
    map.set(item.category, g);
  }
  return [...map.values()].sort((a, b) => b.knownCents - a.knownCents);
}

/* ------------------------------ listas ------------------------------ */

function drawList(container, ctx, items) {
  if (view === 'grade') drawGrade(container, ctx, items);
  else drawCards(container, ctx, items);
}

function drawCards(container, ctx, items) {
  const state = ctx.state;
  if (!items.length) {
    container.innerHTML = `<div class="card"><div class="empty-state"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+CiAgCiAgPHJlY3QgeD0iNyIgeT0iNiIgd2lkdGg9IjIiIGhlaWdodD0iNSIgZmlsbD0iIzVFNDMyQyIgLz4KICA8cmVjdCB4PSIxNSIgeT0iNiIgd2lkdGg9IjIiIGhlaWdodD0iNSIgZmlsbD0iIzVFNDMyQyIgLz4KICA8cmVjdCB4PSI4IiB5PSI0IiB3aWR0aD0iOCIgaGVpZ2h0PSIyIiBmaWxsPSIjNUU0MzJDIiAvPgogIDxyZWN0IHg9IjQiIHk9IjEwIiB3aWR0aD0iMTYiIGhlaWdodD0iMiIgZmlsbD0iIzI5MkIyNCIgLz4KICA8cmVjdCB4PSI1IiB5PSIxMSIgd2lkdGg9IjE0IiBoZWlnaHQ9IjgiIGZpbGw9IiNDOTk3NUEiIC8+CiAgPHJlY3QgeD0iNSIgeT0iMTEiIHdpZHRoPSIxNCIgaGVpZ2h0PSIyIiBmaWxsPSIjRTVCQTdBIiAvPgogIDxyZWN0IHg9IjciIHk9IjE0IiB3aWR0aD0iMTAiIGhlaWdodD0iMSIgZmlsbD0iIzhDNjIzMyIgLz4KICA8cmVjdCB4PSI3IiB5PSIxNiIgd2lkdGg9IjEwIiBoZWlnaHQ9IjEiIGZpbGw9IiM4QzYyMzMiIC8+CiAgPHJlY3QgeD0iNCIgeT0iMTIiIHdpZHRoPSIxIiBoZWlnaHQ9IjciIGZpbGw9IiMyOTJCMjQiIC8+CiAgPHJlY3QgeD0iMTkiIHk9IjEyIiB3aWR0aD0iMSIgaGVpZ2h0PSI3IiBmaWxsPSIjMjkyQjI0IiAvPgogIDxyZWN0IHg9IjUiIHk9IjE5IiB3aWR0aD0iMTQiIGhlaWdodD0iMSIgZmlsbD0iIzI5MkIyNCIgLz4KICAKICA8cmVjdCB4PSI5IiB5PSI4IiB3aWR0aD0iNiIgaGVpZ2h0PSIyIiBmaWxsPSIjNkY5RUM0IiAvPgo8L3N2Zz4=" class="sprite sprite-md" alt="">
      <p>Nenhum item com esses filtros.</p><div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" id="empty-clear">Limpar filtros</button>
      ${state.enxovalItems.length === 0 ? '<button type="button" class="btn btn-primary btn-sm" id="empty-seed">Carregar lista base</button>' : ''}</div></div></div>`;
    container.querySelector('#empty-clear')?.addEventListener('click', () => { activeFilter = ''; query = ''; renderEnxovalView(container.closest('.view-root'), ctx); });
    container.querySelector('#empty-seed')?.addEventListener('click', () => {
      if (ctx.updateState((s) => { s.enxovalItems = seedEnxovalItems(); s.enxovalCategories = [...new Set([...s.enxovalCategories, ...seedEnxovalItems().map((i) => i.category)])]; })) toast('Lista base carregada');
    });
    return;
  }

  const byCat = new Map();
  for (const item of items) {
    if (!byCat.has(item.category)) byCat.set(item.category, []);
    byCat.get(item.category).push(item);
  }

  container.innerHTML = [...byCat.entries()].map(([category, list]) => `
    <section style="margin-bottom:1.1rem">
      <div class="divider-label"><span class="cat-dot" style="background:${tone(category)}"></span> ${esc(category)} · ${list.length}</div>
      <div class="card-grid">
        ${list.map((item) => {
          const q = getItemQuantities(item);
          const est = getItemEstimate(item);
          return `<article class="tile" data-item-card="${esc(item.id)}">
            <div class="tile-head">
              <div style="min-width:0">
                <h4 class="tile-title">${esc(item.name)} ${item.size ? `<span class="badge">${esc(item.size)}</span>` : ''}</h4>
                <p class="tile-sub">${item.priority === 'Pode esperar' ? 'Pode esperar' : 'Antes do parto'}${item.offers.length ? ` · ${item.offers.length} oferta(s)` : ''}</p>
              </div>
              <div style="text-align:right;flex:none">
                <div class="tile-figure" style="color:${q.missingQty ? 'var(--clay)' : 'var(--ok)'}">${q.ownedQty}<span style="font-size:.8rem;color:var(--ink-faint)">/${q.plannedQty}</span></div>
                <div class="tile-sub">${q.missingQty ? `falta ${q.missingQty}` : 'completo'}</div>
              </div>
            </div>
            <div class="progress"><div class="progress-fill ${q.missingQty ? 'clay' : ''}" style="width:${q.pct}%"></div></div>
            <p class="help-text" style="margin:0">Tenho ${q.ownedQty} de ${q.plannedQty}: ${q.boughtQty} comprado(s), ${q.giftedQty} presente(s)</p>
            <div class="btn-row" style="gap:.4rem;flex-wrap:nowrap">
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-buy-one="${esc(item.id)}">${icon('plus')} Comprei</button>
              <button type="button" class="btn btn-secondary btn-sm" style="flex:1" data-gift-one="${esc(item.id)}">${icon('sparkle')} Ganhei</button>
            </div>
            <div class="hstack" style="margin-top:-.15rem">
              <button type="button" class="btn btn-ghost btn-sm" data-offers="${esc(item.id)}">Ofertas${item.offers.length ? ` (${item.offers.length})` : ''}</button>
              <span class="right hstack" style="gap:.1rem">
                <button type="button" class="icon-btn" data-edit-item="${esc(item.id)}" aria-label="Editar ${esc(item.name)}">${icon('edit')}</button>
                <button type="button" class="icon-btn danger" data-del-item="${esc(item.id)}" aria-label="Excluir ${esc(item.name)}">${icon('trash')}</button>
              </span>
            </div>
            ${q.missingQty > 0 ? `<p class="help-text" style="margin:0">Estimativa restante: <strong>${est.status === 'to_quote' ? 'a cotar' : formatBRL(est.cents)}</strong></p>` : ''}
          </article>`;
        }).join('')}
      </div>
    </section>`).join('');

  bindItemActions(container, ctx);
}

function drawGrade(container, ctx, items) {
  if (!items.length) {
    container.innerHTML = `<div class="card"><p class="help-text">Nenhum item com esses filtros.</p></div>`;
    return;
  }
  const groups = new Map();
  for (const item of items) {
    const key = `${item.category}|${item.base || item.name}`;
    if (!groups.has(key)) groups.set(key, { category: item.category, base: item.base || item.name, items: [] });
    groups.get(key).items.push(item);
  }
  const byCat = new Map();
  for (const g of groups.values()) {
    if (!byCat.has(g.category)) byCat.set(g.category, []);
    byCat.get(g.category).push(g);
  }

  const cell = (item) => {
    if (!item) return `<td class="num grade-cell" style="color:var(--ink-faint)">—</td>`;
    const q = getItemQuantities(item);
    const cls = q.missingQty === 0 ? 'done' : 'missing';
    return `<td class="num grade-cell"><button type="button" class="chip ${q.missingQty === 0 ? 'active' : ''}" data-item-row="${esc(item.id)}" style="padding:.15rem .45rem;font-size:.78rem;border:none;background:${q.missingQty ? 'var(--paper-2)' : 'var(--ok-tint)'};color:${q.missingQty ? 'var(--clay)' : 'var(--ok)'}" title="${esc(item.name)} ${esc(item.size || 'único')}: tenho ${q.ownedQty} de ${q.plannedQty}">${q.ownedQty}/${q.plannedQty}</button></td>`;
  };

  container.innerHTML = [...byCat.entries()].map(([category, rows]) => `
    <section class="card" style="margin-bottom:1rem">
      <div class="section-head" style="margin-bottom:.4rem">
        <div class="hstack"><span class="cat-dot" style="background:${tone(category)}"></span><h3 style="margin:0;font-size:1rem">${esc(category)}</h3></div>
        <button type="button" class="btn btn-ghost btn-sm" data-add-in="${esc(category)}">${icon('plus')} item aqui</button>
      </div>
      <div class="table-wrap">
        <table class="grade-table">
          <thead><tr><th>Item</th>${SIZES.map((s) => `<th class="num">${s}</th>`).join('')}<th class="num">Único</th><th class="num">Tenho</th><th class="num">Falta</th></tr></thead>
          <tbody>
            ${rows.map((row) => {
              const sized = row.items.filter((i) => i.size);
              const unique = row.items.filter((i) => !i.size);
              const planned = row.items.reduce((a, i) => a + getItemQuantities(i).plannedQty, 0);
              const owned = row.items.reduce((a, i) => a + getItemQuantities(i).metQty, 0);
              const missing = row.items.reduce((a, i) => a + getItemQuantities(i).missingQty, 0);
              return `<tr>
                <td class="grade-name">
                  <span>${esc(row.base)} ${row.items.length === 1 && row.items[0].priority === 'Pode esperar' ? '<span class="badge">pode esperar</span>' : ''}</span>
                  <span class="grade-actions">
                    ${row.items.length === 1
                      ? `<button type="button" class="icon-btn" data-edit-item="${esc(row.items[0].id)}" aria-label="Editar ${esc(row.base)}">${icon('edit')}</button>
                         <button type="button" class="icon-btn danger" data-del-item="${esc(row.items[0].id)}" aria-label="Excluir ${esc(row.base)}">${icon('trash')}</button>`
                      : `<button type="button" class="icon-btn" data-row-panel="${esc(row.items[0].id)}" aria-label="Abrir ${esc(row.base)}">${icon('more')}</button>`}
                  </span>
                </td>
                ${SIZES.map((s) => cell(sized.find((i) => i.size === s))).join('')}
                ${cell(unique[0])}
                <td class="num grade-cell"><strong>${owned}/${planned}</strong></td>
                <td class="num grade-cell"><span class="${missing ? 'missing' : 'done'}">${missing || '✓'}</span></td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </section>`).join('') + `<p class="help-text">Toque em um número para abrir o item e somar compras ou presentes.</p>`;

  container.querySelectorAll('[data-item-row]').forEach((b) => {
    b.onclick = () => {
      const item = ctx.state.enxovalItems.find((i) => i.id === b.dataset.itemRow);
      if (item) openItemQuick(ctx, item);
    };
  });
  container.querySelectorAll('[data-add-in]').forEach((b) => {
    b.onclick = () => openItemModal(ctx, null, b.dataset.addIn);
  });
  container.querySelectorAll('[data-row-panel]').forEach((b) => {
    b.onclick = () => {
      const item = ctx.state.enxovalItems.find((i) => i.id === b.dataset.rowPanel);
      if (item) openItemQuick(ctx, item);
    };
  });
  bindItemActions(container, ctx);
}

function bindItemActions(container, ctx) {
  container.querySelectorAll('[data-buy-one]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.buyOne;
      const purchase = { id: generateId('buy'), qty: 1, mode: 'avista', totalCents: null, date: todayLocalISO(), qtyOnly: true, installments: [] };
      const ok = ctx.updateState((s) => {
        const item = s.enxovalItems.find((i) => i.id === id);
        if (item) item.purchases.push(purchase);
      });
      if (ok) toast('+1 comprado', { label: 'Desfazer', run: () => ctx.updateState((s) => { const i = s.enxovalItems.find((x) => x.id === id); if (i) i.purchases = i.purchases.filter((p) => p.id !== purchase.id); }) });
    };
  });
  container.querySelectorAll('[data-gift-one]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.giftOne;
      const before = ctx.state.enxovalItems.find((i) => i.id === id)?.giftedQty || 0;
      const ok = ctx.updateState((s) => { const i = s.enxovalItems.find((x) => x.id === id); if (i) i.giftedQty += 1; });
      if (ok) toast('+1 presente', { label: 'Desfazer', run: () => ctx.updateState((s) => { const i = s.enxovalItems.find((x) => x.id === id); if (i) i.giftedQty = before; }) });
    };
  });
  container.querySelectorAll('[data-offers]').forEach((b) => {
    b.onclick = () => {
      const item = ctx.state.enxovalItems.find((i) => i.id === b.dataset.offers);
      if (item) openOffersModal(ctx, item);
    };
  });
  container.querySelectorAll('[data-edit-item]').forEach((b) => {
    b.onclick = () => {
      const item = ctx.state.enxovalItems.find((i) => i.id === b.dataset.editItem);
      if (item) openItemModal(ctx, item);
    };
  });
  container.querySelectorAll('[data-del-item]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.delItem;
      const item = ctx.state.enxovalItems.find((i) => i.id === id);
      if (!item || !confirmAction(`Excluir "${item.name}" e suas compras e ofertas?`)) return;
      const idx = ctx.state.enxovalItems.findIndex((i) => i.id === id);
      const ok = ctx.updateState((s) => { s.enxovalItems = s.enxovalItems.filter((i) => i.id !== id); });
      if (ok) toast('Item excluído', { label: 'Desfazer', run: () => ctx.updateState((s) => s.enxovalItems.splice(idx, 0, item)) });
    };
  });
}

function askText(title, label, value, onSave) {
  openModal(title, `<form id="ask-form" class="stack">
    <div class="form-field"><label for="ask-input">${esc(label)}</label><input id="ask-input" type="text" maxlength="80" value="${esc(value)}"></div>
    <p class="field-error" id="ask-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="ask-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#ask-cancel').onclick = close;
    body.querySelector('#ask-form').onsubmit = (e) => {
      e.preventDefault();
      const v = body.querySelector('#ask-input').value.trim();
      if (!v) { body.querySelector('#ask-err').textContent = 'Escreva um valor.'; return; }
      close();
      onSave(v);
    };
  });
}

/* --------------------------- painel de item --------------------------- */

function openItemQuick(ctx, item) {
  const q = getItemQuantities(item);
  openModal(item.name, `<div class="stack">
    <div class="hstack" style="justify-content:space-between">
      <div><p class="eyebrow">${esc(item.category)}${item.size ? ` · ${esc(item.size)}` : ''}</p>
        <h3 style="margin:0">Tenho ${q.ownedQty} de ${q.plannedQty}</h3>
        <p class="help-text">${q.boughtQty} comprado(s) · ${q.giftedQty} presente(s) · ${q.missingQty} faltando</p></div>
    </div>
    <div class="progress"><div class="progress-fill ${q.missingQty ? 'clay' : ''}" style="width:${q.pct}%"></div></div>
    <div class="hstack">
      <button type="button" class="btn btn-primary btn-sm" id="q-buy">+ comprado</button>
      <button type="button" class="btn btn-secondary btn-sm" id="q-gift">+ presente</button>
      <button type="button" class="btn btn-secondary btn-sm" id="q-less">− 1</button>
    </div>
    <div class="hstack">
      <button type="button" class="btn btn-ghost btn-sm" id="q-plan">Quantidade planejada</button>
      <button type="button" class="btn btn-ghost btn-sm" id="q-edit">Editar item</button>
      <button type="button" class="btn btn-ghost btn-sm" id="q-offers">Ofertas (${item.offers.length})</button>
      <button type="button" class="btn btn-ghost btn-sm" id="q-del" style="color:var(--danger)">Excluir</button>
    </div>
  </div>`, (body, close) => {
    const act = (fn) => { if (ctx.updateState(fn)) { close(); openItemQuick(ctx, ctx.state.enxovalItems.find((i) => i.id === item.id)); } };
    body.querySelector('#q-buy').onclick = () => act((s) => {
      const i = s.enxovalItems.find((x) => x.id === item.id);
      if (i) i.purchases.push({ id: generateId('buy'), qty: 1, mode: 'avista', totalCents: null, date: todayLocalISO(), qtyOnly: true, installments: [] });
    });
    body.querySelector('#q-gift').onclick = () => act((s) => { const i = s.enxovalItems.find((x) => x.id === item.id); if (i) i.giftedQty += 1; });
    body.querySelector('#q-less').onclick = () => act((s) => {
      const i = s.enxovalItems.find((x) => x.id === item.id);
      if (!i) return;
      const quick = [...i.purchases].reverse().find((p) => p.qtyOnly);
      if (quick) i.purchases = i.purchases.filter((p) => p.id !== quick.id);
      else if (i.giftedQty > 0) i.giftedQty -= 1;
    });
    body.querySelector('#q-plan').onclick = () => {
      askText('Quantidade planejada', 'Quantas peças você quer ter?', String(item.plannedQty), (v) => {
        const n = Number(v.replace(/\D/g, ''));
        if (!Number.isInteger(n) || n < 0) return;
        act((s) => { const i = s.enxovalItems.find((x) => x.id === item.id); if (i) i.plannedQty = n; });
      });
    };
    body.querySelector('#q-edit').onclick = () => { close(); openItemModal(ctx, item); };
    body.querySelector('#q-del').onclick = () => {
      close();
      if (!confirmAction(`Excluir "${item.name}" e suas compras e ofertas?`)) return;
      const idx = ctx.state.enxovalItems.findIndex((i) => i.id === item.id);
      const ok = ctx.updateState((s) => { s.enxovalItems = s.enxovalItems.filter((i) => i.id !== item.id); });
      if (ok) toast('Item excluído', { label: 'Desfazer', run: () => ctx.updateState((s) => s.enxovalItems.splice(idx, 0, item)) });
    };
    body.querySelector('#q-offers').onclick = () => { close(); openOffersModal(ctx, item); };
  });
}

function openItemModal(ctx, existing, presetCategory = '', presetLink = '') {
  const { state } = ctx;
  const isNew = !existing?.id;
  const it = !isNew ? existing : { name: '', base: '', category: presetCategory || state.enxovalCategories[0] || 'Outros', size: '', priority: 'Antes do parto', plannedQty: 1, estimatedUnitCents: null, link: presetLink, notes: '' };
  const estStr = Number.isInteger(it.estimatedUnitCents) ? (it.estimatedUnitCents / 100).toFixed(2).replace('.', ',') : '';
  const cats = [...new Set([...state.enxovalCategories, it.category].filter(Boolean))];

  openModal(isNew ? 'Novo item' : 'Editar item', `<form id="item-form" class="stack" novalidate>
    <div class="form-field"><label for="it-name">Nome</label><input id="it-name" type="text" maxlength="80" value="${esc(it.name)}" placeholder="ex.: Bodies manga curta"></div>
    <div class="form-grid">
      <div class="form-field"><label for="it-cat">Categoria</label>
        <select id="it-cat">${cats.map((c) => `<option ${c === it.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}<option value="__new">Criar categoria…</option></select>
      </div>
      <div class="form-field"><label for="it-size">Tamanho</label>
        <div class="chip-row" id="it-size-chips">${['', 'RN', 'P', 'M', 'G'].map((s) => `<button type="button" class="chip ${(it.size || '') === s ? 'active' : ''}" data-size="${s}">${s || 'Único'}</button>`).join('')}</div>
      </div>
    </div>
    <div class="form-grid">
      <div class="form-field"><label for="it-plan">Quantidade planejada</label><input id="it-plan" type="number" min="0" step="1" value="${it.plannedQty}"></div>
      <div class="form-field"><label for="it-prio">Prioridade</label><select id="it-prio">
        <option ${it.priority === 'Antes do parto' ? 'selected' : ''}>Antes do parto</option>
        <option ${it.priority === 'Pode esperar' ? 'selected' : ''}>Pode esperar</option></select></div>
    </div>
    <div class="form-grid">
      <div class="form-field"><label for="it-est">Preço estimado por unidade (R$)</label><input id="it-est" type="text" value="${esc(estStr)}" placeholder="vazio = a cotar"></div>
      <div class="form-field"><label for="it-link">Link de loja</label><input id="it-link" type="text" inputmode="url" value="${esc(it.link)}" placeholder="www.loja.com.br/produto"></div>
    </div>
    <div class="form-field"><label for="it-notes">Notas</label><input id="it-notes" type="text" maxlength="200" value="${esc(it.notes)}"></div>
    <p class="field-error" id="it-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="it-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    let size = it.size || '';
    body.querySelectorAll('[data-size]').forEach((b) => {
      b.onclick = () => {
        size = b.dataset.size;
        body.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    body.querySelector('#it-cat').onchange = (e) => {
      if (e.target.value !== '__new') return;
      e.target.value = it.category;
      askText('Nova categoria', 'Nome da categoria', '', (name) => {
        ctx.updateState((s) => { if (!s.enxovalCategories.includes(name)) s.enxovalCategories.push(name); });
        const sel = body.querySelector('#it-cat');
        sel.insertAdjacentHTML('beforeend', `<option value="${esc(name)}">${esc(name)}</option>`);
        sel.value = name;
      });
    };
    body.querySelector('#it-cancel').onclick = close;
    body.querySelector('#item-form').onsubmit = (e) => {
      e.preventDefault();
      const err = body.querySelector('#it-err');
      const name = body.querySelector('#it-name').value.trim();
      const category = body.querySelector('#it-cat').value;
      const plannedQty = Number(body.querySelector('#it-plan').value);
      const est = parseBRLToCents(body.querySelector('#it-est').value);
      const rawLink = body.querySelector('#it-link').value.trim();
      const parsed = recognizeStoreFromUrl(rawLink);
      if (!name) { err.textContent = 'Informe o nome do item.'; return; }
      if (!Number.isInteger(plannedQty) || plannedQty < 0) { err.textContent = 'Quantidade precisa ser inteiro ≥ 0.'; return; }
      if (est.invalid) { err.textContent = 'Preço estimado inválido.'; return; }
      if (rawLink && !parsed.valid) { err.textContent = 'Link inválido: use um endereço http ou https.'; return; }
      const rec = {
        name, category, size,
        base: (!isNew && existing.base && existing.size === size ? existing.base : name),
        priority: body.querySelector('#it-prio').value,
        plannedQty,
        estimatedUnitCents: est.empty ? null : est.cents,
        link: parsed.valid ? parsed.url : '',
        notes: body.querySelector('#it-notes').value.trim(),
      };
      const ok = ctx.updateState((s) => {
        if (!isNew) {
          const target = s.enxovalItems.find((x) => x.id === existing.id);
          if (target) Object.assign(target, rec);
        } else {
          s.enxovalItems.push({
            id: generateId('item'), ...rec, subcategory: '', giftedQty: 0,
            selectedOfferId: null, purchases: [], offers: [],
          });
        }
        if (!s.enxovalCategories.includes(category)) s.enxovalCategories.push(category);
      });
      if (ok) close();
    };
  });
}

/* --------------------------- categorias --------------------------- */

function drawCategories(panel, ctx, categories) {
  if (!panel) return;
  if (panel.classList.contains('hidden')) { panel.innerHTML = ''; return; }
  const counts = new Map();
  for (const item of ctx.state.enxovalItems) counts.set(item.category, (counts.get(item.category) || 0) + 1);
  panel.innerHTML = `<section class="card">
    <div class="section-head"><div><h3>Categorias</h3><p class="help-text">Renomear aqui atualiza os itens. Excluir move os itens para “Outros”.</p></div>
      <button type="button" class="btn btn-ghost btn-sm" id="reset-cats">Restaurar padrão</button></div>
    ${categories.map((c) => `<div class="list-item">
      <div class="li-main hstack"><span class="cat-dot" style="background:${tone(c)}"></span>
        <strong>${esc(c)}</strong> <span class="count-chip">${counts.get(c) || 0}</span></div>
      <div class="btn-row">
        <button type="button" class="icon-btn" data-rename-cat="${esc(c)}" aria-label="Renomear ${esc(c)}">${icon('edit')}</button>
        <button type="button" class="icon-btn danger" data-del-cat="${esc(c)}" aria-label="Excluir ${esc(c)}">${icon('trash')}</button>
      </div>
    </div>`).join('')}
    <form class="inline-input" id="cat-add" style="margin-top:.6rem">
      <input type="text" id="cat-name" placeholder="Nova categoria e Enter" maxlength="60" aria-label="Nova categoria">
      <button type="submit" class="btn btn-primary btn-sm">${icon('plus')}</button>
    </form>
  </section>`;

  panel.querySelector('#cat-add').onsubmit = (e) => {
    e.preventDefault();
    const input = panel.querySelector('#cat-name');
    const name = input.value.trim();
    if (!name) return;
    if (ctx.updateState((s) => { if (!s.enxovalCategories.includes(name)) s.enxovalCategories.push(name); })) {
      requestAnimationFrame(() => panel.querySelector('#cat-name')?.focus());
    }
  };
  panel.querySelectorAll('[data-rename-cat]').forEach((b) => {
    b.onclick = () => {
      const old = b.dataset.renameCat;
      askText('Renomear categoria', 'Novo nome', old, (next) => {
        if (!next || next === old) return;
        ctx.updateState((s) => {
          s.enxovalCategories = s.enxovalCategories.map((c) => (c === old ? next : c));
          s.enxovalItems.forEach((i) => { if (i.category === old) i.category = next; });
          s.enxovalFilters.forEach((f) => { if (f.rules?.category === old) f.rules.category = next; });
        });
      });
    };
  });
  panel.querySelectorAll('[data-del-cat]').forEach((b) => {
    b.onclick = () => {
      const name = b.dataset.delCat;
      if (!confirmAction(`Excluir a categoria "${name}"? Os itens vão para "Outros".`)) return;
      ctx.updateState((s) => {
        s.enxovalCategories = s.enxovalCategories.filter((c) => c !== name);
        s.enxovalItems.forEach((i) => { if (i.category === name) i.category = 'Outros'; });
        if (!s.enxovalCategories.includes('Outros')) s.enxovalCategories.push('Outros');
      });
    };
  });
  panel.querySelector('#reset-cats').onclick = () => {
    if (!confirmAction('Restaurar as categorias padrão? Itens e filtros continuam como estão.')) return;
    ctx.updateState((s) => { s.enxovalCategories = [...new Set([...s.enxovalCategories, ...ENXOVAL_CATEGORIES])]; });
  };
}

/* ----------------------------- filtros ----------------------------- */

function openFilterModal(ctx, existing) {
  const { state } = ctx;
  const f = existing || { name: '', rules: { category: '', status: 'todos', priority: '', size: '' } };
  const r = f.rules || {};
  openModal(existing ? 'Editar filtro' : 'Novo filtro', `<form id="flt-form" class="stack">
    <div class="form-field"><label for="f-name">Nome do filtro</label><input id="f-name" type="text" maxlength="40" value="${esc(f.name)}" placeholder="ex.: Fraldas P"></div>
    <div class="form-grid">
      <div class="form-field"><label for="f-cat">Categoria</label><select id="f-cat"><option value="">Todas</option>
        ${state.enxovalCategories.map((c) => `<option ${r.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
      <div class="form-field"><label for="f-status">Situação</label><select id="f-status">
        <option value="todos" ${r.status === 'todos' || !r.status ? 'selected' : ''}>Todas</option>
        <option value="faltando" ${r.status === 'faltando' ? 'selected' : ''}>Faltando</option>
        <option value="completo" ${r.status === 'completo' ? 'selected' : ''}>Completos</option>
        <option value="comprados" ${r.status === 'comprados' ? 'selected' : ''}>Com compras</option>
        <option value="presentes" ${r.status === 'presentes' ? 'selected' : ''}>Com presentes</option>
      </select></div>
      <div class="form-field"><label for="f-prio">Prioridade</label><select id="f-prio">
        <option value="">Todas</option>
        <option ${r.priority === 'Antes do parto' ? 'selected' : ''}>Antes do parto</option>
        <option ${r.priority === 'Pode esperar' ? 'selected' : ''}>Pode esperar</option></select></div>
      <div class="form-field"><label for="f-size">Tamanho</label><select id="f-size">
        <option value="">Todos</option>${['RN', 'P', 'M', 'G'].map((s) => `<option ${r.size === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
    </div>
    <p class="field-error" id="f-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar filtro</button></div>
  </form>`, (body, close) => {
    body.querySelector('#flt-form').onsubmit = (e) => {
      e.preventDefault();
      const name = body.querySelector('#f-name').value.trim();
      if (!name) { body.querySelector('#f-err').textContent = 'Dê um nome ao filtro.'; return; }
      const rules = {
        category: body.querySelector('#f-cat').value,
        status: body.querySelector('#f-status').value,
        priority: body.querySelector('#f-prio').value,
        size: body.querySelector('#f-size').value,
      };
      const ok = ctx.updateState((s) => {
        if (existing) {
          const t = s.enxovalFilters.find((x) => x.id === existing.id);
          if (t) Object.assign(t, { name, rules });
        } else {
          s.enxovalFilters.push({ id: generateId('flt'), name, rules });
        }
      });
      if (ok) close();
    };
  });
}

function openCapModal(ctx) {
  const cur = ctx.state.budgetCapCents !== null ? (ctx.state.budgetCapCents / 100).toFixed(2).replace('.', ',') : '';
  openModal('Teto do orçamento', `<form id="cap-form" class="stack">
    <div class="form-field"><label for="cap-val">Teto em R$ (vazio remove)</label><input id="cap-val" type="text" value="${esc(cur)}" placeholder="1400,00"></div>
    <p class="field-error" id="cap-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#cap-form').onsubmit = (e) => {
      e.preventDefault();
      const p = parseBRLToCents(body.querySelector('#cap-val').value);
      if (p.invalid) { body.querySelector('#cap-err').textContent = 'Valor inválido.'; return; }
      if (ctx.updateState((s) => { s.budgetCapCents = p.empty ? null : p.cents; })) close();
    };
  });
}

/* ----------------------------- ofertas ----------------------------- */

function openLinkModal(ctx) {
  const { state } = ctx;
  openModal('Oferta por link', `<form id="link-form" class="stack" novalidate>
    <p class="help-text">Cole o link do anúncio. O app reconhece a loja pelo domínio e preenche o resto com você. Preço, frete e variação são digitados manualmente; o app não consulta lojas nem compra nada.</p>
    <div class="form-field"><label for="imp-item">Vincular a</label>
      <select id="imp-item">${state.enxovalItems.map((i) => `<option value="${esc(i.id)}">${esc(i.name)}${i.size ? ` · ${esc(i.size)}` : ''}</option>`).join('')}
      <option value="__new">Criar um novo item</option></select></div>
    <div class="form-field"><label for="imp-url">Link do anúncio</label><input id="imp-url" type="text" inputmode="url" placeholder="www.loja.com.br/produto" autocomplete="off"></div>
    <p class="field-error" id="imp-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Continuar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#link-form').onsubmit = (e) => {
      e.preventDefault();
      const hit = recognizeStoreFromUrl(body.querySelector('#imp-url').value);
      if (!hit.valid) { body.querySelector('#imp-err').textContent = 'Cole um endereço válido (http ou https).'; return; }
      const sel = body.querySelector('#imp-item').value;
      if (sel === '__new') {
        close();
        openItemModal(ctx, null, state.enxovalCategories[0], hit.url);
        return;
      }
      const item = state.enxovalItems.find((i) => i.id === sel);
      close();
      openOfferModal(ctx, item, { store: hit.store, url: hit.url, short: hit.short });
    };
  });
}

function openOffersModal(ctx, item) {
  openModal(`Ofertas — ${item.name}`, `<div class="stack">
    <div class="btn-row">
      <button type="button" class="btn btn-primary btn-sm" id="off-new">${icon('plus')} Oferta manual</button>
      <button type="button" class="btn btn-secondary btn-sm" id="off-link">${icon('link')} Por link</button>
      ${item.selectedOfferId ? '<button type="button" class="btn btn-ghost btn-sm" id="off-clear">Tirar do orçamento</button>' : ''}
    </div>
    <p class="help-text">Lojas reconhecidas pelo domínio: ${SUPPORTED_STORES.map((s) => s.name).join(', ')}.</p>
    ${item.offers.length ? `<div class="table-wrap"><table><thead><tr><th>Loja</th><th class="num">Pacote</th><th class="num">Frete</th><th class="num">Por un.</th><th></th></tr></thead><tbody>
      ${item.offers.map((o) => {
        const m = getOfferMetrics(o);
        const check = canSelectOfferForBudget(item, o);
        return `<tr>
          <td>${esc(o.store || 'Loja não informada')} ${productLink(o.url)} ${item.selectedOfferId === o.id ? '<span class="badge badge-ok">no orçamento</span>' : ''}
            ${isDiaperItem(item) && o.diaperSize ? `<span class="badge">${esc(o.diaperSize)}</span>` : ''}</td>
          <td class="num">${o.packagePriceCents !== null ? formatBRL(o.packagePriceCents) : '—'}<br><small>${o.unitsPerPackage || '?'} un.</small></td>
          <td class="num">${o.shippingCents === null ? 'a conferir' : o.shippingCents === 0 ? 'grátis' : formatBRL(o.shippingCents)}</td>
          <td class="num">${m.comparable ? formatBRL(m.unitPriceRawCents) : '—'}</td>
          <td><div class="btn-row">
            <button type="button" class="btn btn-primary btn-sm" data-use="${esc(o.id)}" ${check.ok ? '' : 'disabled'}>Usar</button>
            <button type="button" class="icon-btn" data-edit-off="${esc(o.id)}" aria-label="Editar oferta">${icon('edit')}</button>
            <button type="button" class="icon-btn danger" data-del-off="${esc(o.id)}" aria-label="Excluir oferta">${icon('trash')}</button>
          </div>${check.ok ? '' : `<p class="help-text">${esc(check.reason)}</p>`}</td>
        </tr>`;
      }).join('')}
    </tbody></table></div>` : '<p class="help-text">Nenhuma oferta cadastrada.</p>'}
  </div>`, (body, close) => {
    body.querySelector('#off-new').onclick = () => { close(); openOfferModal(ctx, item, null); };
    body.querySelector('#off-link').onclick = () => { close(); openLinkModal(ctx); };
    body.querySelector('#off-clear')?.addEventListener('click', () => {
      if (ctx.updateState((s) => { const t = s.enxovalItems.find((x) => x.id === item.id); if (t) t.selectedOfferId = null; })) close();
    });
    body.querySelectorAll('[data-use]').forEach((b) => {
      b.onclick = () => {
        if (ctx.updateState((s) => { const t = s.enxovalItems.find((x) => x.id === item.id); if (t) t.selectedOfferId = b.dataset.use; })) close();
      };
    });
    body.querySelectorAll('[data-edit-off]').forEach((b) => {
      b.onclick = () => {
        const o = item.offers.find((x) => x.id === b.dataset.editOff);
        if (o) { close(); openOfferModal(ctx, item, o); }
      };
    });
    body.querySelectorAll('[data-del-off]').forEach((b) => {
      b.onclick = () => {
        if (!confirmAction('Excluir esta oferta?')) return;
        if (ctx.updateState((s) => {
          const t = s.enxovalItems.find((x) => x.id === item.id);
          if (!t) return;
          t.offers = t.offers.filter((x) => x.id !== b.dataset.delOff);
          if (t.selectedOfferId === b.dataset.delOff) t.selectedOfferId = null;
        })) close();
      };
    });
  });
}

function openOfferModal(ctx, item, preset) {
  const existing = preset && preset.id ? preset : null;
  const o = preset || { store: '', url: '', packagePriceCents: null, unitsPerPackage: null, shippingCents: null, diaperSize: item.size || '', reviewConfirmed: false };
  const diaper = isDiaperItem(item);
  const money = (c) => (Number.isInteger(c) ? (c / 100).toFixed(2).replace('.', ',') : '');
  openModal(existing ? 'Editar oferta' : 'Nova oferta', `<form id="of-form" class="stack" novalidate>
    ${preset?.store || preset?.url ? `<p class="offer-note">${preset.store ? `Loja reconhecida: <strong>${esc(preset.store)}</strong>.` : 'Loja não reconhecida.'}${preset.short ? ' Link curto: o destino não foi conferido.' : ''} ${productLink(preset.url, 'Ver anúncio')}</p>` : ''}
    <div class="form-grid">
      <div class="form-field"><label for="of-store">Loja</label><input id="of-store" type="text" value="${esc(o.store)}"></div>
      <div class="form-field"><label for="of-url">Link</label><input id="of-url" type="text" inputmode="url" value="${esc(o.url)}"></div>
      <div class="form-field"><label for="of-price">Preço do pacote (R$)</label><input id="of-price" type="text" value="${esc(money(o.packagePriceCents))}"></div>
      <div class="form-field"><label for="of-units">Unidades no pacote</label><input id="of-units" type="number" min="1" step="1" value="${o.unitsPerPackage || ''}"></div>
      <div class="form-field"><label for="of-ship">Frete (R$; 0 = grátis)</label><input id="of-ship" type="text" value="${esc(money(o.shippingCents))}"></div>
      ${diaper ? `<div class="form-field"><label for="of-size">Tamanho da fralda</label><input id="of-size" type="text" value="${esc(o.diaperSize || '')}" placeholder="RN, P, M"></div>` : ''}
    </div>
    ${diaper ? `<label class="hstack" style="font-size:.82rem"><input type="checkbox" id="of-conf" ${o.reviewConfirmed ? 'checked' : ''}> Confirmei tamanho, unidades, preço e frete no anúncio.</label>` : ''}
    <p class="field-error" id="of-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar oferta</button></div>
  </form>`, (body, close) => {
    body.querySelector('#of-form').onsubmit = (e) => {
      e.preventDefault();
      const err = body.querySelector('#of-err');
      const rawUrl = body.querySelector('#of-url').value.trim();
      const parsed = recognizeStoreFromUrl(rawUrl);
      if (rawUrl && !parsed.valid) { err.textContent = 'Link inválido.'; return; }
      const p = parseBRLToCents(body.querySelector('#of-price').value);
      const f = parseBRLToCents(body.querySelector('#of-ship').value);
      if (p.invalid || f.invalid) { err.textContent = 'Verifique preço e frete.'; return; }
      const uRaw = body.querySelector('#of-units').value.trim();
      const units = uRaw ? Number(uRaw) : null;
      if (units !== null && (!Number.isInteger(units) || units < 1)) { err.textContent = 'Unidades deve ser inteiro positivo.'; return; }
      const rec = {
        id: existing?.id || generateId('off'),
        store: body.querySelector('#of-store').value.trim(),
        url: parsed.valid ? parsed.url : '',
        packagePriceCents: p.empty ? null : p.cents,
        unitsPerPackage: units,
        shippingCents: f.empty ? null : f.cents,
        diaperSize: diaper ? body.querySelector('#of-size').value.trim() : '',
        reviewConfirmed: diaper ? body.querySelector('#of-conf').checked : true,
      };
      const ok = ctx.updateState((s) => {
        const t = s.enxovalItems.find((x) => x.id === item.id);
        if (!t) return;
        if (existing) {
          t.offers = t.offers.map((x) => (x.id === existing.id ? rec : x));
          if (t.selectedOfferId === rec.id && !canSelectOfferForBudget(t, rec).ok) t.selectedOfferId = null;
        } else t.offers.push(rec);
      });
      if (ok) close();
    };
  });
}

return { renderEnxovalView };
})();
__m['js/views/bebe.js'] = (function () {
const { todayLocalISO, formatDateBR, formatDuration, formatRelativeDay, addDaysISO, routineDaySummary, routineRangeSeries, sleepMinutesOf, lastBathDaysAgo, ROUTINE_KINDS, vaccineSummary, parseLocalDate, diaperStockSummary, DIAPER_SIZES, nowTimeHM, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, openModal, confirmAction, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { barChart, lineChart } = __m['js/charts.js'];
const { generateId } = __m['js/state.js'];
const { quickLog, startSleep, stopSleep, sleepElapsedMinutes, removeLogWithUndo } = __m['js/actions.js'];







let tab = 'rotina';
let filter = 'all';
const openDays = new Set([todayLocalISO()]);

const METHODS = ['Peito', 'Leite materno extraído', 'Fórmula', 'Outro'];
const SIDES = ['Esquerdo', 'Direito', 'Ambos'];
const DIAPERS = ['Xixi', 'Cocô', 'Xixi e cocô', 'Seca'];

const VACCINE_SUGGESTIONS = [
  'BCG', 'Hepatite B', 'Pentavalente', 'VIP (poliomielite)', 'VOP', 'Pneumocócica 10',
  'Rotavírus', 'Meningocócica C', 'Tríplice viral', 'Varicela', 'Febre amarela', 'Influenza', 'dTpa',
];

function renderBebeView(root, ctx) {
  if (ctx.section) { tab = ctx.section; ctx.section = undefined; }

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Diário de bordo</p>
        <h2 class="page-title">Bebê</h2>
        <p class="page-subtitle">Rotina registrada em um toque, com leitura do que os dados mostram, e o registro de vacinas.</p>
      </div>
      <div class="btn-row" id="bebe-actions"></div>
    </div>
    <div class="tabs" role="tablist">
      <button type="button" class="tab-btn ${tab === 'rotina' ? 'active' : ''}" data-tab="rotina" role="tab" aria-selected="${tab === 'rotina'}">Rotina</button>
      <button type="button" class="tab-btn ${tab === 'crescimento' ? 'active' : ''}" data-tab="crescimento" role="tab" aria-selected="${tab === 'crescimento'}">Crescimento</button>
      <button type="button" class="tab-btn ${tab === 'vacinas' ? 'active' : ''}" data-tab="vacinas" role="tab" aria-selected="${tab === 'vacinas'}">Vacinas</button>
    </div>
    <div id="bebe-body"></div>
  `;

  root.querySelectorAll('[data-tab]').forEach((b) => {
    b.onclick = () => { tab = b.dataset.tab; renderBebeView(root, ctx); };
  });

  const body = root.querySelector('#bebe-body');
  const actions = root.querySelector('#bebe-actions');
  if (tab === 'rotina') renderRotina(body, ctx, actions);
  else if (tab === 'crescimento') renderCrescimento(body, ctx, actions);
  else renderVacinas(body, ctx, actions);
}

/* ------------------------------- rotina ------------------------------- */

function renderRotina(body, ctx, actions) {
  const { state } = ctx;
  const today = todayLocalISO();
  const summary = routineDaySummary(state.routineLogs, today);
  const week = routineRangeSeries(state.routineLogs, today, 7);
  const activeMin = sleepElapsedMinutes(state.activeSleep);
  const bathDays = lastBathDaysAgo(state.routineLogs, today);
  const mamadasWeek = week.reduce((a, d) => a + d.mamadas, 0);
  const trocasWeek = week.reduce((a, d) => a + d.trocas, 0);

  actions.innerHTML = `
    <button type="button" class="btn btn-secondary" id="log-detail">${icon('edit')} Registro com detalhes</button>
  `;

  const days = [...new Set(state.routineLogs.map((l) => l.date))].sort().reverse();

  body.innerHTML = `
    ${state.activeSleep ? `<div class="alert-banner" style="display:flex;align-items:center;gap:.6rem;background:var(--sky-tint);border-color:#CFDEEB;color:var(--sky)">
      <strong>${icon('moon')} Sono em andamento</strong>
      <span>desde ${esc(state.activeSleep.time)} (${formatDuration(activeMin)})</span>
      <button type="button" class="btn btn-primary btn-sm right" id="sleep-stop">Encerrar</button>
    </div>` : ''}

    ${(() => {
      const stock = diaperStockSummary(state, today);
      const days = stock.daysLeft;
      const alert = days !== null && days <= 5;
      return `<section class="card card-tight stock-card">
        <div class="hstack" style="justify-content:space-between;flex-wrap:wrap">
          <div>
            <p class="eyebrow">Estoque de fraldas · tamanho ${esc(stock.size)}</p>
            <h3 style="margin:0">${stock.remaining} <small style="font-size:.75rem;font-weight:600;color:var(--ink-faint)">restantes</small></h3>
            <p class="help-text">${stock.initial ? `${stock.used} ${stock.used === 1 ? 'usada' : 'usadas'} desde a última contagem${stock.avg ? ` · média de ${stock.avg.toFixed(1)} por dia` : ''}` : 'Informe quantas fraldas você tem para o app descontar a cada troca.'}
              ${days !== null ? ` · <strong>${days < 1 ? 'menos de 1 dia' : `cerca de ${plural(Math.floor(days), 'dia', 'dias')}`}</strong>` : ''}</p>
          </div>
          <div class="btn-row">
            ${alert ? '<span class="badge badge-warn">hora de pesquisar oferta</span>' : ''}
            <button type="button" class="btn btn-secondary btn-sm" id="stock-edit">Ajustar</button>
            ${alert ? '<button type="button" class="btn btn-ghost btn-sm" data-goto-enxoval>Ver enxoval</button>' : ''}
          </div>
        </div>
      </section>`;
    })()}

    <div class="quick-grid" aria-label="Registro rápido">
      ${Object.entries(ROUTINE_KINDS).map(([kind, meta]) => `
        <button type="button" class="quick tone-${meta.tone}" data-quick="${kind}">
          <span class="quick-icon">${icon(meta.icon)}</span>
          <strong>${kind === 'sono' && state.activeSleep ? 'Encerrar sono' : meta.label}</strong>
          <small>${kind === 'sono' ? (state.activeSleep ? formatDuration(activeMin) : 'iniciar cronômetro') : kind === 'mamada' ? 'peito, agora' : kind === 'troca' ? 'xixi, agora' : kind === 'banho' ? 'agora' : 'escrever'}</small>
          <span class="quick-plus">${kind === 'sono' && state.activeSleep ? '■' : '+'}</span>
        </button>`).join('')}
    </div>

    <div class="stat-strip" style="margin-top:1rem">
      <div class="stat">
        <span class="stat-label">Mamadas hoje</span>
        <span class="stat-val">${summary.mamadas.count}</span>
        <span class="stat-note">${summary.mamadas.sinceLast !== null ? `última há ${formatDuration(summary.mamadas.sinceLast)}` : 'sem registro hoje'}${summary.mamadas.totalMl ? ` · ${summary.mamadas.totalMl} mL` : ''}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Trocas hoje</span>
        <span class="stat-val">${summary.trocas.count}</span>
        <span class="stat-note">${summary.trocas.xixi} xixi · ${summary.trocas.coco} cocô</span>
      </div>
      <div class="stat">
        <span class="stat-label">Sono hoje</span>
        <span class="stat-val">${summary.sono.count ? formatDuration(summary.sono.total) : '—'}</span>
        <span class="stat-note">${summary.sono.count ? `${summary.sono.count} período(s) · maior ${formatDuration(summary.sono.longest)}` : 'nada registrado'}</span>
      </div>
      <div class="stat">
        <span class="stat-label">Último banho</span>
        <span class="stat-val">${bathDays === null ? '—' : bathDays === 0 ? 'hoje' : `${bathDays}d`}</span>
        <span class="stat-note">${summary.banhos.count ? `hoje às ${esc(summary.banhos.lastTime)}` : 'sem banho hoje'}</span>
      </div>
    </div>

    <section class="card">
      <div class="section-head"><div><h3>O que os registros mostram</h3><p class="help-text">Comparação com a própria rotina dos últimos 7 dias.</p></div></div>
      <div class="card-grid">
        <div>
          <p class="help-text"><strong>${mamadasWeek}</strong> mamadas em 7 dias · média ${(mamadasWeek / 7).toFixed(1)}/dia</p>
          ${barChart(week.map((d) => ({ label: d.label, value: d.mamadas, title: `${formatDateBR(d.day)}: ${d.mamadas}` })), { tone: '', ariaLabel: 'Mamadas por dia' })}
        </div>
        <div>
          <p class="help-text"><strong>${trocasWeek}</strong> trocas em 7 dias · média ${(trocasWeek / 7).toFixed(1)}/dia</p>
          ${barChart(week.map((d) => ({ label: d.label, value: d.trocas, title: `${formatDateBR(d.day)}: ${d.trocas}` })), { tone: 'gold', ariaLabel: 'Trocas por dia' })}
        </div>
        <div>
          <p class="help-text"><strong>${formatDuration(week.reduce((a, d) => a + d.sonoMin, 0))}</strong> de sono em 7 dias</p>
          ${barChart(week.map((d) => ({ label: d.label, value: d.sonoMin, title: `${formatDateBR(d.day)}: ${formatDuration(d.sonoMin)}` })), { tone: 'sky', format: (v) => formatDuration(v), ariaLabel: 'Sono por dia' })}
        </div>
      </div>
      <div style="margin-top:.8rem">
        ${summary.mamadas.avgGap ? `<div class="insight"><span class="insight-icon">${icon('clock')}</span><div class="insight-body"><strong>Intervalo médio entre mamadas hoje: ${formatDuration(summary.mamadas.avgGap)}</strong><small>${summary.mamadas.count} mamadas registradas${summary.mamadas.methods ? ` · ${Object.entries(summary.mamadas.methods).map(([k, v]) => `${k} (${v})`).join(', ')}` : ''}</small></div></div>` : ''}
        ${summary.sono.last ? `<div class="insight"><span class="insight-icon">${icon('moon')}</span><div class="insight-body"><strong>Último sono: ${esc(summary.sono.last.time)}–${esc(summary.sono.last.endTime || 'em andamento')}</strong><small>${formatDuration(sleepMinutesOf(summary.sono.last))}</small></div></div>` : ''}
        ${summary.trocas.lastTime ? `<div class="insight"><span class="insight-icon">${icon('diaper')}</span><div class="insight-body"><strong>Última troca às ${esc(summary.trocas.lastTime)}</strong><small>${summary.trocas.count} no dia</small></div></div>` : ''}
      </div>
    </section>

    <section class="card">
      <div class="section-head">
        <div><h3>Histórico</h3><p class="help-text">Cada linha mostra o que foi registrado, não só o horário.</p></div>
        <div class="chip-row">
          <button type="button" class="chip ${filter === 'all' ? 'active' : ''}" data-filter="all">Todos</button>
          ${Object.entries(ROUTINE_KINDS).map(([k, m]) => `<button type="button" class="chip ${filter === k ? 'active' : ''}" data-filter="${k}">${m.label}</button>`).join('')}
        </div>
      </div>
      ${days.length ? days.map((day) => {
        const logs = state.routineLogs.filter((l) => l.date === day && (filter === 'all' || l.kind === filter)).sort((a, b) => (b.time || '').localeCompare(a.time || ''));
        if (!logs.length) return '';
        const s = routineDaySummary(state.routineLogs, day);
        return `<details class="fold" data-day="${day}" ${openDays.has(day) ? 'open' : ''}>
          <summary>
            <span>${formatRelativeDay(day, today).replace(/^./, (c) => c.toLocaleUpperCase('pt-BR'))} <span class="fold-count">${formatDateBR(day)}</span></span>
            <span class="fold-count">${s.mamadas.count} mamadas · ${s.trocas.count} trocas · ${s.sono.count ? formatDuration(s.sono.total) : 'sem sono'}</span>
            <span class="fold-chev">${icon('chevron')}</span>
          </summary>
          <div class="fold-body">
            <div class="timeline">
              ${logs.map((l) => `<div class="tl-item tone-${ROUTINE_KINDS[l.kind]?.tone || ''}">
                <span class="tl-time">${esc(l.time || '—')}</span>
                <div class="tl-body"><strong>${ROUTINE_KINDS[l.kind]?.label || 'Registro'}</strong> ${logDetail(l)}
                  ${l.notes ? `<div class="help-text note-text">${esc(l.notes)}</div>` : ''}
                </div>
                <div class="tl-actions">
                  <button type="button" class="btn btn-ghost btn-sm" data-edit-log="${l.id}">Editar</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-del-log="${l.id}">Excluir</button>
                </div>
              </div>`).join('')}
            </div>
          </div>
        </details>`;
      }).join('') : `<div class="empty-state"><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+CiAgCiAgPHJlY3QgeD0iOSIgeT0iNSIgd2lkdGg9IjYiIGhlaWdodD0iMiIgZmlsbD0iI0U4QzI1QiIgLz4KICA8cmVjdCB4PSI3IiB5PSI3IiB3aWR0aD0iNCIgaGVpZ2h0PSIyIiBmaWxsPSIjRThDMjVCIiAvPgogIDxyZWN0IHg9IjYiIHk9IjkiIHdpZHRoPSI0IiBoZWlnaHQ9IjYiIGZpbGw9IiNFOEMyNUIiIC8+CiAgPHJlY3QgeD0iNyIgeT0iMTUiIHdpZHRoPSI0IiBoZWlnaHQ9IjIiIGZpbGw9IiNFOEMyNUIiIC8+CiAgPHJlY3QgeD0iOSIgeT0iMTciIHdpZHRoPSI2IiBoZWlnaHQ9IjIiIGZpbGw9IiNFOEMyNUIiIC8+CiAgPHJlY3QgeD0iMTYiIHk9IjciIHdpZHRoPSIyIiBoZWlnaHQ9IjIiIGZpbGw9IiM2RjlFQzQiIC8+CiAgPHJlY3QgeD0iMTciIHk9IjYiIHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNGRkZERjgiIC8+Cjwvc3ZnPg==" class="sprite sprite-md" alt=""><p>Nenhum registro ainda.</p><p class="help-text">Use os atalhos acima: cada toque registra com o horário atual.</p></div>`}
    </section>
  `;

  body.querySelectorAll('details.fold').forEach((d) => {
    d.addEventListener('toggle', () => { if (d.open) openDays.add(d.dataset.day); else openDays.delete(d.dataset.day); });
  });
  body.querySelectorAll('[data-filter]').forEach((b) => {
    b.onclick = () => { filter = b.dataset.filter; renderBebeView(body.closest('.view-root'), ctx); };
  });
  body.querySelectorAll('[data-quick]').forEach((b) => {
    b.onclick = () => {
      const kind = b.dataset.quick;
      if (kind === 'sono') { state.activeSleep ? stopSleep(ctx) : startSleep(ctx); return; }
      if (kind === 'anotacao') { openLogModal(ctx, 'anotacao', null); return; }
      quickLog(ctx, kind, kind === 'mamada' ? { method: 'Peito' } : kind === 'troca' ? { diaper: 'Xixi' } : {});
    };
  });
  body.querySelector('#sleep-stop')?.addEventListener('click', () => stopSleep(ctx));
  body.querySelector('#stock-edit').onclick = () => openStockModal(ctx);
  body.querySelector('[data-goto-enxoval]')?.addEventListener('click', () => ctx.navigate('enxoval'));
  actions.querySelector('#log-detail').onclick = () => openTypeChooser(ctx);
  body.querySelectorAll('[data-edit-log]').forEach((b) => {
    b.onclick = () => {
      const log = state.routineLogs.find((l) => l.id === b.dataset.editLog);
      if (log) openLogModal(ctx, log.kind, log);
    };
  });
  body.querySelectorAll('[data-del-log]').forEach((b) => {
    b.onclick = () => {
      const log = state.routineLogs.find((l) => l.id === b.dataset.delLog);
      if (log && confirmAction('Excluir este registro?')) removeLogWithUndo(ctx, log);
    };
  });
}

function logDetail(log) {
  const parts = [];
  if (log.kind === 'mamada') {
    if (log.method) parts.push(esc(log.method));
    if (log.side) parts.push(esc(log.side));
    if (Number.isInteger(log.volumeMl)) parts.push(`${log.volumeMl} mL`);
  }
  if (log.kind === 'troca' && log.diaper) parts.push(esc(log.diaper));
  if (log.kind === 'sono') {
    const dur = sleepMinutesOf(log);
    parts.push(`até ${log.endDate && log.endDate !== log.date ? `${formatDateBR(log.endDate)} ` : ''}${esc(log.endTime || '—')}`);
    if (dur !== null) parts.push(formatDuration(dur));
  }
  return parts.length ? `<span class="badge">${parts.join(' · ')}</span>` : '';
}

function openTypeChooser(ctx) {
  openModal('Registrar com detalhes', `<div class="quick-grid">
    ${Object.entries(ROUTINE_KINDS).map(([k, m]) => `<button type="button" class="quick tone-${m.tone}" data-pick="${k}"><span class="quick-icon">${icon(m.icon)}</span><strong>${m.label}</strong><small>abrir formulário</small></button>`).join('')}
  </div>`, (body, close) => {
    body.querySelectorAll('[data-pick]').forEach((b) => {
      b.onclick = () => { close(); openLogModal(ctx, b.dataset.pick, null); };
    });
  });
}

function openLogModal(ctx, kind, existing) {
  const now = new Date();
  const r = existing || { date: todayLocalISO(), time: `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`, endDate: todayLocalISO(), endTime: '', notes: '' };
  const opts = (arr, v) => arr.map((x) => `<option ${x === v ? 'selected' : ''}>${x}</option>`).join('');
  const title = existing ? `Editar ${ROUTINE_KINDS[kind].label.toLowerCase()}` : `Registrar ${ROUTINE_KINDS[kind].label.toLowerCase()}`;

  openModal(title, `<form id="log-form" class="stack" novalidate>
    <div class="form-grid">
      <div class="form-field"><label for="lg-date">${kind === 'sono' ? 'Início — data' : 'Data'}</label><input id="lg-date" type="date" value="${esc(r.date)}" required></div>
      <div class="form-field"><label for="lg-time">${kind === 'sono' ? 'Início — hora' : 'Hora'}</label><input id="lg-time" type="time" value="${esc(r.time)}" required></div>
      ${kind === 'sono' ? `<div class="form-field"><label for="lg-edate">Fim — data</label><input id="lg-edate" type="date" value="${esc(r.endDate || r.date)}"></div>
        <div class="form-field"><label for="lg-etime">Fim — hora</label><input id="lg-etime" type="time" value="${esc(r.endTime)}"></div>` : ''}
    </div>
    ${kind === 'mamada' ? `<div class="form-field"><label for="lg-method">Tipo de mamada</label><select id="lg-method">${opts(METHODS, r.method || 'Peito')}</select></div>
      <div class="form-grid">
        <div class="form-field" id="side-field"><label for="lg-side">Lado</label><select id="lg-side">${opts(SIDES, r.side)}</select></div>
        <div class="form-field" id="vol-field"><label for="lg-volume">Volume (mL)</label><input id="lg-volume" type="number" min="1" max="2000" step="1" value="${Number.isInteger(r.volumeMl) ? r.volumeMl : ''}" placeholder="opcional"></div>
      </div>` : ''}
    ${kind === 'troca' ? `<div class="form-field"><label>Tipo de troca</label><div class="chip-row" id="lg-diaper">${DIAPERS.map((d) => `<button type="button" class="chip ${d === (r.diaper || 'Xixi') ? 'active' : ''}" data-d="${d}">${d}</button>`).join('')}</div></div>` : ''}
    <div class="form-field"><label for="lg-notes">${kind === 'anotacao' ? 'Anotação' : 'Notas (opcional)'}</label><textarea id="lg-notes" maxlength="2000">${esc(r.notes || '')}</textarea></div>
    <p class="field-error" id="lg-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="lg-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    const el = (id) => body.querySelector(`#lg-${id}`);
    const val = (id) => el(id)?.value.trim() || '';
    let diaper = r.diaper || 'Xixi';
    body.querySelectorAll('[data-d]').forEach((b) => {
      b.onclick = () => {
        diaper = b.dataset.d;
        body.querySelectorAll('[data-d]').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    const syncMethod = () => {
      if (kind !== 'mamada') return;
      const m = val('method');
      el('side-field').hidden = m !== 'Peito';
      el('vol-field').hidden = !m || m === 'Peito';
    };
    el('method')?.addEventListener('change', syncMethod);
    syncMethod();
    el('cancel').onclick = close;

    body.querySelector('#log-form').onsubmit = (e) => {
      e.preventDefault();
      const date = val('date');
      const time = val('time');
      const err = el('err');
      if (!date || !time) { err.textContent = 'Informe data e hora.'; return; }
      const rec = {
        id: existing?.id || generateId('log'),
        kind, date, time,
        endDate: '', endTime: '',
        notes: val('notes'),
      };
      if (kind === 'sono') {
        rec.endDate = val('edate') || date;
        rec.endTime = val('etime');
        const dur = rec.endTime ? sleepMinutesOf(rec) : null;
        if (rec.endTime && (dur === null || dur < 0)) { err.textContent = 'O fim precisa ser depois do início. Se passou da meia-noite, ajuste a data de fim.'; return; }
      }
      if (kind === 'mamada') {
        rec.method = val('method');
        rec.side = rec.method === 'Peito' ? val('side') : '';
        const v = val('volume');
        if (v && rec.method !== 'Peito') {
          const n = Number(v);
          if (!Number.isSafeInteger(n) || n < 1) { err.textContent = 'Volume precisa ser um número inteiro positivo.'; return; }
          rec.volumeMl = n;
        }
      }
      if (kind === 'troca') rec.diaper = diaper;
      if (kind === 'anotacao' && !rec.notes) { err.textContent = 'Escreva a anotação.'; return; }

      const ok = ctx.updateState((s) => {
        if (existing) s.routineLogs = s.routineLogs.map((x) => (x.id === existing.id ? rec : x));
        else s.routineLogs.push(rec);
      });
      if (ok) { openDays.add(rec.date); close(); }
    };
  });
}

/* ------------------------------- vacinas ------------------------------- */

function renderVacinas(body, ctx, actions) {
  const { state } = ctx;
  const today = todayLocalISO();
  const vac = vaccineSummary(state.vaccines, today);

  actions.innerHTML = `<button type="button" class="btn btn-primary" id="new-vaccine">${icon('plus')} Vacina</button>`;

  body.innerHTML = `
    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Aplicadas</span><span class="stat-val">${vac.applied.length}</span><span class="stat-note">registradas com data</span></div>
      <div class="stat"><span class="stat-label">Previstas</span><span class="stat-val">${vac.planned.length}</span><span class="stat-note">${vac.next ? `próxima: ${formatDateBR(vac.next.date)}` : 'nenhuma futura'}</span></div>
      <div class="stat"><span class="stat-label">Sem data</span><span class="stat-val">${vac.undated.length}</span><span class="stat-note">anotadas para depois</span></div>
    </div>

    <section class="card">
      <div class="section-head"><div><h3>Registrar rápido</h3><p class="help-text">Toque no nome para abrir o registro com esse nome preenchido.</p></div></div>
      <div class="chip-row">
        ${VACCINE_SUGGESTIONS.map((v) => `<button type="button" class="chip" data-sug="${esc(v)}">+ ${esc(v)}</button>`).join('')}
      </div>
    </section>

    <section class="card">
      <div class="section-head"><div><h3>Caderneta</h3><p class="help-text">O calendário é definido pela caderneta e pela equipe de saúde; aqui fica o seu registro.</p></div></div>
      ${state.vaccines.length ? [...state.vaccines]
        .sort((a, b) => (b.date || '0000').localeCompare(a.date || '0000'))
        .map((v) => {
          const applied = v.date && v.date <= today;
          return `<div class="list-item">
            <div class="li-main">
              <div class="hstack" style="gap:.4rem">
                <strong>${esc(v.name)}</strong>
                ${v.dose ? `<span class="badge">${esc(v.dose)}</span>` : ''}
                <span class="badge ${applied ? 'badge-ok' : v.date ? 'badge-sky' : ''}">${applied ? 'aplicada' : v.date ? 'prevista' : 'sem data'}</span>
              </div>
              <div class="help-text">${v.date ? `${formatDateBR(v.date)}${v.date > today ? ` · ${formatRelativeDay(v.date, today)}` : ''}` : 'sem data definida'}${v.place ? ` · ${esc(v.place)}` : ''}${v.batch ? ` · lote ${esc(v.batch)}` : ''}</div>
              ${v.notes ? `<div class="help-text note-text">${esc(v.notes)}</div>` : ''}
            </div>
            <div class="btn-row">
              ${!applied ? `<button type="button" class="btn btn-secondary btn-sm" data-apply="${v.id}">Aplicada hoje</button>` : ''}
              <button type="button" class="icon-btn" data-edit-vac="${v.id}" aria-label="Editar ${esc(v.name)}">${icon('edit')}</button>
              <button type="button" class="icon-btn danger" data-del-vac="${v.id}" aria-label="Excluir ${esc(v.name)}">${icon('trash')}</button>
            </div>
          </div>`;
        }).join('')
        : `<div class="empty-state">${icon('syringe')}<p>Nenhuma vacina registrada.</p><p class="help-text">Comece pelo atalho acima quando a primeira dose for aplicada.</p></div>`}
    </section>
  `;

  actions.querySelector('#new-vaccine').onclick = () => openVaccineModal(ctx, null);
  body.querySelectorAll('[data-sug]').forEach((b) => { b.onclick = () => openVaccineModal(ctx, { name: b.dataset.sug }); });
  body.querySelectorAll('[data-edit-vac]').forEach((b) => {
    b.onclick = () => {
      const v = state.vaccines.find((x) => x.id === b.dataset.editVac);
      if (v) openVaccineModal(ctx, v);
    };
  });
  body.querySelectorAll('[data-apply]').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.apply;
      const before = state.vaccines.find((x) => x.id === id);
      const ok = ctx.updateState((s) => {
        const v = s.vaccines.find((x) => x.id === id);
        if (v) { v.date = today; }
      });
      if (ok) toast('Vacina marcada como aplicada hoje', { label: 'Desfazer', run: () => ctx.updateState((s) => { const v = s.vaccines.find((x) => x.id === id); if (v) v.date = before.date; }) });
    };
  });
  body.querySelectorAll('[data-del-vac]').forEach((b) => {
    b.onclick = () => {
      const v = state.vaccines.find((x) => x.id === b.dataset.delVac);
      if (!v || !confirmAction(`Excluir o registro de ${v.name}?`)) return;
      const ok = ctx.updateState((s) => { s.vaccines = s.vaccines.filter((x) => x.id !== v.id); });
      if (ok) toast('Vacina excluída', { label: 'Desfazer', run: () => ctx.updateState((s) => s.vaccines.push(v)) });
    };
  });
}

function openVaccineModal(ctx, existing) {
  const v = { name: '', dose: '', date: todayLocalISO(), place: '', batch: '', notes: '', ...(existing || {}) };
  const isNew = !existing?.id;
  openModal(isNew ? 'Nova vacina' : 'Editar vacina', `<form id="vac-form" class="stack">
    <div class="form-field"><label for="v-name">Vacina</label><input id="v-name" type="text" maxlength="80" value="${esc(v.name)}" placeholder="ex.: Pentavalente" list="vac-list">
      <datalist id="vac-list">${VACCINE_SUGGESTIONS.map((s) => `<option value="${esc(s)}"></option>`).join('')}</datalist>
    </div>
    <div class="form-grid">
      <div class="form-field"><label for="v-dose">Dose</label><input id="v-dose" type="text" maxlength="40" value="${esc(v.dose)}" placeholder="1ª, 2ª, reforço"></div>
      <div class="form-field"><label for="v-date">Data</label><input id="v-date" type="date" value="${esc(v.date)}"></div>
    </div>
    <div class="form-grid">
      <div class="form-field"><label for="v-place">Local (opcional)</label><input id="v-place" type="text" maxlength="80" value="${esc(v.place)}"></div>
      <div class="form-field"><label for="v-batch">Lote (opcional)</label><input id="v-batch" type="text" maxlength="40" value="${esc(v.batch)}"></div>
    </div>
    <div class="form-field"><label for="v-notes">Notas (opcional)</label><textarea id="v-notes" maxlength="500">${esc(v.notes)}</textarea></div>
    <p class="field-error" id="v-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="v-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#v-cancel').onclick = close;
    body.querySelector('#vac-form').onsubmit = (e) => {
      e.preventDefault();
      const name = body.querySelector('#v-name').value.trim();
      if (!name) { body.querySelector('#v-err').textContent = 'Informe o nome da vacina.'; return; }
      const rec = {
        id: existing?.id || generateId('vac'),
        name,
        dose: body.querySelector('#v-dose').value.trim(),
        date: body.querySelector('#v-date').value,
        place: body.querySelector('#v-place').value.trim(),
        batch: body.querySelector('#v-batch').value.trim(),
        notes: body.querySelector('#v-notes').value.trim(),
      };
      const ok = ctx.updateState((s) => {
        if (existing?.id) s.vaccines = s.vaccines.map((x) => (x.id === existing.id ? rec : x));
        else s.vaccines.push(rec);
      });
      if (ok) close();
    };
  });
}

/* ----------------------------- crescimento ----------------------------- */

let growthMetric = 'weightG';

const METRICS = {
  weightG: { label: 'Peso', format: (v) => `${(v / 1000).toFixed(2).replace('.', ',')} kg` },
  heightCm: { label: 'Altura', format: (v) => `${String(v).replace('.', ',')} cm` },
  headCm: { label: 'Perímetro', format: (v) => `${String(v).replace('.', ',')} cm` },
};

function renderCrescimento(body, ctx, actions) {
  const { state } = ctx;
  const list = [...state.growth].sort((a, b) => a.date.localeCompare(b.date));
  const last = list[list.length - 1] || null;
  const first = list[0] || null;
  const gain = first && last && first.weightG && last.weightG ? last.weightG - first.weightG : null;
  const points = list
    .filter((g) => Number.isFinite(g[growthMetric]) && g[growthMetric])
    .map((g) => ({ label: formatDateBR(g.date).slice(0, 5), value: g[growthMetric], title: `${formatDateBR(g.date)}: ${METRICS[growthMetric].format(g[growthMetric])}` }));

  actions.innerHTML = `<button type="button" class="btn btn-primary" id="new-growth">${icon('plus')} Medição</button>`;

  body.innerHTML = `
    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Último peso</span><span class="stat-val">${last?.weightG ? METRICS.weightG.format(last.weightG) : '—'}</span><span class="stat-note">${last ? formatDateBR(last.date) : 'sem medições'}</span></div>
      <div class="stat"><span class="stat-label">Altura</span><span class="stat-val">${last?.heightCm ? METRICS.heightCm.format(last.heightCm) : '—'}</span><span class="stat-note">${last?.headCm ? `PC ${METRICS.headCm.format(last.headCm)}` : 'perímetro não informado'}</span></div>
      <div class="stat"><span class="stat-label">Ganho de peso</span><span class="stat-val">${gain !== null ? `${gain > 0 ? '+' : ''}${(gain / 1000).toFixed(2).replace('.', ',')} kg` : '—'}</span><span class="stat-note">${first && last && first !== last ? `de ${formatDateBR(first.date)} a ${formatDateBR(last.date)}` : 'precisa de duas medições'}</span></div>
      <div class="stat"><span class="stat-label">Medições</span><span class="stat-val">${list.length}</span><span class="stat-note">anotadas</span></div>
    </div>

    <section class="card chart-card">
      <div class="chart-head">
        <div><p class="eyebrow">Ao longo do tempo</p><h3 style="margin:0">${METRICS[growthMetric].label}</h3></div>
        <div class="segmented" role="group" aria-label="Medida">
          ${Object.entries(METRICS).map(([k, m]) => `<button type="button" data-metric="${k}" class="${growthMetric === k ? 'active' : ''}">${m.label}</button>`).join('')}
        </div>
      </div>
      ${points.length ? lineChart(points, {
        ariaLabel: `Gráfico de ${METRICS[growthMetric].label}`,
        height: 210,
        yFormat: growthMetric === 'weightG' ? (v) => `${(v / 1000).toFixed(1).replace('.', ',')}kg` : (v) => `${v}`,
      }) : '<div class="chart-empty">A linha aparece a partir da primeira medição.</div>'}
      <p class="help-text">Os valores são os que a equipe mediu. O app só desenha; não avalia se está adequado.</p>
    </section>

    <section class="card">
      <div class="section-head"><div><h3>Medições</h3><p class="help-text">Peso, altura e perímetro cefálico de cada consulta.</p></div></div>
      ${list.length ? `<div class="table-wrap"><table><thead><tr><th>Data</th><th class="num">Peso</th><th class="num">Altura</th><th class="num">PC</th><th></th></tr></thead><tbody>
        ${[...list].reverse().map((g) => `<tr>
          <td>${formatDateBR(g.date)}${g.notes ? `<div class="help-text">${esc(g.notes)}</div>` : ''}</td>
          <td class="num">${g.weightG ? METRICS.weightG.format(g.weightG) : '—'}</td>
          <td class="num">${g.heightCm ? METRICS.heightCm.format(g.heightCm) : '—'}</td>
          <td class="num">${g.headCm ? METRICS.headCm.format(g.headCm) : '—'}</td>
          <td><div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" data-edit-growth="${esc(g.id)}">Editar</button>
            <button type="button" class="icon-btn danger" data-del-growth="${esc(g.id)}" aria-label="Excluir medição">${icon('trash')}</button>
          </div></td>
        </tr>`).join('')}
      </tbody></table></div>` : `<div class="empty-state">${icon('scale')}<p>Nenhuma medição ainda.</p><p class="help-text">Anote peso e altura a cada consulta para ver a curva.</p></div>`}
    </section>
  `;

  actions.querySelector('#new-growth').onclick = () => openGrowthModal(ctx, null);
  body.querySelectorAll('[data-metric]').forEach((b) => {
    b.onclick = () => { growthMetric = b.dataset.metric; renderBebeView(body.closest('.view-root'), ctx); };
  });
  body.querySelectorAll('[data-edit-growth]').forEach((b) => {
    b.onclick = () => {
      const g = state.growth.find((x) => x.id === b.dataset.editGrowth);
      if (g) openGrowthModal(ctx, g);
    };
  });
  body.querySelectorAll('[data-del-growth]').forEach((b) => {
    b.onclick = () => {
      const g = state.growth.find((x) => x.id === b.dataset.delGrowth);
      if (!g || !confirmAction('Excluir esta medição?')) return;
      const idx = state.growth.findIndex((x) => x.id === g.id);
      const ok = ctx.updateState((s) => { s.growth = s.growth.filter((x) => x.id !== g.id); });
      if (ok) toast('Medição excluída', { label: 'Desfazer', run: () => ctx.updateState((s) => s.growth.splice(idx, 0, g)) });
    };
  });
}

function openGrowthModal(ctx, existing) {
  const g = existing || { date: todayLocalISO(), weightG: null, heightCm: null, headCm: null, notes: '' };
  openModal(existing ? 'Editar medição' : 'Nova medição', `<form id="growth-form" class="stack">
    <div class="form-field"><label for="gr-date">Data da medição</label><input id="gr-date" type="date" value="${esc(g.date)}"></div>
    <div class="form-grid">
      <div class="form-field"><label for="gr-weight">Peso (g)</label><input id="gr-weight" type="number" min="0" max="30000" step="10" value="${g.weightG ?? ''}" placeholder="ex.: 3450"></div>
      <div class="form-field"><label for="gr-height">Altura (cm)</label><input id="gr-height" type="number" min="0" max="200" step="0.1" value="${g.heightCm ?? ''}" placeholder="ex.: 49.5"></div>
      <div class="form-field"><label for="gr-head">Perímetro cefálico (cm)</label><input id="gr-head" type="number" min="0" max="100" step="0.1" value="${g.headCm ?? ''}" placeholder="ex.: 34.5"></div>
      <div class="form-field"><label for="gr-notes">Nota (opcional)</label><input id="gr-notes" type="text" maxlength="120" value="${esc(g.notes)}"></div>
    </div>
    <p class="field-error" id="gr-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar</button><button type="button" class="btn btn-secondary" id="gr-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#gr-cancel').onclick = close;
    body.querySelector('#growth-form').onsubmit = (e) => {
      e.preventDefault();
      const err = body.querySelector('#gr-err');
      const date = body.querySelector('#gr-date').value;
      const weight = body.querySelector('#gr-weight').value.trim();
      const height = body.querySelector('#gr-height').value.trim().replace(',', '.');
      const head = body.querySelector('#gr-head').value.trim().replace(',', '.');
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = 'Informe a data.'; return; }
      if (!weight && !height && !head) { err.textContent = 'Informe ao menos uma medida.'; return; }
      const weightG = weight ? Math.round(Number(weight)) : null;
      if (weightG !== null && (!Number.isFinite(weightG) || weightG <= 0)) { err.textContent = 'Peso inválido.'; return; }
      const rec = {
        id: existing?.id || `gro-${Date.now().toString(36)}`,
        date,
        weightG,
        heightCm: height ? Math.round(Number(height) * 10) / 10 : null,
        headCm: head ? Math.round(Number(head) * 10) / 10 : null,
        notes: body.querySelector('#gr-notes').value.trim(),
      };
      const ok = ctx.updateState((s) => {
        if (existing) s.growth = s.growth.map((x) => (x.id === existing.id ? rec : x));
        else s.growth.push(rec);
      });
      if (ok) close();
    };
  });
}

/* --------------------------- estoque de fraldas --------------------------- */

function openStockModal(ctx) {
  const stock = ctx.state.diaperStock || { currentSize: 'RN', sizes: {} };
  let size = stock.currentSize || 'RN';
  openModal('Estoque de fraldas', `<form id="stock-form" class="stack">
    <p class="help-text">Informe quantas fraldas você tem agora de cada tamanho. Cada troca registrada (menos as “secas”) desconta uma do tamanho em uso.</p>
    <div class="form-field"><label>Tamanho em uso</label>
      <div class="chip-row" id="stock-size">${DIAPER_SIZES.map((s) => `<button type="button" class="chip ${s === size ? 'active' : ''}" data-size="${s}">${s}</button>`).join('')}</div>
    </div>
    <div class="form-grid">
      ${DIAPER_SIZES.map((s) => `<div class="form-field"><label for="st-${s}">Quantas ${s} você tem</label><input id="st-${s}" type="number" min="0" max="100000" step="1" value="${stock.sizes?.[s]?.initial ?? 0}"></div>`).join('')}
    </div>
    <p class="field-error" id="st-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar contagem</button><button type="button" class="btn btn-secondary" id="st-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelectorAll('[data-size]').forEach((b) => {
      b.onclick = () => {
        size = b.dataset.size;
        body.querySelectorAll('[data-size]').forEach((x) => x.classList.toggle('active', x === b));
      };
    });
    body.querySelector('#st-cancel').onclick = close;
    body.querySelector('#stock-form').onsubmit = (e) => {
      e.preventDefault();
      const now = `${todayLocalISO()}T${nowTimeHM()}`;
      const counts = {};
      for (const s of DIAPER_SIZES) {
        const v = Number(body.querySelector(`#st-${s}`).value || 0);
        if (!Number.isInteger(v) || v < 0) { body.querySelector('#st-err').textContent = `Quantidade inválida em ${s}.`; return; }
        counts[s] = v;
      }
      const ok = ctx.updateState((st) => {
        const prev = st.diaperStock || { currentSize: 'RN', sizes: {} };
        const sizes = {};
        for (const s of DIAPER_SIZES) {
          const keepBaseline = s === size && prev.currentSize === size && prev.sizes?.[s]?.baseline;
          sizes[s] = { initial: counts[s], baseline: keepBaseline ? prev.sizes[s].baseline : s === size ? now : prev.sizes?.[s]?.baseline || null };
        }
        st.diaperStock = { currentSize: size, sizes };
      });
      if (ok) close();
    };
  });
}

return { openLogModal, renderBebeView };
})();
__m['js/views/settings.js'] = (function () {
const { validateAndMigrateBackup, SCHEMA_VERSION, seedEnxovalItems, createEmptyState } = __m['js/state.js'];
const { escapeHtml: esc, confirmAction, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { plural } = __m['js/calculations.js'];





function renderSettingsView(root, ctx) {
  const { state, replaceState } = ctx;
  const counts = [
    ['Pré-natal', state.prenatalAppointments.length],
    ['Agenda', state.agendaEvents.length],
    ['Perguntas', state.prenatalQuestions.length],
    ['Enxoval', state.enxovalItems.length],
    ['Dias no diário da mãe', Object.keys(state.careDays).length],
    ['Medições de glicose', state.glucoseReadings.length],
    ['Registros da rotina', state.routineLogs.length],
    ['Vacinas', state.vaccines.length],
    ['Contrações', state.contractions.length],
    ['Memórias', state.memories.length],
    ['Medições de crescimento', state.growth.length],
  ];

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Backup e dados</p>
        <h2 class="page-title">Dados</h2>
        <p class="page-subtitle">Tudo fica salvo só neste navegador e neste endereço. Limpar os dados do site apaga o diário.</p>
      </div>
    </div>

    <div class="card-grid two">
      <section class="card">
        <h3>Baixar backup</h3>
        <p class="help-text">Um arquivo JSON com todo o diário. Ele pode conter dados privados sobre a gestação, a rotina e as compras: guarde em local privado.</p>
        <button type="button" class="btn btn-primary" id="btn-export">${icon('download')} Baixar backup JSON</button>
        <p class="help-text" style="margin-top:.5rem">Versão do formato: ${SCHEMA_VERSION}. Backups antigos (versão 2 e 3) continuam aceitos.</p>
      </section>

      <section class="card">
        <h3>Restaurar backup</h3>
        <p class="help-text">O arquivo é validado e resumido antes de qualquer alteração. A restauração substitui os dados deste endereço.</p>
        <input type="file" id="inp-import" accept="application/json,.json" aria-label="Escolher arquivo de backup">
        <div id="import-preview" style="margin-top:.7rem"></div>
      </section>

      <section class="card">
        <h3>O que está salvo</h3>
        <div class="table-wrap"><table><tbody>
          ${counts.map(([k, v]) => `<tr><td>${k}</td><td class="num"><strong>${v}</strong></td></tr>`).join('')}
        </tbody></table></div>
      </section>

      <section class="card">
        <h3>Manutenção</h3>
        <div class="btn-row">
          <button type="button" class="btn btn-secondary" id="btn-seed">Recarregar lista base do enxoval</button>
          <button type="button" class="btn btn-danger" id="btn-reset">Apagar tudo</button>
        </div>
        <p class="help-text" style="margin-top:.6rem">A lista base adiciona os itens do enxoval que ainda não existem, sem duplicar. “Apagar tudo” limpa este navegador e começa um diário novo.</p>
      </section>
    </div>
  `;

  root.querySelector('#btn-export').onclick = () => {
    const blob = new Blob([JSON.stringify({ ...state, schemaVersion: SCHEMA_VERSION }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'diario-do-condado-backup.json';
    a.click();
    URL.revokeObjectURL(url);
    toast('Backup baixado');
  };

  root.querySelector('#btn-seed').onclick = () => {
    const seed = seedEnxovalItems();
    const ok = ctx.updateState((s) => {
      const existing = new Set(s.enxovalItems.map((i) => `${i.name}|${i.size}`));
      const additions = seed.filter((i) => !existing.has(`${i.name}|${i.size}`));
      s.enxovalItems.push(...additions);
      s.enxovalCategories = [...new Set([...s.enxovalCategories, ...seed.map((i) => i.category)])];
    });
    if (ok) toast('Lista base adicionada');
  };

  root.querySelector('#btn-reset').onclick = () => {
    if (!confirmAction('Apagar todos os dados deste navegador e começar do zero? Baixe um backup antes.')) return;
    if (!confirmAction('Confirma? Esta ação não pode ser desfeita sem o backup.')) return;
    if (replaceState(createEmptyState())) toast('Diário reiniciado');
  };

  root.querySelector('#inp-import').onchange = async (e) => {
    const preview = root.querySelector('#import-preview');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const res = validateAndMigrateBackup(parsed);
      if (!res.ok) {
        preview.innerHTML = `<div class="alert-banner error">${esc(res.error)}</div>`;
        return;
      }
      const st = res.state;
      preview.innerHTML = `
        <div class="card card-flat">
          <strong>Backup válido</strong>
          <ul class="help-text" style="margin:.4rem 0 .6rem 1rem;padding:0">
            <li>Bebê: ${esc(st.babyName || 'Bebê')}</li>
            <li>Pré-natal: ${st.prenatalAppointments.length} · agenda: ${st.agendaEvents.length}</li>
            <li>Enxoval: ${st.enxovalItems.length} itens</li>
            <li>Diário da mãe: ${plural(Object.keys(st.careDays).length, 'dia', 'dias')} · glicose: ${st.glucoseReadings.length}</li>
            <li>Rotina: ${st.routineLogs.length} · vacinas: ${st.vaccines.length}</li>
          </ul>
          <button type="button" class="btn btn-danger" id="btn-confirm-import">Substituir os dados atuais</button>
        </div>`;
      preview.querySelector('#btn-confirm-import').onclick = () => {
        if (!confirmAction('Substituir todos os dados atuais por este backup?')) return;
        if (replaceState(st)) toast('Backup restaurado');
      };
    } catch {
      preview.innerHTML = '<div class="alert-banner error">Arquivo JSON inválido. Seus dados atuais foram preservados.</div>';
    }
  };
}

return { renderSettingsView };
})();
__m['js/pdf.js'] = (function () {
/* Gerador de PDF sem dependências: texto, títulos e listas em A4. */

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN = 48;
const CONTENT_W = PAGE_W - MARGIN * 2;

const WINANSI = {
  'á': 0xe1, 'à': 0xe0, 'â': 0xe2, 'ã': 0xe3, 'ä': 0xe4,
  'Á': 0xc1, 'À': 0xc0, 'Â': 0xc2, 'Ã': 0xc3, 'Ä': 0xc4,
  'é': 0xe9, 'è': 0xe8, 'ê': 0xea, 'ë': 0xeb,
  'É': 0xc9, 'È': 0xc8, 'Ê': 0xca, 'Ë': 0xcb,
  'í': 0xed, 'ì': 0xec, 'î': 0xee, 'ï': 0xef,
  'Í': 0xcd, 'Ì': 0xcc, 'Î': 0xce, 'Ï': 0xcf,
  'ó': 0xf3, 'ò': 0xf2, 'ô': 0xf4, 'õ': 0xf5, 'ö': 0xf6,
  'Ó': 0xd3, 'Ò': 0xd2, 'Ô': 0xd4, 'Õ': 0xd5, 'Ö': 0xd6,
  'ú': 0xfa, 'ù': 0xf9, 'û': 0xfb, 'ü': 0xfc,
  'Ú': 0xda, 'Ù': 0xd9, 'Û': 0xdb, 'Ü': 0xdc,
  'ç': 0xe7, 'Ç': 0xc7, 'ñ': 0xf1, 'Ñ': 0xd1,
  'º': 0xba, 'ª': 0xaa, '°': 0xb0, '—': 0x97, '–': 0x96,
  '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '…': 0x85,
  '•': 0x95, '€': 0x80, '·': 0xb7, 'ª': 0xaa,
};

function encode(text) {
  const bytes = [];
  for (const ch of String(text ?? '')) {
    if (WINANSI[ch] !== undefined) bytes.push(WINANSI[ch]);
    else if (ch.charCodeAt(0) < 256) bytes.push(ch.charCodeAt(0));
    else bytes.push(0x3f);
  }
  return bytes;
}

function escapeBytes(bytes) {
  let out = '';
  for (const b of bytes) {
    if (b === 0x28 || b === 0x29 || b === 0x5c) out += '\\' + String.fromCharCode(b);
    else if (b === 0x0a) out += '\\n';
    else if (b === 0x0d) out += '';
    else out += String.fromCharCode(b);
  }
  return out;
}

// Larguras aproximadas (em milésimos de em) para quebra de linha razoável.
const NARROW = 'ijlI.,;:!|\'’‘()[]{}';
const WIDE = 'mwMWÁÂÃÀÉÊÍÓÔÕÚÇmw@%&';
function charWidth(ch) {
  if (ch === ' ') return 0.28;
  if (NARROW.includes(ch)) return 0.28;
  if (WIDE.includes(ch)) return 0.85;
  if (ch >= 'A' && ch <= 'Z') return 0.68;
  if (ch >= '0' && ch <= '9') return 0.56;
  return 0.52;
}
function textWidth(text, size) {
  let w = 0;
  for (const ch of String(text)) w += charWidth(ch) * size;
  return w;
}

function wrap(text, size, maxWidth) {
  const words = String(text ?? '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (textWidth(candidate, size) <= maxWidth || !line) line = candidate;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

function buildPdf(blocks, meta = {}) {
  const pages = [];
  let ops = [];
  let y = PAGE_H - MARGIN;

  const newPage = () => {
    if (ops.length) pages.push(ops);
    ops = [];
    y = PAGE_H - MARGIN;
  };
  const ensure = (needed) => {
    if (y - needed < MARGIN + 18) newPage();
  };
  const draw = (text, font, size, indent = 0, color = '0 0 0') => {
    const lines = wrap(text, size, CONTENT_W - indent);
    const lead = size * 1.42;
    for (const line of lines) {
      ensure(lead);
      ops.push(`${color} rg BT /${font} ${size} Tf 1 0 0 1 ${(MARGIN + indent).toFixed(2)} ${y.toFixed(2)} Tm (${escapeBytes(encode(line))}) Tj ET`);
      y -= lead;
    }
  };

  if (meta.title) {
    draw(meta.title, 'F2', 18);
    y -= 2;
  }
  if (meta.subtitle) {
    draw(meta.subtitle, 'F1', 10, 0, '0.35 0.35 0.32');
    y -= 4;
  }
  ops.push(`0.8 0.78 0.72 RG 0.8 w ${MARGIN} ${y.toFixed(2)} m ${(PAGE_W - MARGIN).toFixed(2)} ${y.toFixed(2)} l S`);
  y -= 14;

  for (const block of blocks) {
    switch (block.type) {
      case 'h1':
        ensure(104);
        y -= 6;
        draw(block.text, 'F2', 15);
        y -= 2;
        break;
      case 'h2':
        ensure(78);
        y -= 6;
        draw(block.text, 'F2', 11.5, 0, '0.18 0.29 0.2');
        y -= 1;
        break;
      case 'p':
        draw(block.text, 'F1', 10.5);
        y -= 3;
        break;
      case 'muted':
        draw(block.text, 'F1', 9, 0, '0.42 0.42 0.38');
        y -= 2;
        break;
      case 'li':
        ensure(16);
        ops.push(`0 0 0 rg BT /F1 10.5 Tf 1 0 0 1 ${(MARGIN + 2).toFixed(2)} ${y.toFixed(2)} Tm (\\225) Tj ET`);
        draw(block.text, 'F1', 10.5, 14);
        y -= 1;
        break;
      case 'kv': {
        const LABEL_W = 116;
        const label = String(block.label ?? '');
        const wide = textWidth(label, 10.5) > LABEL_W - 6;
        const kvLines = wrap(block.value, 10.5, CONTENT_W - LABEL_W);
        ensure(kvLines.length * 15 + (wide ? 15 : 0) + 4);
        ops.push(`0 0 0 rg BT /F2 10.5 Tf 1 0 0 1 ${MARGIN.toFixed(2)} ${y.toFixed(2)} Tm (${escapeBytes(encode(label))}) Tj ET`);
        if (wide) y -= 14.9;
        const valueLines = kvLines;
        valueLines.forEach((line, i) => {
          if (i > 0) ensure(15);
          ops.push(`0 0 0 rg BT /F1 10.5 Tf 1 0 0 1 ${(MARGIN + LABEL_W).toFixed(2)} ${y.toFixed(2)} Tm (${escapeBytes(encode(line))}) Tj ET`);
          if (i < valueLines.length - 1) y -= 14.9;
        });
        y -= 16;
        break;
      }
      case 'rule':
        ensure(10);
        ops.push(`0.85 0.82 0.76 RG 0.7 w ${MARGIN} ${y.toFixed(2)} m ${(PAGE_W - MARGIN).toFixed(2)} ${y.toFixed(2)} l S`);
        y -= 10;
        break;
      case 'space':
      default:
        y -= block.size || 8;
    }
  }
  if (ops.length) pages.push(ops);
  if (!pages.length) pages.push(['BT /F1 11 Tf 1 0 0 1 48 790 Tm (Sem dados para este relatorio.) Tj ET']);

  // numeração
  pages.forEach((pageOps, i) => {
    pageOps.push(`0.45 0.45 0.4 rg BT /F1 8 Tf 1 0 0 1 ${MARGIN} 30 Tm (Diário do Condado - página ${i + 1} de ${pages.length}) Tj ET`);
  });

  const objects = [];
  const pageIds = [];
  let nextId = 5;
  const contentIds = [];
  pages.forEach(() => {
    contentIds.push(nextId++);
    pageIds.push(nextId++);
  });

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
  pages.forEach((pageOps, i) => {
    const stream = pageOps.join('\n');
    objects[contentIds[i]] = `<< /Length ${encode(stream).length} >>\nstream\n${stream}\nendstream`;
    objects[pageIds[i]] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W.toFixed(2)} ${PAGE_H.toFixed(2)}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentIds[i]} 0 R >>`;
  });

  let out = '%PDF-1.4\n';
  const offsets = [];
  for (let id = 1; id < nextId; id++) {
    offsets[id] = out.length;
    out += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }
  const xrefStart = out.length;
  out += `xref\n0 ${nextId}\n0000000000 65535 f \n`;
  for (let id = 1; id < nextId; id++) out += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  out += `trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}

function downloadPdf(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

return { buildPdf, downloadPdf };
})();
__m['js/views/consulta.js'] = (function () {
const { todayLocalISO, addDaysISO, formatDateBR, formatDuration, litersLabel, calculateGestationalAge, glucoseSeries, glucoseStats, careDay, waterTotalMl, symptomCounts, routineRangeSeries, routineDaySummary, vaccineSummary, diffCalendarDays, plural } = __m['js/calculations.js'];
const { escapeHtml: esc, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { buildPdf, downloadPdf } = __m['js/pdf.js'];





let period = 'ultima';
let customSince = '';

function lastConsultationDate(state, todayISO) {
  const done = state.prenatalAppointments
    .filter((a) => a.date && a.date <= todayISO && (a.status === 'Realizado' || a.status === 'Revisado com a equipe'))
    .map((a) => a.date)
    .sort();
  return done.length ? done[done.length - 1] : '';
}

function resolveSince(state, todayISO) {
  if (period === '7') return addDaysISO(todayISO, -6);
  if (period === '30') return addDaysISO(todayISO, -29);
  if (period === 'custom' && customSince) return customSince;
  return state.consultationSince || lastConsultationDate(state, todayISO) || addDaysISO(todayISO, -30);
}

function inRange(day, since, until) {
  return day >= since && day <= until;
}

function collectReport(state, since, until) {
  const questions = state.prenatalQuestions.filter((q) => !q.done);
  const readings = glucoseSeries(state.glucoseReadings, 0).filter((r) => inRange(r.date, since, until));
  const glucose = glucoseStats(readings);

  const days = [];
  for (let day = since; day <= until; day = addDaysISO(day, 1)) days.push(day);
  const care = days.map((day) => {
    const c = careDay(state, day);
    return { day, water: waterTotalMl(c), sleep: c.sleepMinutes, symptoms: c.symptoms || [] };
  });
  const careWithData = care.filter((d) => d.water || d.sleep !== null || d.symptoms.length);
  const waterDays = careWithData.filter((d) => d.water > 0);
  const sleepDays = careWithData.filter((d) => d.sleep !== null);
  const waterAvg = waterDays.length ? Math.round(waterDays.reduce((a, d) => a + d.water, 0) / waterDays.length) : null;
  const sleepAvg = sleepDays.length ? Math.round(sleepDays.reduce((a, d) => a + d.sleep, 0) / sleepDays.length) : null;
  const symptoms = [];
  for (const d of care) for (const s of d.symptoms) symptoms.push({ ...s, day: d.day });
  symptoms.sort((a, b) => `${a.day}${a.time}`.localeCompare(`${b.day}${b.time}`));

  const routineDays = [];
  for (const day of days) {
    const s = routineDaySummary(state.routineLogs, day);
    if (s.logs.length) routineDays.push({ day, ...s });
  }

  const appts = [
    ...state.prenatalAppointments.filter((a) => a.date && inRange(a.date, since, until)),
    ...state.agendaEvents.filter((e) => e.date && inRange(e.date, since, until)),
  ].sort((a, b) => `${a.date}${a.time || ''}`.localeCompare(`${b.date}${b.time || ''}`));

  const vaccines = vaccineSummary(state.vaccines, until);
  const growth = state.growth.filter((g) => inRange(g.date, since, until));
  const ga = calculateGestationalAge(state.gestationRef, until);

  return {
    since, until, questions, readings, glucose, care: careWithData, waterAvg, sleepAvg, waterDays: waterDays.length,
    sleepDays: sleepDays.length, symptoms, routineDays, appts, vaccines, growth, ga,
  };
}

function reportBlocks(state, data) {
  const blocks = [];
  const baby = state.babyName || 'Bebê';
  const days = diffCalendarDays(data.since, data.until) + 1;

  blocks.push({ type: 'p', text: `${baby} · ${formatDateBR(data.since)} a ${formatDateBR(data.until)} (${days} dia${days > 1 ? 's' : ''})${data.ga ? ` · ${data.ga.weeks} semanas e ${data.ga.days} dias` : ''}` });
  blocks.push({ type: 'space', size: 4 });

  blocks.push({ type: 'h1', text: 'Perguntas para a equipe' });
  if (data.questions.length) {
    data.questions.forEach((q) => blocks.push({ type: 'li', text: q.text }));
  } else {
    blocks.push({ type: 'muted', text: 'Nenhuma pergunta em aberto. As perguntas ficam em Agenda → Pré-natal.' });
  }

  if (data.glucose.count) {
    blocks.push({ type: 'h1', text: 'Glicose' });
    blocks.push({ type: 'p', text: `${plural(data.glucose.count, 'medição', 'medições')} · média ${data.glucose.avg} mg/dL · mínima ${data.glucose.min} · máxima ${data.glucose.max}.` });
    blocks.push({ type: 'muted', text: 'Valores registrados por vocês. O app não interpreta resultados.' });
    data.readings.slice(-40).forEach((r) => {
      blocks.push({ type: 'kv', label: `${formatDateBR(r.date)}${r.time ? ` ${r.time}` : ''}`, value: `${r.value} mg/dL · ${r.context || 'sem contexto'}${r.notes ? ` · ${r.notes}` : ''}` });
    });
  }

  if (data.symptoms.length) {
    blocks.push({ type: 'h1', text: 'Ocorrências registradas' });
    const counts = {};
    data.symptoms.forEach((s) => { counts[s.label] = (counts[s.label] || 0) + 1; });
    blocks.push({ type: 'p', text: Object.entries(counts).map(([k, v]) => `${k} (${v})`).join(' · ') });
    data.symptoms.slice(-40).forEach((s) => {
      blocks.push({ type: 'kv', label: `${formatDateBR(s.day)}${s.time ? ` ${s.time}` : ''}`, value: `${s.label}${s.notes ? ` · ${s.notes}` : ''}` });
    });
  }

  if (data.waterDays || data.sleepDays) {
    blocks.push({ type: 'h1', text: 'Água e sono' });
    if (data.waterAvg !== null) blocks.push({ type: 'kv', label: 'Água (média/dia)', value: `${litersLabel(data.waterAvg)} por dia, em ${plural(data.waterDays, 'dia', 'dias')}` });
    if (data.sleepAvg !== null) blocks.push({ type: 'kv', label: 'Sono (média/dia)', value: `${formatDuration(data.sleepAvg)} por dia, em ${plural(data.sleepDays, 'dia', 'dias')}` });
    data.care.slice(-31).forEach((d) => {
      blocks.push({ type: 'kv', label: formatDateBR(d.day), value: `${d.water ? litersLabel(d.water) : 'sem água'} · ${d.sleep !== null ? formatDuration(d.sleep) : 'sem sono'}${d.symptoms.length ? ` · ${d.symptoms.map((s) => s.label).join(', ')}` : ''}` });
    });
  }

  if (data.routineDays.length) {
    blocks.push({ type: 'h1', text: 'Rotina do bebê' });
    data.routineDays.forEach((d) => {
      blocks.push({
        type: 'kv',
        label: formatDateBR(d.day),
        value: `${plural(d.mamadas.count, 'mamada', 'mamadas')}${d.mamadas.totalMl ? ` (${d.mamadas.totalMl} mL na mamadeira)` : ''} · ${plural(d.trocas.count, 'troca', 'trocas')} · ${d.sono.count ? formatDuration(d.sono.total) : 'sem sono'}${d.banhos.count ? ' · banho' : ''}`,
      });
    });
  }

  if (data.growth.length) {
    blocks.push({ type: 'h1', text: 'Crescimento' });
    data.growth.forEach((g) => {
      const parts = [];
      if (g.weightG) parts.push(`${(g.weightG / 1000).toFixed(2).replace('.', ',')} kg`);
      if (g.heightCm) parts.push(`${g.heightCm} cm`);
      if (g.headCm) parts.push(`PC ${g.headCm} cm`);
      blocks.push({ type: 'kv', label: formatDateBR(g.date), value: parts.join(' · ') || 'sem medidas' });
    });
  }

  if (data.vaccines.applied.length || data.vaccines.planned.length) {
    blocks.push({ type: 'h1', text: 'Vacinas' });
    data.vaccines.applied.slice(-10).forEach((v) => blocks.push({ type: 'kv', label: v.name, value: `aplicada em ${formatDateBR(v.date)}${v.dose ? ` · ${v.dose}` : ''}` }));
    data.vaccines.planned.slice(0, 5).forEach((v) => blocks.push({ type: 'kv', label: v.name, value: `prevista para ${formatDateBR(v.date)}` }));
  }

  if (data.appts.length) {
    blocks.push({ type: 'h1', text: 'Consultas, exames e compromissos no período' });
    data.appts.forEach((a) => {
      blocks.push({ type: 'kv', label: `${formatDateBR(a.date)}${a.time ? ` ${a.time}` : ''}`, value: `${a.title}${a.status ? ` · ${a.status}` : ''}${a.location ? ` · ${a.location}` : ''}` });
    });
  }

  blocks.push({ type: 'space', size: 10 });
  blocks.push({ type: 'muted', text: 'Relatório gerado pelo Diário do Condado a partir dos registros da família. Não é laudo nem avaliação clínica.' });
  return blocks;
}

function renderConsultaView(root, ctx) {
  const { state } = ctx;
  const today = todayLocalISO();
  const since = resolveSince(state, today);
  const data = collectReport(state, since, today);
  const last = lastConsultationDate(state, today);
  const days = diffCalendarDays(since, today) + 1;

  const chips = [
    ['ultima', last ? `Desde a última consulta (${formatDateBR(last)})` : 'Últimos 30 dias'],
    ['7', 'Últimos 7 dias'],
    ['30', 'Últimos 30 dias'],
    ['custom', 'Escolher data'],
  ];

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Para levar à consulta</p>
        <h2 class="page-title">Preparar consulta</h2>
        <p class="page-subtitle">As perguntas de vocês no topo, e o que foi registrado no período logo abaixo. Baixe em PDF e leve.</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="back-hoje">${icon('arrowLeft')} Hoje</button>
        <button type="button" class="btn btn-primary" id="btn-pdf">${icon('download')} Baixar PDF</button>
      </div>
    </div>

    <div class="card card-tight">
      <div class="chip-row">
        ${chips.map(([k, label]) => `<button type="button" class="chip ${period === k ? 'active' : ''}" data-period="${k}">${esc(label)}</button>`).join('')}
      </div>
      ${period === 'custom' ? `<div class="inline-input" style="margin-top:.5rem"><input type="date" id="since-date" max="${today}" value="${esc(customSince || since)}" aria-label="Início do período"><button type="button" class="btn btn-secondary btn-sm" id="apply-since">Aplicar</button></div>` : ''}
      <p class="help-text" style="margin-top:.5rem">${plural(days, 'dia', 'dias')}: ${formatDateBR(since)} a ${formatDateBR(today)}${data.ga ? ` · ${data.ga.weeks} sem ${data.ga.days} d` : ''}</p>
    </div>

    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Perguntas</span><span class="stat-val">${data.questions.length}</span><span class="stat-note">para levar</span></div>
      <div class="stat"><span class="stat-label">Glicose</span><span class="stat-val">${data.glucose.count || '—'}</span><span class="stat-note">${data.glucose.count ? `média ${data.glucose.avg} mg/dL` : 'sem medições'}</span></div>
      <div class="stat"><span class="stat-label">Ocorrências</span><span class="stat-val">${data.symptoms.length}</span><span class="stat-note">${data.symptoms.length ? [...new Set(data.symptoms.map((s) => s.label))].join(', ') : 'nenhuma'}</span></div>
      <div class="stat"><span class="stat-label">Rotina</span><span class="stat-val">${data.routineDays.length ? `${data.routineDays.length}d` : '—'}</span><span class="stat-note">${data.routineDays.length ? 'dias com registros' : 'sem registros'}</span></div>
    </div>

    <section class="card paper">
        <div class="paper-head">
          <h3 style="margin:0">Perguntas para a equipe</h3>
          <span class="badge">${data.questions.length}</span>
        </div>
        ${data.questions.length
          ? `<ol class="question-list">${data.questions.map((q) => `<li>${esc(q.text)}</li>`).join('')}</ol>`
          : `<p class="help-text">Nenhuma pergunta em aberto. Escreva em Agenda → Pré-natal e ela aparece aqui e no PDF.</p>`}
        <p class="help-text">Depois das perguntas, o PDF traz glicose, ocorrências, água, sono${data.routineDays.length ? ', rotina' : ''}${data.growth.length ? ', crescimento' : ''}${data.vaccines.applied.length ? ', vacinas' : ''} e os compromissos do período.</p>
    </section>

    <div class="card-grid two">
        <section class="card">
          <h3>O que entra no PDF</h3>
          <ul class="report-list">
            <li><strong>Perguntas</strong> ${data.questions.length ? `· ${data.questions.length}` : '· nenhuma'}</li>
            <li><strong>Glicose</strong> ${data.glucose.count ? `· ${plural(data.glucose.count, 'medição', 'medições')}, média ${data.glucose.avg} mg/dL` : '· sem medições'}</li>
            <li><strong>Ocorrências</strong> ${data.symptoms.length ? `· ${data.symptoms.length}` : '· nenhuma'}</li>
            <li><strong>Água e sono</strong> ${data.waterAvg !== null ? `· água ${litersLabel(data.waterAvg)}/dia` : ''}${data.sleepAvg !== null ? ` · sono ${formatDuration(data.sleepAvg)}/dia` : ''}${data.waterAvg === null && data.sleepAvg === null ? '· sem registros' : ''}</li>
            <li><strong>Rotina do bebê</strong> ${data.routineDays.length ? `· ${plural(data.routineDays.length, 'dia', 'dias')}` : '· sem registros'}</li>
            ${data.growth.length ? `<li><strong>Crescimento</strong> · ${plural(data.growth.length, 'medição', 'medições')}</li>` : ''}
            <li><strong>Vacinas</strong> · ${plural(data.vaccines.applied.length, 'aplicada', 'aplicadas')}, ${plural(data.vaccines.planned.length, 'prevista', 'previstas')}</li>
            <li><strong>Compromissos</strong> · ${data.appts.length}</li>
          </ul>
          <p class="help-text">O PDF é gerado no próprio navegador, sem internet. Ele sai com data, hora e os valores como vocês registraram, sem interpretação.</p>
        </section>

        <section class="card">
          <h3>Desde quando contar</h3>
          <p class="help-text">${last ? `A última consulta marcada como realizada foi em ${formatDateBR(last)}.` : 'Nenhuma consulta marcada como realizada ainda; o padrão são os últimos 30 dias.'} Você pode fixar uma data inicial; ela fica salva para as próximas vezes.</p>
          <div class="btn-row">
            <button type="button" class="btn btn-secondary btn-sm" id="pin-since">${icon('clock')} Fixar ${formatDateBR(since)}</button>
            ${state.consultationSince ? '<button type="button" class="btn btn-ghost btn-sm" id="unpin-since">Voltar ao automático</button>' : ''}
          </div>
        </section>
    </div>
  `;

  root.querySelector('#back-hoje').onclick = () => ctx.navigate('today');
  root.querySelectorAll('[data-period]').forEach((b) => {
    b.onclick = () => { period = b.dataset.period; renderConsultaView(root, ctx); };
  });
  root.querySelector('#apply-since')?.addEventListener('click', () => {
    const v = root.querySelector('#since-date').value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    customSince = v;
    renderConsultaView(root, ctx);
  });
  root.querySelector('#pin-since').onclick = () => {
    if (ctx.updateState((s) => { s.consultationSince = since; })) toast(`Período fixado em ${formatDateBR(since)}`);
  };
  root.querySelector('#unpin-since')?.addEventListener('click', () => {
    if (ctx.updateState((s) => { s.consultationSince = ''; })) toast('Período automático');
  });

  root.querySelector('#btn-pdf').onclick = () => {
    try {
      const blocks = reportBlocks(state, data);
      const blob = buildPdf(blocks, {
        title: 'Diário do Condado · preparar consulta',
        subtitle: `Gerado em ${new Date().toLocaleString('pt-BR')}`,
      });
      downloadPdf(blob, `consulta-${today}.pdf`);
      toast('PDF gerado');
    } catch (err) {
      toast('Não foi possível gerar o PDF: ' + err.message);
    }
  };
}

return { collectReport, renderConsultaView };
})();
__m['js/views/memorias.js'] = (function () {
const { todayLocalISO, formatDateBR, formatRelativeDay } = __m['js/calculations.js'];
const { escapeHtml: esc, openModal, confirmAction, toast } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { generateId } = __m['js/state.js'];





const MAX_PHOTO = 1000;

function monthLabel(iso) {
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, (c) => c.toLocaleUpperCase('pt-BR'));
}

async function compressImage(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('não foi possível ler o arquivo'));
    reader.readAsDataURL(file);
  });
  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('formato de imagem não suportado'));
    image.src = dataUrl;
  });
  const scale = Math.min(1, MAX_PHOTO / Math.max(img.width, img.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.72);
}

function storageUsage(state) {
  try {
    const bytes = new Blob([JSON.stringify(state)]).size;
    return { bytes, pct: Math.min(100, Math.round((bytes / (4.5 * 1024 * 1024)) * 100)) };
  } catch {
    return { bytes: 0, pct: 0 };
  }
}

function renderMemoriasView(root, ctx) {
  const { state } = ctx;
  const today = todayLocalISO();
  const memories = [...state.memories].sort((a, b) => b.date.localeCompare(a.date));
  const withPhoto = memories.filter((m) => m.photo).length;
  const usage = storageUsage(state);

  root.innerHTML = `
    <div class="page-header">
      <div>
        <p class="eyebrow">Linha do tempo</p>
        <h2 class="page-title">Memórias do Condado</h2>
        <p class="page-subtitle">Os momentos que vocês vão querer lembrar: uma frase, uma foto, uma data.</p>
      </div>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="new-memory">${icon('plus')} Momento</button>
      </div>
    </div>

    <div class="stat-strip">
      <div class="stat"><span class="stat-label">Momentos</span><span class="stat-val">${memories.length}</span><span class="stat-note">${withPhoto} com foto</span></div>
      <div class="stat"><span class="stat-label">Primeiro</span><span class="stat-val">${memories.length ? formatDateBR(memories[memories.length - 1].date) : '—'}</span><span class="stat-note">primeiro momento guardado</span></div>
      <div class="stat"><span class="stat-label">Espaço usado</span><span class="stat-val">${Math.round(usage.bytes / 1024)} KB</span><span class="stat-note">${usage.pct}% do disponível no navegador</span></div>
    </div>

    ${usage.pct > 70 ? `<div class="alert-banner">O espaço do navegador está ficando cheio (${usage.pct}%). Baixe um backup e remova fotos antigas se precisar.</div>` : ''}

    ${memories.length ? memories.map((m, i) => {
      const prev = i > 0 ? memories[i - 1] : null;
      const header = !prev || monthLabel(prev.date) !== monthLabel(m.date)
        ? `<div class="divider-label">${esc(monthLabel(m.date))}</div>` : '';
      return `${header}<article class="memory ${m.photo ? 'has-photo' : ''}">
        ${m.photo ? `<button type="button" class="memory-photo" data-photo="${esc(m.id)}" aria-label="Ver foto de ${esc(m.title)}"><img src="${esc(m.photo)}" alt="${esc(m.photoAlt || m.title)}" loading="lazy"></button>` : ''}
        <div class="memory-body">
          <div class="hstack" style="gap:.4rem"><span class="badge">${formatDateBR(m.date)}</span><span class="help-text">${esc(formatRelativeDay(m.date, today))}</span></div>
          <h3 class="memory-title">${esc(m.title)}</h3>
          ${m.text ? `<p class="memory-text">${esc(m.text)}</p>` : ''}
          <div class="btn-row">
            <button type="button" class="btn btn-ghost btn-sm" data-edit-memory="${esc(m.id)}">Editar</button>
            <button type="button" class="btn btn-ghost btn-sm" data-del-memory="${esc(m.id)}">Excluir</button>
          </div>
        </div>
      </article>`;
    }).join('')
      : `<div class="card"><div class="empty-state">
          <img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCI+CiAgCiAgPHJlY3QgeD0iMTEiIHk9IjEwIiB3aWR0aD0iMiIgaGVpZ2h0PSI1IiBmaWxsPSIjMzQ0NzMyIiAvPgogIDxyZWN0IHg9IjYiIHk9IjciIHdpZHRoPSI1IiBoZWlnaHQ9IjMiIGZpbGw9IiM2RUE4NUMiIC8+CiAgPHJlY3QgeD0iNyIgeT0iNiIgd2lkdGg9IjMiIGhlaWdodD0iMSIgZmlsbD0iIzlCRDE4MyIgLz4KICA8cmVjdCB4PSIxMyIgeT0iNiIgd2lkdGg9IjUiIGhlaWdodD0iMyIgZmlsbD0iIzZFQTg1QyIgLz4KICA8cmVjdCB4PSIxNCIgeT0iNSIgd2lkdGg9IjMiIGhlaWdodD0iMSIgZmlsbD0iIzlCRDE4MyIgLz4KICA8cmVjdCB4PSI3IiB5PSIxNCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjIiIGZpbGw9IiM5MTQ5MzkiIC8+CiAgPHJlY3QgeD0iOCIgeT0iMTYiIHdpZHRoPSI4IiBoZWlnaHQ9IjQiIGZpbGw9IiNCNDYyNEUiIC8+CiAgPHJlY3QgeD0iOCIgeT0iMjAiIHdpZHRoPSI4IiBoZWlnaHQ9IjEiIGZpbGw9IiMyOTJCMjQiIC8+Cjwvc3ZnPg==" class="sprite sprite-md" alt="">
          <p><strong>Nenhum momento ainda.</strong></p>
          <p class="help-text">O primeiro ultrassom, o primeiro chute, o dia em que escolheram o nome. Uma frase e uma foto já bastam.</p>
          <button type="button" class="btn btn-primary" id="new-memory-empty">${icon('plus')} Guardar o primeiro momento</button>
        </div></div>`}
  `;

  const openNew = () => openMemoryModal(ctx, null);
  root.querySelector('#new-memory').onclick = openNew;
  root.querySelector('#new-memory-empty')?.addEventListener('click', openNew);
  root.querySelectorAll('[data-edit-memory]').forEach((b) => {
    b.onclick = () => {
      const m = state.memories.find((x) => x.id === b.dataset.editMemory);
      if (m) openMemoryModal(ctx, m);
    };
  });
  root.querySelectorAll('[data-del-memory]').forEach((b) => {
    b.onclick = () => {
      const m = state.memories.find((x) => x.id === b.dataset.delMemory);
      if (!m || !confirmAction(`Excluir "${m.title}"? A foto também sai do diário.`)) return;
      const idx = state.memories.findIndex((x) => x.id === m.id);
      const ok = ctx.updateState((s) => { s.memories = s.memories.filter((x) => x.id !== m.id); });
      if (ok) toast('Momento excluído', { label: 'Desfazer', run: () => ctx.updateState((s) => s.memories.splice(idx, 0, m)) });
    };
  });
  root.querySelectorAll('[data-photo]').forEach((b) => {
    b.onclick = () => {
      const m = state.memories.find((x) => x.id === b.dataset.photo);
      if (!m?.photo) return;
      openModal(m.title, `<figure class="memory-figure"><img src="${esc(m.photo)}" alt="${esc(m.photoAlt || m.title)}"><figcaption class="help-text">${formatDateBR(m.date)}${m.text ? ` · ${esc(m.text)}` : ''}</figcaption></figure>`);
    };
  });
}

function openMemoryModal(ctx, existing) {
  const m = existing || { date: todayLocalISO(), title: '', text: '', photo: '', photoAlt: '' };
  let photo = m.photo || '';
  let pending = false;

  openModal(existing ? 'Editar momento' : 'Novo momento', `<form id="mem-form" class="stack">
    <div class="form-grid">
      <div class="form-field"><label for="m-date">Data</label><input id="m-date" type="date" value="${esc(m.date)}" max="${todayLocalISO()}"></div>
      <div class="form-field"><label for="m-title">Título</label><input id="m-title" type="text" maxlength="80" value="${esc(m.title)}" placeholder="ex.: Primeiro ultrassom"></div>
    </div>
    <div class="form-field"><label for="m-text">Uma frase sobre o momento</label><textarea id="m-text" maxlength="600" placeholder="O que vocês sentiram, o que aconteceu">${esc(m.text)}</textarea></div>
    <div class="form-field">
      <label for="m-photo">Foto (opcional)</label>
      <input id="m-photo" type="file" accept="image/*">
      <p class="help-text">A foto é reduzida e guardada junto com o diário, então entra no backup.</p>
      <div id="m-preview" class="memory-preview">${photo ? `<img src="${esc(photo)}" alt="Prévia da foto">` : ''}</div>
      ${photo ? '<button type="button" class="btn btn-ghost btn-sm" id="m-remove-photo">Remover foto</button>' : ''}
    </div>
    <p class="field-error" id="m-err" role="alert"></p>
    <div class="btn-row"><button type="submit" class="btn btn-primary">Salvar momento</button><button type="button" class="btn btn-secondary" id="m-cancel">Cancelar</button></div>
  </form>`, (body, close) => {
    body.querySelector('#m-cancel').onclick = close;
    body.querySelector('#m-remove-photo')?.addEventListener('click', () => {
      photo = '';
      body.querySelector('#m-preview').innerHTML = '';
      body.querySelector('#m-photo').value = '';
      body.querySelector('#m-remove-photo')?.remove();
    });
    body.querySelector('#m-photo').onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const err = body.querySelector('#m-err');
      if (!file.type.startsWith('image/')) { err.textContent = 'Escolha um arquivo de imagem.'; return; }
      if (file.size > 12 * 1024 * 1024) { err.textContent = 'Imagem muito grande (limite 12 MB).'; return; }
      pending = true;
      err.textContent = '';
      body.querySelector('#m-preview').innerHTML = '<p class="help-text">Preparando a foto…</p>';
      try {
        photo = await compressImage(file);
        body.querySelector('#m-preview').innerHTML = `<img src="${photo}" alt="Prévia da foto">`;
      } catch (ex) {
        err.textContent = 'Não foi possível usar esta imagem: ' + ex.message;
      } finally {
        pending = false;
      }
    };
    body.querySelector('#mem-form').onsubmit = (e) => {
      e.preventDefault();
      const err = body.querySelector('#m-err');
      if (pending) { err.textContent = 'Aguarde o preparo da foto terminar.'; return; }
      const title = body.querySelector('#m-title').value.trim();
      const date = body.querySelector('#m-date').value;
      if (!title) { err.textContent = 'Dê um título ao momento.'; return; }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = 'Informe uma data válida.'; return; }
      const rec = {
        id: existing?.id || generateId('mem'),
        date,
        title,
        text: body.querySelector('#m-text').value.trim(),
        photo,
        photoAlt: title,
      };
      const ok = ctx.updateState((s) => {
        if (existing) s.memories = s.memories.map((x) => (x.id === existing.id ? rec : x));
        else s.memories.push(rec);
      });
      if (ok) close();
      else err.textContent = 'Não foi possível salvar: o espaço do navegador pode estar cheio. Baixe um backup e remova fotos antigas.';
    };
  });
}

return { renderMemoriasView };
})();
__m['js/app.js'] = (function () {
const { loadState, saveState } = __m['js/state.js'];
const { closeModal, showGlobalAlert } = __m['js/components.js'];
const { icon } = __m['js/icons.js'];
const { renderTodayView } = __m['js/views/today.js'];
const { renderAgendaView } = __m['js/views/agenda.js'];
const { renderCuidadosView } = __m['js/views/cuidados.js'];
const { renderEnxovalView } = __m['js/views/enxoval.js'];
const { renderBebeView } = __m['js/views/bebe.js'];
const { renderSettingsView } = __m['js/views/settings.js'];
const { renderConsultaView } = __m['js/views/consulta.js'];
const { renderMemoriasView } = __m['js/views/memorias.js'];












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

function getState() {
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

return { getState };
})();
})();