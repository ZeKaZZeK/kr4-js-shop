// ==========================================================
// main.js — общая инициализация проекта.
// Подключается последним: к этому моменту уже загружены data.js,
// utils.js, cart.js, catalog.js, modal.js, validation.js и т. д.
// Каждая функция init* сама проверяет, есть ли нужные элементы на странице.
// ==========================================================

// ---------- тема оформления ----------
function initTheme() {
  const button = $('.theme-toggle');
  if (!button) return;

  button.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    storageSet('rent-theme', next);
  });
}

// ---------- мобильное меню ----------
function initMenu() {
  const burger = $('.site-header__burger');
  const nav = $('#site-nav');
  if (!burger || !nav) return;

  const setOpen = (open) => {
    nav.classList.toggle('site-nav--open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  };

  burger.addEventListener('click', () => setOpen(burger.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });
}

// ---------- карусель на главной ----------
function initCarousel() {
  const root = $('.carousel');
  if (!root) return;

  const track = $('.carousel__track', root);
  const slides = $$('.carousel__slide', root);
  const dots = $$('.carousel__dot', root);
  let index = 0;
  let timer = null;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = 'translateX(' + -index * 100 + '%)';
    slides.forEach((slide, n) => {
      slide.inert = n !== index; // скрытые слайды недоступны для фокуса
      slide.setAttribute('aria-hidden', String(n !== index));
    });
    dots.forEach((dot, n) => {
      dot.classList.toggle('carousel__dot--active', n === index);
      if (n === index) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  const stop = () => {
    clearInterval(timer);
    timer = null;
  };

  const start = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    stop();
    timer = setInterval(() => goTo(index + 1), 6000);
  };

  $('.carousel__arrow--prev', root).addEventListener('click', () => { goTo(index - 1); start(); });
  $('.carousel__arrow--next', root).addEventListener('click', () => { goTo(index + 1); start(); });
  dots.forEach((dot, n) => dot.addEventListener('click', () => { goTo(n); start(); }));
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', start);
  root.addEventListener('focusin', stop);
  root.addEventListener('focusout', start);

  goTo(0);
  start();
}

// ---------- запуск ----------
initTheme();
initMenu();
initCarousel();
updateCartBadge();
initCartButtons();
initModal();
initHomeProducts();
initCatalog();
initProductPage();
initCartPage();
initOrderPage();
initFeedbackForm();
syncFavoriteButtons();
