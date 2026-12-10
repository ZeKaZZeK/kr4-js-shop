// ==========================================================
// catalog.js — карточки товаров, поиск, фильтры, сортировка, пагинация.
// Все карточки создаются через JavaScript (createElement + textContent).
// ==========================================================

const PAGE_SIZE = 6;

// ---------- карточка товара ----------

/** Создаёт DOM-элемент карточки товара. */
function createProductCard(product) {
  const card = createEl('article', 'product-card');
  card.dataset.id = product.id;
  if (!product.isAvailable) card.classList.add('product-card--unavailable');

  // Бейдж: «Нет в наличии» важнее маркетинговых меток
  const badgeText = product.isAvailable ? BADGE_TITLES[product.badge] : 'Нет в наличии';
  if (badgeText) {
    const badgeClass = product.isAvailable ? product.badge : 'unavailable';
    card.append(createEl('span', 'product-card__badge product-card__badge--' + badgeClass, badgeText));
  }

  // Кнопка «в избранное»
  const favorite = createEl('button', 'favorite-button');
  favorite.type = 'button';
  favorite.dataset.favorite = product.id;
  favorite.append(createEl('span', 'favorite-button__icon'));
  favorite.firstChild.setAttribute('aria-hidden', 'true');
  card.append(favorite);

  // Изображение
  const media = createLink('product-card__media', '', 'product.html?id=' + product.id);
  media.tabIndex = -1;
  media.setAttribute('aria-hidden', 'true');
  const image = createEl('img', 'product-card__image');
  image.src = 'images/product-' + product.id + '-1.svg';
  image.alt = '';
  image.width = 400;
  image.height = 300;
  image.loading = 'lazy';
  media.append(image);
  card.append(media);

  const quick = createEl('button', 'product-card__quick', 'Быстрый просмотр');
  quick.type = 'button';
  quick.dataset.quickView = product.id;
  quick.setAttribute('aria-label', 'Быстрый просмотр: ' + product.title);
  card.append(quick);

  // Платформа и число игроков
  const meta = createEl('div', 'product-card__meta');
  meta.append(createEl('span', 'chip chip--' + product.category, CATEGORIES[product.category]));
  meta.append(createEl('span', 'product-card__players', 'Игроков: ' + playersText(product)));
  card.append(meta);

  const title = createEl('h3', 'product-card__title');
  title.append(createLink('product-card__link', product.title, 'product.html?id=' + product.id));
  card.append(title);

  card.append(createEl('p', 'product-card__rating', '★ ' + product.rating.toFixed(1) + ' · отзывов: ' + product.reviews));
  card.append(createEl('p', 'product-card__description', product.description));

  // Цена
  const price = createEl('p', 'product-card__price');
  if (product.oldPrice) price.append(createEl('span', 'product-card__price-old', formatMoney(product.oldPrice)));
  price.append(createEl('span', 'product-card__price-current', formatMoney(product.price)));
  price.append(createEl('span', 'product-card__price-unit', '/ сутки'));
  card.append(price);

  // Кнопки
  const actions = createEl('div', 'product-card__actions');
  actions.append(createLink('button button--secondary', 'Подробнее', 'product.html?id=' + product.id));
  const add = createEl('button', 'button button--primary', product.isAvailable ? 'В корзину' : 'Нет в наличии');
  add.type = 'button';
  add.dataset.addToCart = product.id;
  add.disabled = !product.isAvailable;
  actions.append(add);
  card.append(actions);

  return card;
}

/** Очищает контейнер и выводит в него карточки. */
function renderProducts(container, list) {
  container.replaceChildren(...list.map(createProductCard));
  syncFavoriteButtons();
}

// ---------- главная: блок «Новинки» ----------

function initHomeProducts() {
  const container = $('#new-products');
  if (!container) return;
  renderProducts(container, products.filter((product) => product.badge === 'new'));
}

// ---------- каталог ----------

