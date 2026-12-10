// ==========================================================
// validation.js — валидация форм (заявка, обратная связь).
// Ошибки выводятся рядом с полями (textContent), alert() не используется.
// ==========================================================

/** Подбирает понятный текст ошибки по состоянию валидности поля. */
function errorMessage(field) {
  const state = field.validity;
  if (state.customError) return field.validationMessage;
  if (state.valueMissing) {
    if (field.type === 'checkbox') return 'Необходимо ваше согласие';
    if (field.tagName === 'SELECT') return 'Выберите значение из списка';
    return 'Заполните это поле';
  }
  if (state.typeMismatch) return 'Введите корректный e-mail, например example@mail.ru';
  if (state.patternMismatch) return field.title || 'Проверьте формат значения';
  if (state.tooShort) return 'Минимум символов: ' + field.minLength;
  if (state.rangeUnderflow) return 'Дата не может быть в прошлом';
  return field.validationMessage || 'Проверьте значение';
}

/** Показывает или скрывает ошибку у поля (элемент с id «<id>-error»). */
function setFieldError(field, message) {
  const errorBox = field.id ? document.getElementById(field.id + '-error') : null;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
    if (errorBox) {
      errorBox.textContent = message;
      errorBox.hidden = false;
      field.setAttribute('aria-describedby', errorBox.id);
    }
  } else {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
    if (errorBox) {
      errorBox.textContent = '';
      errorBox.hidden = true;
    }
  }
}

function validateField(field) {
  if (!field.willValidate) {
    setFieldError(field, '');
    return true;
  }
  const valid = field.checkValidity();
  setFieldError(field, valid ? '' : errorMessage(field));
  return valid;
}

/** Проверяет список полей и ставит фокус на первое неверное. */
function validateFields(fields) {
  let firstInvalid = null;
  fields.forEach((field) => {
    if (!validateField(field) && !firstInvalid) firstInvalid = field;
  });
  if (firstInvalid) firstInvalid.focus();
  return firstInvalid === null;
}

// ---------- маски ввода ----------

function formatPhone(raw) {
  let digits = raw.replace(/\D/g, '');
  if (digits[0] === '7' || digits[0] === '8') digits = digits.slice(1);
  digits = digits.slice(0, 10);
  if (!digits) return '';
  let out = '+7 (' + digits.slice(0, 3);
  if (digits.length > 3) out += ') ' + digits.slice(3, 6);
  if (digits.length > 6) out += '-' + digits.slice(6, 8);
  if (digits.length > 8) out += '-' + digits.slice(8, 10);
  return out;
}

function formatCard(raw) {
  return raw.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw) {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits;
}

function updateCounter(textarea) {
  const counter = document.getElementById(textarea.dataset.counter);
  if (counter) counter.textContent = textarea.value.length + ' / ' + textarea.maxLength;
}

/** Общие улучшения полей формы: маски, счётчик символов, живая проверка. */
function enhanceForm(form) {
  $$('[data-phone-mask]', form).forEach((input) => input.addEventListener('input', () => { input.value = formatPhone(input.value); }));
  $$('[data-card-mask]', form).forEach((input) => input.addEventListener('input', () => { input.value = formatCard(input.value); }));
  $$('[data-exp-mask]', form).forEach((input) => input.addEventListener('input', () => { input.value = formatExpiry(input.value); }));
  $$('[data-digits-only]', form).forEach((input) => input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); }));
  $$('[data-counter]', form).forEach((area) => area.addEventListener('input', () => updateCounter(area)));
  $$('[data-min-today]', form).forEach((input) => { input.min = toISO(today()); });

  // Живая проверка: при уходе с поля, затем при каждом изменении
  form.addEventListener('focusout', (event) => {
    const field = event.target;
    if (field.willValidate && (field.value !== '' || field.hasAttribute('aria-invalid'))) validateField(field);
  });
  ['input', 'change'].forEach((type) => {
    form.addEventListener(type, (event) => {
      const field = event.target;
      if (field.hasAttribute && field.hasAttribute('aria-invalid')) validateField(field);
    });
  });
}

/**
 * Имитация отправки на сервер: кнопка блокируется, показывается состояние
 * «Отправка…», через короткую паузу вызывается done().
 */
function simulateSending(button, done) {
  const original = button.textContent;
  button.disabled = true;
  button.textContent = 'Отправка…';
  setTimeout(() => {
    button.disabled = false;
    button.textContent = original;
    done();
  }, 1100);
}

// ---------- форма обратной связи (contacts.html) ----------

function initFeedbackForm() {
  const form = $('#feedback-form');
  if (!form) return;
  enhanceForm(form);

  const wrap = form.parentElement;
  const success = $('[data-form-success]', wrap);
  const submitButton = $('button[type="submit"]', form);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validateFields(Array.from(form.elements))) return;

    simulateSending(submitButton, () => {
      form.reset();
      $$('[data-counter]', form).forEach(updateCounter);
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });
  });

  $('[data-form-reset]', wrap).addEventListener('click', () => {
    success.hidden = true;
    form.hidden = false;
    $('input', form).focus();
  });
}
