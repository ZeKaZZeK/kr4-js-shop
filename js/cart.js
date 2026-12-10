// ==========================================================
// cart.js — корзина, избранное, промокод и расчёт суммы.
// Состояние хранится в localStorage, поэтому не пропадает при перезагрузке.
// Страница cart.html отрисовывается здесь же (функция initCartPage).
// ==========================================================

const CART_KEY = 'kr4-cart';
const FAVORITES_KEY = 'kr4-favorites';
const MAX_DAYS = 30;

/** Состояние корзины: товары { id, days, from } и применённый промокод. */
let cartState = storageGet(CART_KEY, { items: [], promo: null });
let favorites = storageGet(FAVORITES_KEY, []);

// Защита от испорченных данных в localStorage
if (!cartState || !Array.isArray(cartState.items)) cartState = { items: [], promo: null };
cartState.items = cartState.items.filter((item) => findProduct(item.id));
if (!PROMO_CODES[cartState.promo]) cartState.promo = null;
if (!Array.isArray(favorites)) favorites = [];

function saveCart() {
  storageSet(CART_KEY, cartState);
  updateCartBadge();
  document.dispatchEvent(new CustomEvent('cart:change'));
}

// ---------- операции с корзиной ----------

function cartHas(id) {
  return cartState.items.some((item) => item.id === Number(id));
}

/** Добавляет товар. Возвращает false, если товара нет в наличии. */
function addToCart(id, days = 1, from = null) {
  const product = findProduct(id);
  if (!product || !product.isAvailable) return false;

  const existing = cartState.items.find((item) => item.id === product.id);
  if (existing) {
    existing.days = days;
    if (from) existing.from = from;
  } else {
    cartState.items.push({ id: product.id, days, from });
  }
  saveCart();
  return true;
}

function removeFromCart(id) {
  cartState.items = cartState.items.filter((item) => item.id !== Number(id));
  saveCart();
}

function setCartDays(id, days) {
  const item = cartState.items.find((entry) => entry.id === Number(id));
  if (!item) return;
  item.days = Math.min(MAX_DAYS, Math.max(1, Math.round(days) || 1));
  saveCart();
}

function clearCart() {
  cartState = { items: [], promo: null };
  saveCart();
}

// ---------- расчёт суммы ----------

function cartItemPrice(item) {
  return rentalPrice(findProduct(item.id), item.days);
}

/** Сумма всех позиций (метод reduce). */
function cartSubtotal() {
  return cartState.items.reduce((sum, item) => sum + cartItemPrice(item), 0);
}

function cartDiscount() {
  const promo = PROMO_CODES[cartState.promo];
  if (!promo) return 0;
  const subtotal = cartSubtotal();
  const discount = promo.type === 'percent' ? (subtotal * promo.value) / 100 : promo.value;
  return Math.min(subtotal, Math.round(discount));
}

function cartTotal() {
  return cartSubtotal() - cartDiscount();
}

function cartCount() {
  return cartState.items.length;
}

/** Применяет промокод. Возвращает { ok, message }. */
function applyPromo(rawCode) {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, message: 'Введите промокод.' };
  if (!PROMO_CODES[code]) return { ok: false, message: 'Такого промокода нет. Проверьте написание.' };
  if (cartCount() === 0) return { ok: false, message: 'Сначала добавьте товары в корзину.' };
  cartState.promo = code;
  saveCart();
  return { ok: true, message: 'Промокод применён: ' + PROMO_CODES[code].label + '.' };
}

function removePromo() {
  cartState.promo = null;
  saveCart();
}

// ---------- избранное ----------

function isFavorite(id) {
  return favorites.includes(Number(id));
}

/** Добавляет или убирает товар из избранного. Возвращает новое состояние. */
function toggleFavorite(id) {
  const numeric = Number(id);
  favorites = isFavorite(numeric) ? favorites.filter((fav) => fav !== numeric) : [...favorites, numeric];
  storageSet(FAVORITES_KEY, favorites);
  document.dispatchEvent(new CustomEvent('favorites:change'));
  return isFavorite(numeric);
}

// ---------- счётчик в шапке ----------

function updateCartBadge() {
  $$('.cart-link__count').forEach((badge) => {
    const count = cartCount();
    badge.textContent = String(count);
    badge.hidden = count === 0;
  });
  $$('.cart-link').forEach((link) => {
    link.setAttribute('aria-label', 'Корзина, товаров: ' + cartCount());
  });
}

// ---------- общий обработчик кнопок «В корзину» и «В избранное» ----------

/**
 * Делегирование событий: один обработчик на документ обслуживает все кнопки
 * с атрибутами data-add-to-cart и data-favorite, в том числе созданные позже.
 */
function initCartButtons() {
  document.addEventListener('click', (event) => {
    const addButton = event.target.closest('[data-add-to-cart]');
    if (addButton) {
      const id = Number(addButton.dataset.addToCart);
      const product = findProduct(id);
      const alreadyIn = cartHas(id);
      if (addToCart(id, alreadyIn ? undefined : 1)) {
        showToast(
          alreadyIn ? product.title + ' уже в корзине.' : product.title + ' добавлен в корзину.',
          { text: 'Перейти в корзину', href: 'cart.html' }
        );
      }
      return;
    }

    const favButton = event.target.closest('[data-favorite]');
    if (favButton) {
      const id = Number(favButton.dataset.favorite);
      const active = toggleFavorite(id);
      showToast(active ? 'Добавлено в избранное.' : 'Удалено из избранного.');
    }
  });

  // Состояние кнопок-сердечек синхронизируется при любом изменении избранного
  document.addEventListener('favorites:change', syncFavoriteButtons);
}

