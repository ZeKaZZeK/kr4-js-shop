// ==========================================================
// modal.js — модальное окно быстрого просмотра товара.
// Окно создаётся один раз через createElement и переиспользуется.
// Данные товара выводятся только через textContent.
// ==========================================================

let quickViewDialog = null;
let quickViewParts = null;

function buildQuickView() {
  const dialog = createEl('dialog', 'quick-view');
  dialog.setAttribute('aria-labelledby', 'quick-view-title');

  const panel = createEl('div', 'quick-view__panel');

  const close = createEl('button', 'quick-view__close');
  close.type = 'button';
  close.dataset.dialogClose = '';
  close.setAttribute('aria-label', 'Закрыть окно');
  const closeIcon = createEl('span', '', '×');
  closeIcon.setAttribute('aria-hidden', 'true');
  close.append(closeIcon);

  const image = createEl('img', 'quick-view__image');
  image.width = 400;
  image.height = 300;
  image.alt = '';

  const body = createEl('div', 'quick-view__body');
  const meta = createEl('p', 'quick-view__meta');
  const title = createEl('h2', 'quick-view__title');
  title.id = 'quick-view-title';
  const rating = createEl('p', 'quick-view__rating');
  const description = createEl('p', 'quick-view__description');
  const games = createEl('ul', 'tag-list');
  const prices = createEl('p', 'quick-view__prices');
  const status = createEl('p', 'quick-view__status');

  const actions = createEl('div', 'quick-view__actions');
  const add = createEl('button', 'button button--primary', 'В корзину');
  add.type = 'button';
  const more = createEl('a', 'button button--secondary', 'Подробнее');
  actions.append(add, more);

  body.append(meta, title, rating, description, games, prices, status, actions);
  panel.append(close, image, body);
  dialog.append(panel);

  // Закрытие: кнопка «×» и клик по затемнённому фону (target — сам <dialog>)
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-dialog-close]')) dialog.close();
  });
  dialog.addEventListener('close', () => document.body.classList.remove('is-locked'));

  document.body.append(dialog);
  quickViewDialog = dialog;
  quickViewParts = { image, meta, title, rating, description, games, prices, status, add, more };
}

function openQuickView(id) {
  const product = findProduct(id);
  if (!product) return;
  if (!quickViewDialog) buildQuickView();
  const parts = quickViewParts;

  parts.image.src = 'images/product-' + product.id + '-1.svg';
  parts.meta.textContent = CATEGORIES[product.category] + ' · игроков: ' + playersText(product);
  parts.title.textContent = product.title;
  parts.rating.textContent = '★ ' + product.rating.toFixed(1) + ' · отзывов: ' + product.reviews;
  parts.description.textContent = product.description;
  parts.games.replaceChildren(...product.games.map((game) => createEl('li', 'tag-list__item', game)));
  parts.prices.textContent = formatMoney(product.price) + ' / сутки · ' + formatMoney(product.weekPrice) + ' / неделя';
  parts.status.textContent = product.isAvailable ? 'В наличии' : 'Сейчас нет в наличии';
  parts.status.className = 'quick-view__status quick-view__status--' + (product.isAvailable ? 'yes' : 'no');
  parts.add.dataset.addToCart = product.id;
  parts.add.disabled = !product.isAvailable;
  parts.more.href = 'product.html?id=' + product.id;

  document.body.classList.add('is-locked');
  quickViewDialog.showModal();
}

function initModal() {
  // Делегирование: кнопки «Быстрый просмотр» создаются динамически
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-quick-view]');
    if (trigger) openQuickView(trigger.dataset.quickView);
  });
}
