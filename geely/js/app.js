function calculateLoan(price, deposit, months) {
  const principal = Math.max(0, price - deposit);
  const monthlyRate = 0.049 / 12;
  const payment = principal * monthlyRate / (1 - Math.pow(1 + monthlyRate, -months));
  return { principal, payment, total: payment * months };
}

function initCreditCalculator() {
  const panel = document.querySelector('.credit__panel');
  if (!panel) return;
  const amountFormat = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const currency = value => amountFormat.format(value) + ' ₽';
  const state = { price: 2990000, deposit: 1196000, months: 60 };
  const values = {};
  const ranges = {};
  const bounds = key => {
    if (key === 'price') return [1500000, 5000000];
    if (key === 'deposit') return [0, Math.floor(state.price * 0.8)];
    return [1, 96];
  };
  const formatTerm = months => {
    const years = Math.floor(months / 12);
    const remainder = months % 12;
    const term = [];
    if (years) term.push(years + (years === 1 ? ' год' : years < 5 ? ' года' : ' лет'));
    if (remainder) term.push(remainder + (remainder === 1 ? ' месяц' : remainder < 5 ? ' месяца' : ' месяцев'));
    return term.join(' и ');
  };
  function render(activeField) {
    state.deposit = Math.min(state.deposit, Math.floor(state.price * 0.8));
    Object.keys(state).forEach(key => {
      const [min, max] = bounds(key);
      const range = ranges[key];
      range.min = min;
      range.max = max;
      range.value = state[key];
      range.style.setProperty('--range-progress', ((state[key] - min) / (max - min)) * 100 + '%');
      if (values[key] !== activeField) {
        values[key].value = key === 'months' ? formatTerm(state[key]) : currency(state[key]);
      }
    });
    const loan = calculateLoan(state.price, state.deposit, state.months);
    panel.querySelector('[data-credit-payment]').textContent = currency(loan.payment) + '/мес';
    panel.querySelector('[data-credit-principal]').textContent = currency(loan.principal);
    panel.querySelector('[data-credit-total]').textContent = currency(loan.total);
  }
  Object.keys(state).forEach(key => {
    const field = panel.querySelector('[data-credit-value="' + key + '"]');
    const range = panel.querySelector('[data-credit-range="' + key + '"]');
    values[key] = field;
    ranges[key] = range;
    range.addEventListener('input', () => {
      state[key] = Number(range.value);
      field.removeAttribute('aria-invalid');
      render();
    });
    field.addEventListener('focus', () => {
      field.value = state[key];
      field.select();
    });
    field.addEventListener('input', () => {
      const raw = field.value.replace(/\s/g, '');
      const [min, max] = bounds(key);
      const value = Number(raw);
      const valid = /^\d+$/.test(raw) && value >= min && value <= max;
      field.setAttribute('aria-invalid', String(!valid));
      if (valid) {
        state[key] = value;
        render(field);
      }
    });
    field.addEventListener('blur', () => {
      const [min, max] = bounds(key);
      const raw = field.value.replace(/\s/g, '');
      if (/^\d+$/.test(raw)) state[key] = Math.min(max, Math.max(min, Number(raw)));
      field.removeAttribute('aria-invalid');
      render();
    });
    field.addEventListener('keydown', event => {
      if (event.key === 'Enter') { event.preventDefault(); field.blur(); }
    });
  });
  render();
}

function initPromotionAnimation(motionPreference) {
  const timer = document.querySelector('.promotion__timer');
  if (!timer || motionPreference.matches || !('IntersectionObserver' in window)) return;

  timer.classList.add('promotion__timer--pending', 'promotion__timer--animated');
  const reveal = () => {
    timer.classList.remove('promotion__timer--pending');
    observer.disconnect();
    motionPreference.removeEventListener('change', onMotionChange);
  };
  const onMotionChange = event => {
    if (event.matches) reveal();
  };
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) reveal();
  }, { threshold: 0.25 });

  observer.observe(timer);
  motionPreference.addEventListener('change', onMotionChange);
}

