// ==========================================================
// utils.js — небольшие вспомогательные функции для всех страниц.
// ==========================================================

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

/** Создаёт элемент: tag, класс и текст (текст только через textContent). */
function createEl(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Ссылка-элемент с безопасным href. */
function createLink(className, text, href) {
  const link = createEl('a', className, text);
  link.href = href;
  return link;
}

// ---------- localStorage с защитой от ошибок ----------

function storageGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
}

function storageSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // хранилище недоступно — сайт продолжает работать без сохранения
  }
}

// ---------- даты и деньги ----------

const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n) => String(n).padStart(2, '0');

function toISO(date) {
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
}

function fromISO(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function today() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

function formatDate(date) {
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
}

function formatMoney(n) {
  return Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₽';
}

function pluralDays(n) {
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return n + ' сутки';
  return n + ' суток';
}

/** Стоимость аренды: недельный тариф за каждые 7 суток, остаток — не дороже недели. */
function rentalPrice(product, days) {
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  return weeks * product.weekPrice + Math.min(rest * product.price, product.weekPrice);
}

function findProduct(id) {
  return products.find((product) => product.id === Number(id));
}

function playersText(product) {
  return product.minPlayers === product.maxPlayers
    ? String(product.minPlayers)
    : product.minPlayers + '–' + product.maxPlayers;
}

// ---------- всплывающие сообщения (вместо alert) ----------

/**
 * Показывает уведомление в углу экрана.
 * action — необязательная ссылка { text, href }.
 */
function showToast(message, action) {
  let region = $('#toast-region');
  if (!region) {
    region = createEl('div', 'toast-region');
    region.id = 'toast-region';
    region.setAttribute('role', 'status');
    region.setAttribute('aria-live', 'polite');
    document.body.append(region);
  }

  const toast = createEl('div', 'toast');
  toast.append(createEl('span', 'toast__text', message));
  if (action) toast.append(createLink('toast__link', action.text, action.href));
  region.append(toast);

  setTimeout(() => {
    toast.classList.add('toast--hiding');
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}