function initCatalog() {
  const grid = $('#catalog-grid');
  const form = $('#filters-form');
  if (!grid || !form) return;

  const searchInput = $('#catalog-search');
  const categorySelect = $('#filter-category');
  const playersSelect = $('#filter-players');
  const priceFrom = $('#price-from');
  const priceTo = $('#price-to');
  const onlyAvailable = $('#filter-available');
  const onlyFavorites = $('#filter-favorites');
  const sortSelect = $('#catalog-sort');
  const countText = $('#catalog-count');
  const emptyState = $('#catalog-empty');
  const pagination = $('#pagination');
  let page = 1;

  /** Возвращает отфильтрованный и отсортированный КОПИЙ массива товаров. */
  function getVisibleProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const category = categorySelect.value;
    const players = parseInt(playersSelect.value, 10);
    const from = parseFloat(priceFrom.value);
    const to = parseFloat(priceTo.value);

    const filtered = products.filter((product) => {
      return (
        (query === '' || product.title.toLowerCase().includes(query)) &&
        (category === 'all' || product.category === category) &&
        (Number.isNaN(players) || (product.minPlayers <= players && players <= product.maxPlayers)) &&
        (Number.isNaN(from) || product.price >= from) &&
        (Number.isNaN(to) || product.price <= to) &&
        (!onlyAvailable.checked || product.isAvailable) &&
        (!onlyFavorites.checked || isFavorite(product.id))
      );
    });

    // sort() применяется к копии, исходный порядок products не меняется
    const sorted = [...filtered];
    switch (sortSelect.value) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return sorted;
  }

  function createPageButton(label, target, options = {}) {
    const button = createEl('button', 'pagination__button', label);
    button.type = 'button';
    if (options.label) button.setAttribute('aria-label', options.label);
    button.disabled = Boolean(options.disabled);
    if (options.active) {
      button.classList.add('pagination__button--active');
      button.setAttribute('aria-current', 'page');
    }
    button.addEventListener('click', () => {
      page = target;
      render(true);
    });
    return button;
  }

  function renderPagination(pages) {
    pagination.replaceChildren();
    pagination.hidden = pages <= 1;
    if (pages <= 1) return;

    pagination.append(createPageButton('‹', page - 1, { label: 'Предыдущая страница', disabled: page === 1 }));
    for (let n = 1; n <= pages; n += 1) {
      pagination.append(createPageButton(String(n), n, { label: 'Страница ' + n, active: n === page }));
    }
    pagination.append(createPageButton('›', page + 1, { label: 'Следующая страница', disabled: page === pages }));
  }

  function render(scrollToGrid) {
    const list = getVisibleProducts();
    const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    if (page > pages) page = pages;

    const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    renderProducts(grid, pageItems);

    countText.textContent = 'Найдено: ' + list.length + ' из ' + products.length;
    emptyState.hidden = list.length !== 0;
    grid.hidden = list.length === 0;
    renderPagination(pages);

    if (scrollToGrid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function resetFilters() {
    form.reset();
    sortSelect.value = 'default';
    page = 1;
    render(false);
  }

  // Поиск реагирует на ввод, остальные поля — на изменение значения
  const onFilterChange = () => {
    page = 1;
    render(false);
  };
  searchInput.addEventListener('input', onFilterChange);
  [categorySelect, playersSelect, onlyAvailable, onlyFavorites, sortSelect].forEach((control) => {
    control.addEventListener('change', onFilterChange);
  });
  [priceFrom, priceTo].forEach((control) => control.addEventListener('input', onFilterChange));

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    onFilterChange();
  });
  form.addEventListener('reset', () => setTimeout(onFilterChange, 0));
  $('#empty-reset').addEventListener('click', resetFilters);

  // Если избранное изменилось, а фильтр «Только избранное» включён — обновляем список
  document.addEventListener('favorites:change', () => {
    if (onlyFavorites.checked) render(false);
  });

  // catalog.html?category=ps
  const preset = new URLSearchParams(location.search).get('category');
  if (preset && CATEGORIES[preset]) categorySelect.value = preset;

  render(false);
}