function normalizePhoneDigits(value) {
  const digits = value.replace(/\D/g, '');
  return (/^[78]/.test(digits) ? digits.slice(1) : digits).slice(0, 10);
}

function initPhoneMasks() {
  const $ = window.jQuery;
  if (!$ || !$.fn.mask) return;

  document.querySelectorAll('input[type="tel"]').forEach(input => {
    const field = $(input);
    const placeholder = input.placeholder;
    let initialized = false;
    let prefixSkipped = false;
    function activate() {
      if (initialized) return;
      field.mask('+7 (999) 999-99-99', { autoclear: false });
      // Пустое поле остаётся пустым при фокусе; маску показываем при вводе.
      field.off('focus.mask');
      initialized = true;
    }
    input.addEventListener('keydown', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || !/^[78]$/.test(event.key)) return;
      if (!prefixSkipped && (!initialized || !field.mask())) {
        event.preventDefault();
        prefixSkipped = true;
        activate();
        field.val('+7').trigger('input.mask');
      }
    }, true);
    input.addEventListener('beforeinput', event => {
      if (initialized || !event.data || !event.inputType.startsWith('insert')) return;
      const digits = event.data.replace(/\D/g, '');
      if (!digits) return;
      activate();
      if (/^[78]/.test(digits)) {
        event.preventDefault();
        prefixSkipped = true;
        field.val('+7' + normalizePhoneDigits(digits)).trigger('input.mask');
      }
    }, true);
    input.addEventListener('paste', event => {
      const text = event.clipboardData?.getData('text');
      if (text == null) return;
      event.preventDefault();
      prefixSkipped = true;
      activate();
      field.val('+7' + normalizePhoneDigits(text)).trigger('input.mask');
    });
    input.addEventListener('focus', () => {
      if (!initialized || !field.mask()) input.placeholder = '';
      if (initialized && !field.mask()) {
        field.unmask();
        field.val('');
        initialized = false;
        prefixSkipped = false;
      }
    });
    input.addEventListener('blur', () => {
      queueMicrotask(() => {
        if (!input.value) input.placeholder = placeholder;
      });
    });
  });
}

function initHeader() {
  const header = document.querySelector('.header');
  if (!header) return;
  const button = header.querySelector('.header__toggle');
  const menu = header.querySelector('.header__mobile');
  const desktop = window.matchMedia('(min-width: 768px)');
  function setMenu(open, restoreFocus = false) {
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    menu.classList.toggle('header__mobile--open', open);
    if (restoreFocus) button.focus();
  }
  setMenu(false);
  button.addEventListener('click', () => setMenu(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('click', event => {
    if (!header.contains(event.target) || event.target.closest('.header__mobile a')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') setMenu(false, true);
  });
  desktop.addEventListener('change', () => { if (desktop.matches) setMenu(false); });
}

function initProductSpecs() {
  const specs = [...document.querySelectorAll('.product-spec')];
  const priceFormat = new Intl.NumberFormat('ru-RU');
  function setOpen(spec, open) {
    const button = spec.querySelector('.product-spec__toggle');
    const menu = spec.querySelector('.product-spec__menu');
    button.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    spec.classList.toggle('product-spec--open', open);
  }
  specs.forEach(spec => {
    const button = spec.querySelector('.product-spec__toggle');
    const price = spec.closest('.product-card')?.querySelector('.product-card__price');
    const options = [...spec.querySelectorAll('.product-spec__option')];
    setOpen(spec, false);
    button.addEventListener('click', () => {
      const open = button.getAttribute('aria-expanded') !== 'true';
      specs.forEach(item => setOpen(item, item === spec && open));
    });
    button.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        specs.forEach(item => setOpen(item, item === spec));
        (options.find(option => option.getAttribute('aria-selected') === 'true') || options[0]).focus();
      }
    });
    options.forEach((option, index) => {
      option.addEventListener('click', () => {
        button.querySelector('span').textContent = option.textContent.trim();
        const amount = option.getAttribute('data-price');
        if (price && /^\d+$/.test(amount ?? '') && Number.isSafeInteger(Number(amount))) {
          price.textContent = 'от ' + priceFormat.format(Number(amount)) + ' ₽';
        }
        options.forEach(item => item.setAttribute('aria-selected', String(item === option)));
        setOpen(spec, false);
        button.focus();
      });
      option.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowDown') next = (index + 1) % options.length;
        if (event.key === 'ArrowUp') next = (index + options.length - 1) % options.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = options.length - 1;
        if (next !== undefined) { event.preventDefault(); options[next].focus(); }
      });
    });
    spec.addEventListener('keydown', event => {
      if (event.key === 'Escape') { setOpen(spec, false); button.focus(); }
    });
    spec.addEventListener('focusout', event => {
      if (!spec.contains(event.relatedTarget)) setOpen(spec, false);
    });
  });
  document.addEventListener('click', event => {
    specs.forEach(spec => { if (!spec.contains(event.target)) setOpen(spec, false); });
  });
}

