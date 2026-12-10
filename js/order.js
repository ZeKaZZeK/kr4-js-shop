// ==========================================================
// order.js — страница order.html: оформление брони из корзины.
// Три шага, проверка полей каждого шага, расчёт суммы, имитация оплаты.
// ==========================================================

const ORDERS_KEY = 'kr4-orders';

function initOrderPage() {
  const form = $('#order-form');
  if (!form) return;

  const emptyState = $('#order-empty');
  const layout = $('#order-layout');

  // Пустая корзина: оформлять нечего — показываем пояснение
  if (cartCount() === 0) {
    emptyState.hidden = false;
    layout.hidden = true;
    return;
  }

  enhanceForm(form);

  const steps = $$('.booking-form__step', form);
  const markers = $$('[data-step-marker]');
  const backButton = $('#step-back');
  const nextButton = $('#step-next');
  const submitButton = $('#step-submit');
  const fromInput = $('#od-from');
  const addressBlock = $('#address-block');
  const remind = $('#od-remind');
  const contact = $('#od-contact');
  const reminderBody = $('#reminder-body');
  let current = 1;

  // --- Список товаров (шаг 1 и сводка) ---
  function renderItems() {
    const lines = cartState.items.map((item) => {
      const product = findProduct(item.id);
      return { product, item };
    });

    $('#order-items').replaceChildren(
      ...lines.map(({ product, item }) => {
        const li = createEl('li', 'order-items__row');
        li.append(createEl('span', 'order-items__name', product.title));
        li.append(createEl('span', 'order-items__days', pluralDays(item.days)));
        li.append(createEl('span', 'order-items__price', formatMoney(cartItemPrice(item))));
        return li;
      })
    );

    $('#sum-list').replaceChildren(
      ...lines.map(({ product, item }) => {
        const li = createEl('li', 'summary__item');
        li.append(createEl('span', '', product.title + ' × ' + pluralDays(item.days)));
        li.append(createEl('strong', '', formatMoney(cartItemPrice(item))));
        return li;
      })
    );
  }

  // --- Расчёт ---
  function calculate() {
    const subtotal = cartSubtotal();
    const discount = cartDiscount();
    const afterDiscount = subtotal - discount;
    const pickup = form.elements.delivery.value === 'pickup';
    const fee = pickup || afterDiscount >= 1500 ? 0 : 300;
    const total = afterDiscount + fee;
    const percent = Number(form.elements.prepay.value);
    const prepay = Math.round((total * percent) / 100);
    const maxDays = cartState.items.reduce((max, item) => Math.max(max, item.days), 1);

    $('#sum-subtotal').textContent = formatMoney(subtotal);
    $('#sum-discount-row').hidden = discount === 0;
    $('#sum-discount').textContent = '−' + formatMoney(discount);
    $('#sum-delivery').textContent = pickup ? 'самовывоз' : fee === 0 ? 'бесплатно' : formatMoney(fee);
    $('#sum-total').textContent = formatMoney(total);
    $('#sum-prepay').textContent = formatMoney(prepay);

    const period = $('#sum-period');
    if (fromInput.value) {
      const start = fromISO(fromInput.value);
      period.textContent = formatDate(start) + ' — ' + formatDate(addDays(start, maxDays - 1));
    } else {
      period.textContent = 'выберите дату';
    }
    return { total, prepay, maxDays, pickup };
  }

  // --- Видимость блоков ---
  function syncDelivery() {
    const pickup = form.elements.delivery.value === 'pickup';
    addressBlock.hidden = pickup;
    $$('input, textarea', addressBlock).forEach((field) => {
      field.disabled = pickup;
      if (pickup) setFieldError(field, '');
    });
  }

  function syncReminder() {
    reminderBody.hidden = !remind.checked;
    contact.disabled = !remind.checked;
    if (!remind.checked) setFieldError(contact, '');
  }

  function showStep(n, scroll = true) {
    current = n;
    steps.forEach((step, i) => { step.hidden = i + 1 !== n; });
    markers.forEach((marker, i) => {
      marker.classList.toggle('steps__item--active', i + 1 === n);
      marker.classList.toggle('steps__item--done', i + 1 < n);
      if (i + 1 === n) marker.setAttribute('aria-current', 'step');
      else marker.removeAttribute('aria-current');
    });
    backButton.hidden = n === 1;
    nextButton.hidden = n === steps.length;
    submitButton.hidden = n !== steps.length;
    if (scroll) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const stepFields = (n) => $$('input, select, textarea', steps[n - 1]).filter((field) => field.willValidate);

  // --- События ---
  nextButton.addEventListener('click', () => {
    if (validateFields(stepFields(current))) showStep(current + 1);
  });
  backButton.addEventListener('click', () => showStep(current - 1));
  form.addEventListener('input', calculate);
  form.addEventListener('change', () => {
    syncDelivery();
    syncReminder();
    calculate();
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Проверяем все шаги; при ошибке возвращаемся на шаг с ошибкой
    for (let n = 1; n <= steps.length; n += 1) {
      steps[n - 1].hidden = false;
      const valid = validateFields(stepFields(n));
      steps[n - 1].hidden = n !== current;
      if (!valid) {
        showStep(n);
        validateFields(stepFields(n));
        return;
      }
    }
    simulateSending(submitButton, finish);
  });

  // --- Завершение ---
  function finish() {
    const result = calculate();
    const number = 'PR-' + String(Date.now()).slice(-6);
    const start = fromISO(fromInput.value);
    const address = result.pickup
      ? 'Самовывоз: Москва, ул. Игровая, 1'
      : 'Доставка: ' + form.elements.street.value + ', д. ' + form.elements.house.value +
        (form.elements.flat.value ? ', кв. ' + form.elements.flat.value : '');

    $('#done-number').textContent = number;
    $('#done-list').replaceChildren(
      ...[
        'Товаров: ' + cartCount(),
        formatDate(start) + ' — ' + formatDate(addDays(start, result.maxDays - 1)) + ' (' + pluralDays(result.maxDays) + ')',
        address,
        'Время: ' + form.elements.time.value,
        'Предоплата: ' + formatMoney(result.prepay) + ', остаток: ' + formatMoney(result.total - result.prepay),
      ].map((text) => createEl('li', '', text))
    );
    $('#done-remind').textContent = remind.checked
      ? 'Напомним в ' + form.elements.messenger.value + ' (' + contact.value + ') за 2 часа до доставки.'
      : 'Подтверждение отправлено на ' + form.elements.email.value + '.';

    // История заказов (последние 10) — отдельный ключ localStorage
    const history = storageGet(ORDERS_KEY, []);
    history.unshift({ number, total: result.total, date: toISO(today()) });
    storageSet(ORDERS_KEY, history.slice(0, 10));

    markers.forEach((marker) => {
      marker.classList.remove('steps__item--active');
      marker.classList.add('steps__item--done');
    });
    form.hidden = true;
    const done = $('#order-done');
    done.hidden = false;
    done.focus();
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });

    clearCart(); // заказ оформлен — корзина очищается
  }

  // --- Начальное состояние ---
  const plannedStart = cartState.items
    .map((item) => item.from)
    .filter((from) => from && from >= toISO(today()))
    .sort()[0];
  fromInput.value = plannedStart || '';

  renderItems();
  syncDelivery();
  syncReminder();
  showStep(1, false);
  calculate();
}