function syncFavoriteButtons() {
  $$('[data-favorite]').forEach((button) => {
    const active = isFavorite(button.dataset.favorite);
    button.classList.toggle('favorite-button--active', active);
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute('aria-label', active ? 'Убрать из избранного' : 'Добавить в избранное');
  });
}

// ==========================================================
// Страница корзины (cart.html)
// ==========================================================

function createCartRow(item) {
  const product = findProduct(item.id);
  const row = createEl('li', 'cart-item');
  row.dataset.id = product.id;

  const image = createEl('img', 'cart-item__image');
  image.src = 'images/product-' + product.id + '-1.svg';
  image.alt = '';
  image.width = 400;
  image.height = 300;
  image.loading = 'lazy';

  const info = createEl('div', 'cart-item__info');
  info.append(createEl('span', 'chip chip--' + product.category, CATEGORIES[product.category]));
  const title = createEl('h3', 'cart-item__title');
  title.append(createLink('cart-item__link', product.title, 'product.html?id=' + product.id));
  info.append(title);
  info.append(createEl('p', 'cart-item__rate', formatMoney(product.price) + ' / сутки'));
  if (item.from) {
    info.append(createEl('p', 'cart-item__date', 'С ' + formatDate(fromISO(item.from))));
  }

  // Счётчик суток
  const stepper = createEl('div', 'stepper');
  const minus = createEl('button', 'stepper__button', '−');
  minus.type = 'button';
  minus.dataset.action = 'decrease';
  minus.setAttribute('aria-label', 'Уменьшить количество суток: ' + product.title);
  minus.disabled = item.days <= 1;
  const value = createEl('span', 'stepper__value', pluralDays(item.days));
  value.setAttribute('aria-live', 'polite');
  const plus = createEl('button', 'stepper__button', '+');
  plus.type = 'button';
  plus.dataset.action = 'increase';
  plus.setAttribute('aria-label', 'Увеличить количество суток: ' + product.title);
  plus.disabled = item.days >= MAX_DAYS;
  stepper.append(minus, value, plus);

  const price = createEl('p', 'cart-item__price', formatMoney(cartItemPrice(item)));

  const remove = createEl('button', 'cart-item__remove', 'Удалить');
  remove.type = 'button';
  remove.dataset.action = 'remove';
  remove.setAttribute('aria-label', 'Удалить из корзины: ' + product.title);

  row.append(image, info, stepper, price, remove);
  return row;
}

function renderCart() {
  const list = $('#cart-list');
  if (!list) return;

  const filled = $('#cart-filled');
  const empty = $('#cart-empty');
  const hasItems = cartCount() > 0;
  filled.hidden = !hasItems;
  empty.hidden = hasItems;

  list.replaceChildren(...cartState.items.map(createCartRow));

  const promo = PROMO_CODES[cartState.promo];
  $('#cart-subtotal').textContent = formatMoney(cartSubtotal());
  $('#cart-discount-row').hidden = !promo;
  $('#cart-discount').textContent = '−' + formatMoney(cartDiscount());
  $('#cart-promo-name').textContent = promo ? '(' + cartState.promo + ')' : '';
  $('#cart-total').textContent = formatMoney(cartTotal());
  $('#cart-count-text').textContent = 'Позиций в корзине: ' + cartCount();
  $('#promo-remove').hidden = !promo;
}

function initCartPage() {
  const list = $('#cart-list');
  if (!list) return;

  renderCart();
  document.addEventListener('cart:change', renderCart);

  // Делегирование: один обработчик на весь список
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    const id = Number(button.closest('.cart-item').dataset.id);
    const item = cartState.items.find((entry) => entry.id === id);

    if (button.dataset.action === 'increase') setCartDays(id, item.days + 1);
    if (button.dataset.action === 'decrease') setCartDays(id, item.days - 1);
    if (button.dataset.action === 'remove') {
      removeFromCart(id);
      showToast(findProduct(id).title + ' удалён из корзины.');
    }
  });

  $('#cart-clear').addEventListener('click', () => {
    clearCart();
    showToast('Корзина очищена.');
  });

  // Промокод
  const form = $('#promo-form');
  const input = $('#promo-input');
  const message = $('#promo-message');

  const showPromoMessage = (result) => {
    message.textContent = result.message;
    message.classList.toggle('promo__message--error', !result.ok);
    message.classList.toggle('promo__message--success', result.ok);
    message.hidden = false;
  };

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const result = applyPromo(input.value);
    showPromoMessage(result);
    if (result.ok) input.value = '';
  });

  $('#promo-remove').addEventListener('click', () => {
    removePromo();
    showPromoMessage({ ok: true, message: 'Промокод удалён.' });
  });

  if (cartState.promo) showPromoMessage({ ok: true, message: 'Применён промокод ' + cartState.promo + ': ' + PROMO_CODES[cartState.promo].label + '.' });
}
