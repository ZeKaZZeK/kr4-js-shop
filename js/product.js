// ==========================================================
// product.js — страница товара: данные из data.js, галерея,
// календарь свободных дат, добавление в корзину, похожие товары.
// ==========================================================

/** Условные занятые даты для демонстрации календаря (блоки по 3 дня). */
function isBusyDay(productId, offset) {
  return (Math.floor(offset / 3) * 7 + productId * 5) % 6 === 0;
}

/**
 * Календарь свободных дат на два месяца.
 * onChange(start, end) вызывается при каждом изменении выбранного периода.
 */
function createCalendar(root, product, onChange) {
  const base = today();
  let monthShift = 0;
  let start = null;
  let end = null;
  let notice = '';

  const offsetOf = (date) => Math.round((date - base) / DAY_MS);

  function rangeHasBusy(from, to) {
    for (let day = new Date(from); day <= to; day = addDays(day, 1)) {
      if (isBusyDay(product.id, offsetOf(day))) return true;
    }
    return false;
  }

  function renderMonth(shift) {
    const first = new Date(base.getFullYear(), base.getMonth() + shift, 1);
    const wrap = createEl('div', 'calendar__month');
    const head = createEl('div', 'calendar__month-head');

    const prev = createEl('button', 'calendar__nav', '‹');
    prev.type = 'button';
    prev.setAttribute('aria-label', 'Предыдущий месяц');
    prev.disabled = monthShift === 0;
    prev.classList.toggle('calendar__nav--hidden', shift !== monthShift);
    prev.addEventListener('click', () => { monthShift -= 1; render(); });

    const next = createEl('button', 'calendar__nav', '›');
    next.type = 'button';
    next.setAttribute('aria-label', 'Следующий месяц');
    next.disabled = monthShift >= 4;
    next.classList.toggle('calendar__nav--hidden', shift !== monthShift + 1);
    next.addEventListener('click', () => { monthShift += 1; render(); });

    head.append(prev, createEl('h3', 'calendar__title', first.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })), next);
    wrap.append(head);

    const grid = createEl('div', 'calendar__grid');
    ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].forEach((name) => grid.append(createEl('span', 'calendar__weekday', name)));

    const lead = (first.getDay() + 6) % 7; // неделя начинается с понедельника
    for (let i = 0; i < lead; i += 1) grid.append(createEl('span', 'calendar__day calendar__day--empty'));

    const daysInMonth = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    for (let n = 1; n <= daysInMonth; n += 1) {
      const date = new Date(first.getFullYear(), first.getMonth(), n);
      const button = createEl('button', 'calendar__day', String(n));
      button.type = 'button';
      button.setAttribute('aria-label', formatDate(date));

      const isPast = date < base;
      const isBusy = !isPast && isBusyDay(product.id, offsetOf(date));
      if (isPast) {
        button.classList.add('calendar__day--past');
        button.disabled = true;
      } else if (isBusy) {
        button.classList.add('calendar__day--busy');
        button.disabled = true;
        button.setAttribute('aria-label', formatDate(date) + ', занято');
      } else {
        const isStart = start && date.getTime() === start.getTime();
        const isEnd = end && date.getTime() === end.getTime();
        if (isStart || isEnd) button.classList.add('calendar__day--selected');
        else if (start && end && date > start && date < end) button.classList.add('calendar__day--range');
        button.setAttribute('aria-pressed', String(Boolean(isStart || isEnd)));
        button.addEventListener('click', () => pick(date));
      }
      grid.append(button);
    }
    wrap.append(grid);
    return wrap;
  }

  function pick(date) {
    notice = '';
    if (!start || end) {
      start = date;
      end = null;
    } else if (date < start) {
      start = date;
    } else if (rangeHasBusy(start, date)) {
      // внутри периода есть занятые дни — начинаем выбор заново
      start = date;
      end = null;
      notice = 'В этом периоде есть занятые даты. Выберите другой период.';
    } else {
      end = date;
    }
    render();
  }

  function render() {
    const legend = createEl('ul', 'calendar__legend');
    [['calendar__legend-free', 'свободно'], ['calendar__legend-busy', 'занято'], ['calendar__legend-selected', 'выбрано']].forEach(([cls, label]) => {
      legend.append(createEl('li', cls, label));
    });
    root.replaceChildren(renderMonth(monthShift), renderMonth(monthShift + 1), legend);
    onChange(start, end, notice);
  }

  render();
}

// ---------- страница ----------