function initRequestAnchors() {
  const form = document.getElementById('vehicle-request');
  if (!form) return;

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!event.target.closest('a[href="#vehicle-request"]')) return;

    event.preventDefault();
    if (location.hash !== '#vehicle-request') history.pushState(null, '', '#vehicle-request');
    form.focus({ preventScroll: true });

    const { top, height } = form.getBoundingClientRect();
    const minimumTop = parseFloat(getComputedStyle(form).scrollMarginTop) || 0;
    const centeredTop = (window.innerHeight - height) / 2;
    const destination = window.scrollY + top - Math.max(minimumTop, centeredTop);
    window.scrollTo({ top: destination, behavior: getComputedStyle(document.documentElement).scrollBehavior });
  });
}

function parseRangeValue(value) {
  const normalized = value.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
  if (!normalized) return null;
  return /^\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : NaN;
}

function getRangeError(from, to, integerOnly = false) {
  const values = [from, to].map(parseRangeValue);
  if (values.some(value => value !== null && (!Number.isFinite(value) || (integerOnly && !Number.isInteger(value))))) {
    return integerOnly ? 'Введите целый год.' : 'Введите неотрицательное число.';
  }
  if (values.every(value => value !== null) && values[0] > values[1]) {
    return 'Значение «от» не должно превышать значение «до».';
  }
  return '';
}

function initNumberRanges() {
  document.querySelectorAll('[data-number-range]').forEach(group => {
    const from = group.querySelector('[data-range-from]');
    const to = group.querySelector('[data-range-to]');
    const error = group.querySelector('.catalog-filters__error');
    [from, to].filter(input => input.hasAttribute('data-price-input')).forEach(input => {
      const placeholder = input.placeholder;
      input.addEventListener('focus', () => { input.placeholder = ''; });
      input.addEventListener('blur', () => { input.placeholder = placeholder; });
    });
    const validate = () => {
      const message = getRangeError(from.value, to.value, group.dataset.numberRange === 'integer');
      [from, to].forEach(input => {
        input.setCustomValidity(message);
        input.setAttribute('aria-invalid', String(Boolean(message)));
      });
      error.textContent = message;
      error.hidden = !message;
    };
    [from, to].forEach(input => input.addEventListener('input', () => {
      if (input.hasAttribute('data-price-input')) formatPriceInput(input);
      validate();
    }));
    [from, to].forEach(input => input.addEventListener('change', validate));
    validate();
  });
}

function formatPriceValue(value) {
  const normalized = value.replace(/[\s\u00a0\u202f]/g, '');
  if (!/^\d*(?:[.,]\d*)?$/.test(normalized)) return value;
  const separator = normalized.search(/[.,]/);
  const integer = separator === -1 ? normalized : normalized.slice(0, separator);
  const fraction = separator === -1 ? '' : normalized.slice(separator);
  return integer.replace(/\B(?=(?:\d{3})+(?!\d))/g, ' ') + fraction;
}

function formatPriceInput(input) {
  const position = input.selectionStart;
  const before = input.value.slice(0, position).replace(/\s/g, '').length;
  const formatted = formatPriceValue(input.value);
  if (formatted === input.value) return;
  input.value = formatted;
  let caret = 0, characters = 0;
  while (caret < formatted.length && characters < before) {
    if (!/\s/.test(formatted[caret])) characters++;
    caret++;
  }
  input.setSelectionRange(caret, caret);
}

function visibleModelCount(widths, available, gap = 4) {
  let used = 0;
  let count = 0;
  for (const width of widths) {
    const next = used + (count ? gap : 0) + width;
    if (next > available) break;
    used = next;
    count++;
  }
  return count;
}

function initModelSelects() {
  document.querySelectorAll('.model-select').forEach(select => {
    const control = select.querySelector('.model-select__control');
    const toggle = select.querySelector('.model-select__toggle');
    const menu = select.querySelector('.model-select__menu');
    const placeholder = select.querySelector('.model-select__placeholder');
    const counter = select.querySelector('.model-select__count');
    const tagList = select.querySelector('.model-select__tags');
    const tags = [...select.querySelectorAll('.model-select__tag')];
    const inputs = [...select.querySelectorAll('input[type=checkbox]')];
    function setOpen(open, restoreFocus = false) {
      select.classList.toggle('model-select--open', open);
      toggle.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-hidden', String(!open));
      menu.inert = !open;
      if (restoreFocus) toggle.focus();
    }
    function updateTags() {
      const selected = tags.filter((tag, index) => {
        tag.hidden = !inputs[index].checked;
        return inputs[index].checked;
      });
      placeholder.hidden = selected.length > 0;
      tagList.hidden = selected.length === 0;
      counter.hidden = true;
      const style = getComputedStyle(control);
      const available = control.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 24 - 4;
      const widths = selected.map(tag => tag.offsetWidth);
      let visible = visibleModelCount(widths, available);
      if (visible < selected.length) {
        visible = visibleModelCount(widths, available - 28);
        counter.hidden = false;
        counter.textContent = `+${selected.length - visible}`;
      }
      selected.forEach((tag, index) => { tag.hidden = index >= visible; });
      toggle.setAttribute('aria-label', selected.length ? `Модель. Выбрано: ${selected.length}` : 'Выбрать модели');
    }
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    toggle.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        setOpen(true);
        inputs[event.key === 'ArrowUp' ? inputs.length - 1 : 0].focus();
      }
    });
    inputs.forEach((input, index) => {
      input.addEventListener('change', updateTags);
      input.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const next = (index + (event.key === 'ArrowDown' ? 1 : inputs.length - 1)) % inputs.length;
          inputs[next].focus();
        }
      });
      tags[index].addEventListener('click', () => {
        input.checked = false;
        updateTags();
        toggle.focus();
      });
    });
    select.addEventListener('keydown', event => { if (event.key === 'Escape') setOpen(false, true); });
    select.addEventListener('focusout', event => {
      // A label click can blur the current control before focusing its checkbox.
      if (event.relatedTarget && !select.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', event => { if (!select.contains(event.target)) setOpen(false); });
    new ResizeObserver(updateTags).observe(control);
    document.fonts.ready.then(updateTags);
    setOpen(false);
    updateTags();
  });
}

function initCarColors() {
  document.querySelectorAll('.product-card--model, [data-car-colors]').forEach(card => {
    const buttons = [...card.querySelectorAll('[data-car-color]')];
    buttons.forEach(button => {
      button.addEventListener('click', () => {
        buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      });
    });
  });
}

function initVehicleTrims() {
  document.querySelectorAll('.vehicle-trim__toggle').forEach(toggle => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    if (!panel) return;

    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') !== 'true';
      toggle.setAttribute('aria-expanded', String(expanded));
      panel.inert = !expanded;
    });
  });
}