function initProductPage() {
  const root = $('#product');
  if (!root) return;

  const id = Number(new URLSearchParams(location.search).get('id'));
  const product = findProduct(id);

  // Некорректный адрес: показываем понятное сообщение вместо пустой страницы
  if (!product) {
    root.hidden = true;
    $('#product-missing').hidden = false;
    document.title = 'Товар не найден — PlayRent';
    return;
  }

  document.title = product.title + ' — PlayRent';
  $('#product-breadcrumb').textContent = product.title;
  $('#product-title').textContent = product.title;
  $('#product-rating').textContent = '★ ' + product.rating.toFixed(1) + ' · отзывов: ' + product.reviews;
  $('#product-description').textContent = product.description;

  $('#product-meta').replaceChildren(
    createEl('span', 'chip chip--' + product.category, CATEGORIES[product.category]),
    createEl('span', 'product-info__players', 'Игроков: ' + playersText(product))
  );

  const saving = Math.round((1 - product.weekPrice / (product.price * 7)) * 100);
  $('#tariff-day').textContent = formatMoney(product.price);
  $('#tariff-week').textContent = formatMoney(product.weekPrice);
  $('#tariff-save').textContent = 'выгода ' + saving + '%';
  $('#games-title').textContent = product.category === 'board' ? 'В комплекте' : 'Доступные игры';
  $('#product-games').replaceChildren(...product.games.map((game) => createEl('li', 'tag-list__item', game)));
  $('#product-kit').replaceChildren(...product.kit.map((item) => createEl('li', 'check-list__item', item)));

  const stock = $('#product-stock');
  stock.textContent = product.isAvailable ? 'В наличии' : 'Сейчас нет в наличии';
  stock.classList.add(product.isAvailable ? 'product-info__stock--yes' : 'product-info__stock--no');

  // --- Галерея: миниатюры создаются из трёх изображений ---
  const main = $('#gallery-main');
  const thumbsBox = $('#gallery-thumbs');
  main.src = 'images/product-' + product.id + '-1.svg';
  main.alt = product.title;
  const thumbs = [1, 2, 3].map((view) => {
    const li = createEl('li', 'gallery__item');
    const button = createEl('button', 'gallery__thumb' + (view === 1 ? ' gallery__thumb--active' : ''));
    button.type = 'button';
    button.setAttribute('aria-label', 'Фото ' + view);
    button.setAttribute('aria-pressed', String(view === 1));
    const img = createEl('img', 'gallery__thumb-image');
    img.src = 'images/product-' + product.id + '-' + view + '.svg';
    img.alt = '';
    img.width = 120;
    img.height = 90;
    button.append(img);
    button.addEventListener('click', () => {
      main.src = img.src;
      main.alt = product.title + ', фото ' + view;
      thumbs.forEach((other) => {
        const active = other === button;
        other.classList.toggle('gallery__thumb--active', active);
        other.setAttribute('aria-pressed', String(active));
      });
    });
    li.append(button);
    thumbsBox.append(li);
    return button;
  });

  // --- Кнопки ---
  const addButton = $('#product-add');
  const bookButton = $('#product-book');
  const favoriteButton = $('#product-favorite');
  favoriteButton.dataset.favorite = product.id;
  syncFavoriteButtons();

  let selection = { from: null, days: 1 };
  const calendarSection = $('#calendar');

  if (!product.isAvailable) {
    addButton.disabled = true;
    bookButton.disabled = true;
    $('#product-unavailable').hidden = false;
    calendarSection.hidden = true;
  } else {
    addButton.addEventListener('click', () => {
      addToCart(product.id, selection.days, selection.from);
      showToast(product.title + ': в корзине на ' + pluralDays(selection.days) + '.', { text: 'Перейти в корзину', href: 'cart.html' });
    });
    bookButton.addEventListener('click', () => {
      addToCart(product.id, selection.days, selection.from);
      location.href = 'order.html';
    });

    const summary = $('#calendar-text');
    createCalendar($('#calendar-widget'), product, (start, end, notice) => {
      if (start && end) {
        const days = Math.round((end - start) / DAY_MS) + 1;
        selection = { from: toISO(start), days };
        summary.textContent = formatDate(start) + ' — ' + formatDate(end) + ' · ' + pluralDays(days) + ' · ' + formatMoney(rentalPrice(product, days));
      } else if (start) {
        selection = { from: toISO(start), days: 1 };
        summary.textContent = 'Начало: ' + formatDate(start) + '. Выберите дату окончания или оставьте одни сутки.';
      } else {
        selection = { from: null, days: 1 };
        summary.textContent = notice || 'Выберите даты в календаре.';
      }
    });
  }

  // --- Похожие товары: сначала та же категория ---
  const same = products.filter((item) => item.id !== product.id && item.category === product.category);
  const others = products.filter((item) => item.id !== product.id && item.category !== product.category);
  renderProducts($('#similar-grid'), [...same, ...others].slice(0, 3));
}