function initCountdowns() {
  const timers = [...document.querySelectorAll('[data-countdown-seconds]')];
  if (!timers.length) return;

  const duration = Number(timers[0].dataset.countdownSeconds);
  const cycle = duration * 1000;
  if (!Number.isInteger(duration) || !Number.isSafeInteger(cycle) || cycle <= 0) return;

  const displays = timers.map(timer => ({
    values: timer.querySelectorAll('[data-countdown-value]'),
    arcs: timer.querySelectorAll('.promotion__arc')
  }));
  const plural = new Intl.PluralRules('ru');
  const units = [
    { seconds: 86400, scale: Math.ceil(duration / 86400), forms: { one: 'день', few: 'дня', many: 'дней' } },
    { seconds: 3600, scale: 24, forms: { one: 'час', few: 'часа', many: 'часов' } },
    { seconds: 60, scale: 60, forms: { one: 'минута', few: 'минуты', many: 'минут' } },
    { seconds: 1, scale: 60, forms: { one: 'секунда', few: 'секунды', many: 'секунд' } }
  ];

  const storageKey = `geely:promotion-start:${duration}`;
  const validStart = value => Number.isSafeInteger(value) && value > 0;
  let startedAt = Date.now();
  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (validStart(saved)) startedAt = saved;
    else localStorage.setItem(storageKey, String(startedAt));
  } catch {
    // Keep counting for this page when browser storage is unavailable.
  }

  let timeout;
  function update() {
    clearTimeout(timeout);
    const elapsed = Math.max(0, Date.now() - startedAt);
    const remaining = cycle - (elapsed % cycle);
    let seconds = Math.ceil(remaining / 1000);
    units.forEach((unit, index) => {
      const count = Math.floor(seconds / unit.seconds);
      seconds %= unit.seconds;
      displays.forEach(({ values, arcs }) => {
        const value = values[index];
        value.textContent = String(count).padStart(2, '0');
        value.nextElementSibling.textContent = unit.forms[plural.select(count)];
        const arc = arcs[index];
        if (arc) {
          arc.style.setProperty('--ring-offset', String(100 * (1 - count / unit.scale)));
        }
      });
    });
    timeout = setTimeout(update, remaining % 1000 || 1000);
  }

  window.addEventListener('storage', event => {
    const saved = Number(event.newValue);
    if (event.key !== storageKey || !validStart(saved)) return;
    startedAt = saved;
    update();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  update();
}


document.addEventListener('click', event => {
  if (event.target.closest('[data-placeholder-link]')) event.preventDefault();
});
document.querySelectorAll('form').forEach(form => {
  form.addEventListener('submit', event => event.preventDefault());
});
initHeader();
initRequestAnchors();
initProductSpecs();
initNumberRanges();
initModelSelects();
initCarColors();
initVehicleTrims();
initCountdowns();
const catalogDesktop = window.matchMedia('(min-width: 768px)');
let catalogSlider;
function updateCatalogLayout() {
  if (!document.querySelector('.catalog__slider')) return;
  if (catalogDesktop.matches && !catalogSlider) {
    catalogSlider = new Swiper('.catalog__slider', {
      slidesPerView: 2,
      spaceBetween: 18,
      breakpoints: { 1000: { slidesPerView: 3 } }
    });
  } else if (!catalogDesktop.matches && catalogSlider) {
    catalogSlider.destroy(true, true);
    catalogSlider = null;
  }
}
catalogDesktop.addEventListener('change', updateCatalogLayout);
updateCatalogLayout();
initPhoneMasks();

initCreditCalculator();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
initPromotionAnimation(reducedMotion);
const marquee = document.querySelector('.benefits') ? new Swiper('.benefits', {
  slidesPerView: 'auto',
  spaceBetween: 22,
  loop: true,
  speed: 9000,
  allowTouchMove: false,
  autoplay: reducedMotion.matches ? false : { delay: 0, disableOnInteraction: false },
  a11y: { enabled: false }
}) : null;
reducedMotion.addEventListener('change', event => {
  if (!marquee) return;
  if (event.matches) marquee.autoplay.stop();
  else marquee.autoplay.start();
});
