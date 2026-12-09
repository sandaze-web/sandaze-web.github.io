function initPhoneMasks() {
  const pattern = String.raw`\+7 \([0-9]{3}\) [0-9]{3}-[0-9]{2}-[0-9]{2}`;

  document.querySelectorAll('input[type="tel"]').forEach((input) => {
    const field = window.jQuery(input);
    let active = false;
    input.pattern = pattern;
    input.title = 'Введите номер полностью в формате +7 (999) 999-99-99';

    function format(digits, start = 0, end = input.value.length) {
      if (!active) {
        field.mask('+7 (999) 999-99-99', { autoclear: false });
        active = true;
        input.value = '+7 (';
        start = end = 4;
      }

      input.setRangeText(digits, start, end, 'end');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }

    function resetIfEmpty() {
      if (active && !input.value.slice(2).match(/\d/)) {
        field.unmask();
        active = false;
        input.value = '';
      }
    }

    input.addEventListener('beforeinput', (event) => {
      if (!active && event.inputType === 'insertText' && /^\d$/.test(event.data ?? '')) {
        event.preventDefault();
        format(/^[78]$/.test(event.data) ? '' : event.data);
      }
    });

    input.addEventListener('paste', (event) => {
      const pasted = event.clipboardData.getData('text');
      const digits = pasted.replace(/\D/g, '');
      if (!digits) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      const wholeNumber = !active ||
        (input.selectionStart <= 4 && input.selectionEnd === input.value.length) ||
        digits.length >= 10;
      const national = digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits;

      if (wholeNumber) {
        format(national.slice(0, 10), 4, input.value.length);
      } else {
        format(digits, Math.max(4, input.selectionStart), Math.max(4, input.selectionEnd));
      }
    });

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' || event.key === 'Delete' || event.keyCode === 8 || event.keyCode === 46) {
        setTimeout(resetIfEmpty, 0);
      }
    });

    input.addEventListener('input', (event) => {
      if (event.inputType?.startsWith('delete')) setTimeout(resetIfEmpty, 0);
    });

    if (input.value) {
      field.mask('+7 (999) 999-99-99', { autoclear: false });
      active = true;
    }
  });
}

function initCreditCalculator() {
  const panel = document.querySelector('.credit__panel');
  const price = panel.querySelector('#credit-price');
  const deposit = panel.querySelector('#credit-deposit');
  const priceOutput = panel.querySelector('output[for="credit-price"]');
  const depositOutput = panel.querySelector('output[for="credit-deposit"]');
  const depositAmount = panel.querySelector('.credit__deposit-amount');
  const payment = panel.querySelector('.credit__payment');
  const monthlyRate = Number(panel.querySelector('.credit__rate').value) / 1200;
  const rubles = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  });

  function update() {
    const value = price.valueAsNumber;
    const percent = deposit.valueAsNumber;
    const downPayment = value * percent / 100;
    const months = Number(panel.querySelector('input[name="credit-term"]:checked').value) * 12;
    const monthlyPayment = (value - downPayment) * monthlyRate / (1 - (1 + monthlyRate) ** -months);

    priceOutput.value = rubles.format(value);
    depositAmount.value = rubles.format(downPayment);
    depositOutput.value = `${percent}%`;
    payment.value = rubles.format(monthlyPayment);

    for (const input of [price, deposit]) {
      const progress = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
      input.style.setProperty('--range-progress', `${progress * 100}%`);
    }
  }

  panel.addEventListener('input', update);
  update();
}

function initServiceStrip() {
  const strip = document.querySelector('.service-strip');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pixelsPerSecond = 72;
  let swiper;
  let frame;

  function hideDuplicateControls(instance) {
    const duplicates = instance.$wrapperEl.find('.swiper-slide-duplicate');
    duplicates.attr('aria-hidden', 'true');
    duplicates.find('button').attr('tabindex', '-1');
  }

  function updateMotion() {
    if (reducedMotion.matches) {
      cancelAnimationFrame(frame);
      swiper?.destroy(true, true);
      swiper = null;
      return;
    }

    swiper = new Swiper(strip, {
      slidesPerView: 'auto',
      loop: true,
      allowTouchMove: false,
      a11y: { enabled: false },
      spaceBetween: 24,
      breakpoints: { 768: { spaceBetween: 40 } },
      on: {
        init: hideDuplicateControls,
        breakpoint: hideDuplicateControls,
      },
    });

    let startedAt;
    function move(now) {
      startedAt ??= now;
      const first = swiper.slidesGrid[swiper.loopedSlides];
      const nextCycle = swiper.slidesGrid[swiper.loopedSlides * 2];
      const distance = (now - startedAt) * pixelsPerSecond / 1000;
      // The trailing clones repeat the same track, so wrapping is invisible.
      swiper.setTranslate(-first - distance % (nextCycle - first));
      frame = requestAnimationFrame(move);
    }

    frame = requestAnimationFrame(move);
  }

  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();
}

function initCatalogFilters() {
  initModelPicker();
  initTrimPickers();

  document.querySelectorAll('[data-catalog-range]').forEach((group) => {
    const fields = [...group.querySelectorAll('input')];
    const feedback = group.querySelector('.offers-catalog__error');

    function validate() {
      const values = fields.map((field) => {
        const digits = field.value.replace(/\s/g, '');
        if (!digits) return null;
        return /^\d+$/.test(digits) ? Number(digits) : NaN;
      });
      const invalid = values.map((value) => value !== null && !Number.isSafeInteger(value));
      const [from, to] = values;
      const reversed = from !== null && to !== null && !invalid.includes(true) && from > to;
      const message = reversed
        ? 'Значение «от» должно быть меньше или равно значению «до».'
        : invalid.includes(true) ? 'Введите целое число.' : '';

      fields.forEach((field, index) => {
        const isInvalid = reversed || invalid[index];
        field.setCustomValidity(isInvalid ? message : '');
        field.setAttribute('aria-invalid', String(isInvalid));
      });
      fields[0].list?.querySelectorAll('option').forEach((option) => {
        option.disabled = to !== null && !invalid[1] && Number(option.value) > to;
      });
      fields[1].list?.querySelectorAll('option').forEach((option) => {
        option.disabled = from !== null && !invalid[0] && Number(option.value) < from;
      });
      feedback.textContent = message;
    }

    group.addEventListener('focusout', validate);
    group.addEventListener('change', validate);
    group.addEventListener('input', () => {
      if (feedback.textContent) validate();
    });
  });
}

function initTrimPickers() {
  document.querySelectorAll('.trim-picker').forEach((picker) => {
    const card = picker.closest('.offer-card');
    const toggle = picker.querySelector('.trim-picker__toggle');
    const panel = picker.querySelector('.trim-picker__panel');
    const options = [...panel.querySelectorAll('[data-trim-option]')];
    const values = card.querySelectorAll('[data-trim-value]');

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      panel.inert = !open;
    }

    toggle.addEventListener('click', () => setOpen(panel.inert));

    options.forEach((option) => {
      option.addEventListener('click', () => {
        options.forEach((item) => item.setAttribute('aria-pressed', String(item === option)));
        values.forEach((value) => { value.hidden = value.dataset.trimValue !== option.dataset.trimOption; });
        setOpen(false);
        toggle.focus();
      });
    });

    picker.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !panel.inert) {
        event.preventDefault();
        setOpen(false);
        toggle.focus();
      }
      if (event.key === 'ArrowDown' && event.target === toggle) {
        event.preventDefault();
        setOpen(true);
        (panel.querySelector('[aria-pressed="true"]') ?? options[0])?.focus();
      }
    });

    picker.addEventListener('focusout', (event) => {
      if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('pointerdown', (event) => {
      if (!panel.inert && !picker.contains(event.target)) setOpen(false);
    });
  });
}

function initModelPicker() {
  const picker = document.querySelector('.model-picker');
  if (!picker) return;

  const control = picker.querySelector('.model-picker__control');
  const selection = picker.querySelector('.model-picker__selection');
  const placeholder = picker.querySelector('.model-picker__placeholder');
  const counter = picker.querySelector('.model-picker__count');
  const toggle = picker.querySelector('.model-picker__toggle');
  const panel = picker.querySelector('.model-picker__panel');
  const tags = [...picker.querySelectorAll('[data-model-tag]')];
  const options = [...panel.querySelectorAll('input[type="checkbox"]')];

  function setOpen(open) {
    picker.classList.toggle('model-picker--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    panel.inert = !open;
  }

  function updateSelection() {
    const checked = options.filter((option) => option.checked);
    const selected = tags.filter((tag) => checked.some((option) => option.value === tag.dataset.modelTag));
    placeholder.hidden = checked.length > 0;
    counter.hidden = true;
    tags.forEach((tag) => { tag.hidden = !selected.includes(tag); });

    const gap = parseFloat(getComputedStyle(selection).columnGap);
    const usedWidths = [0];
    selected.forEach((tag, index) => {
      usedWidths.push(usedWidths[index] + tag.getBoundingClientRect().width + (index ? gap : 0));
    });

    if (usedWidths.at(-1) > selection.clientWidth) {
      let visible = selected.length;
      counter.hidden = false;
      do {
        visible--;
        counter.textContent = `+${selected.length - visible}`;
      } while (visible > 0 && usedWidths[visible] + gap + counter.getBoundingClientRect().width > selection.clientWidth);
      selected.slice(visible).forEach((tag) => { tag.hidden = true; });
    }

    const names = checked.map((option) => option.labels[0].textContent.trim());
    toggle.setAttribute('aria-label', names.length ? `Модели — ${names.join(', ')}` : 'Модель');
  }

  control.addEventListener('click', (event) => {
    const remove = event.target.closest('.model-picker__remove');
    if (remove) {
      const value = remove.closest('[data-model-tag]').dataset.modelTag;
      const option = options.find((item) => item.value === value);
      option.checked = false;
      option.dispatchEvent(new Event('change', { bubbles: true }));
      toggle.focus();
      return;
    }

    setOpen(panel.inert);
    toggle.focus();
  });

  picker.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !panel.inert) {
      event.preventDefault();
      setOpen(false);
      toggle.focus();
    }
    if (event.key === 'ArrowDown' && event.target === toggle) {
      event.preventDefault();
      setOpen(true);
      options[0]?.focus();
    }
  });

  picker.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', (event) => {
    if (!picker.contains(event.target)) setOpen(false);
  });
  panel.addEventListener('change', updateSelection);
  new ResizeObserver(updateSelection).observe(selection);
  document.fonts.ready.then(updateSelection);
  updateSelection();
}

function initCarDetail() {
  const car = document.querySelector('.car-detail');
  if (!car) return;

  const swatches = car.querySelector('.car-detail__swatches');
  if (swatches) {
    const colorName = car.querySelector('.car-detail__color-name');
    const updateColor = () => {
      const selected = swatches.querySelector('input:checked');
      if (selected) colorName.textContent = selected.getAttribute('aria-label');
    };

    swatches.addEventListener('change', updateColor);
    updateColor();
  }

  car.querySelectorAll('[data-countdown-seconds]').forEach(initCarCountdown);

  document.querySelectorAll('.equipment-trim__toggle').forEach((toggle) => {
    const panel = document.getElementById(toggle.getAttribute('aria-controls'));
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      panel.inert = expanded;
    });
  });

  initCarInformationTabs();
}

function initCarInformationTabs() {
  const list = document.querySelector('.car-information__tabs');
  const tabs = Array.from(list.querySelectorAll('.car-information__tab'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

  function activate(activeIndex) {
    tabs.forEach((tab, index) => {
      const active = index === activeIndex;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[index].hidden = !active;
    });
  }

  list.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
    tab.addEventListener('click', () => activate(index));
    tab.addEventListener('keydown', (event) => {
      let nextIndex;
      switch (event.key) {
        case 'ArrowLeft':
          nextIndex = (index - 1 + tabs.length) % tabs.length;
          break;
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      activate(nextIndex);
      tabs[nextIndex].focus();
    });
  });

  const overviewLink = document.querySelector('.catalog-promos__card--advantages[href="#car-overview"]');
  const overviewIndex = panels.findIndex((panel) => panel.id === 'car-overview');
  const overview = panels[overviewIndex];

  overviewLink?.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    activate(overviewIndex);
  });

  window.addEventListener('hashchange', () => {
    if (window.location.hash === '#car-overview' && overview.hidden) {
      activate(overviewIndex);
      overview.scrollIntoView();
    }
  });

  activate(window.location.hash === '#car-overview' ? overviewIndex : 0);
}

function initCarCountdown(countdown) {
  const duration = Number(countdown.dataset.countdownSeconds);
  if (!Number.isSafeInteger(duration) || duration <= 0) return;

  const start = Date.now();
  const plural = new Intl.PluralRules('ru');
  const units = [
    { name: 'days', seconds: 86400, forms: { one: 'день', few: 'дня', many: 'дней' } },
    { name: 'hours', seconds: 3600, forms: { one: 'час', few: 'часа', many: 'часов' } },
    { name: 'minutes', seconds: 60, forms: { one: 'минута', few: 'минуты', many: 'минут' } },
    { name: 'seconds', seconds: 1, forms: { one: 'секунда', few: 'секунды', many: 'секунд' } },
  ].map((unit) => {
    const number = countdown.querySelector(`[data-countdown-part="${unit.name}"]`);
    return { ...unit, number, label: number.nextElementSibling };
  });

  function render() {
    const elapsed = Math.max(0, Math.floor((Date.now() - start) / 1000));
    // Один такт показывает 00, после чего запускается полный цикл.
    let remaining = duration - elapsed % (duration + 1);

    units.forEach(({ seconds, number, label, forms }) => {
      const value = Math.floor(remaining / seconds);
      remaining %= seconds;
      const digits = String(value).padStart(2, '0');
      if (number.textContent === digits) return;

      number.textContent = digits;
      label.textContent = forms[plural.select(value)];
    });
  }

  render();
  window.setInterval(render, 1000);
  document.addEventListener('visibilitychange', render);
}

document.addEventListener('DOMContentLoaded', () => {
  initPhoneMasks();

  const header = document.querySelector('.header');
  const menuToggle = header.querySelector('.header__toggle');
  const menu = header.querySelector('.header__menu');
  const menuLogo = header.querySelector('.header__logo');
  const menuViewport = window.matchMedia('(max-width: 1099px)');

  function setMenu(open, restoreFocus = false) {
    header.classList.toggle('header--open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    menu.inert = menuViewport.matches && !open;

    if (restoreFocus) menuToggle.focus();
  }

  menuToggle.addEventListener('click', () => {
    setMenu(menuToggle.getAttribute('aria-expanded') === 'false');
  });
  menuLogo.addEventListener('click', () => setMenu(false));
  header.querySelector('.header__backdrop').addEventListener('click', () => setMenu(false, true));
  menuViewport.addEventListener('change', () => setMenu(false));
  setMenu(false);

  header.addEventListener('keydown', (event) => {
    if (menuToggle.getAttribute('aria-expanded') !== 'true') return;

    if (event.key === 'Escape') {
      event.preventDefault();
      setMenu(false, true);
    }

    if (event.key !== 'Tab') return;
    const links = [...menu.querySelectorAll('a, button')].filter((link) => link.getClientRects().length);
    const last = links.at(-1);
    if (event.shiftKey && document.activeElement === menuLogo) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      menuLogo.focus();
    }
  });

  menu.addEventListener('click', (event) => {
    if (menuViewport.matches && event.target.closest('a, [data-contact]')) setMenu(false, true);
  });

  const dialog = document.querySelector('.contact-dialog');
  let dialogTrigger;

  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-contact]');
    if (!button || dialog.open) return;

    dialogTrigger = button;
    dialog.showModal();
  });

  dialog.addEventListener('close', () => {
    if (header.contains(dialogTrigger) && menuToggle.getClientRects().length) {
      menuToggle.focus();
    } else {
      dialogTrigger?.focus();
    }
  });

  dialog.querySelector('.contact-dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      dialog.close();
    }
  });

  document.querySelectorAll('.lead-form').forEach((form) => {
    form.addEventListener('submit', (event) => event.preventDefault());
  });

  function select(buttons, selected) {
    buttons.forEach((button) => button.setAttribute('aria-pressed', String(button === selected)));
  }

  const modelTabs = document.querySelectorAll('[data-model]');
  const models = document.querySelectorAll('.model-panel');

  modelTabs.forEach((button) => {
    button.addEventListener('click', () => {
      select(modelTabs, button);
      const model = button.dataset.model;
      models.forEach((panel) => { panel.hidden = model !== 'all' && panel.id !== model; });
    });
  });

  document.querySelectorAll('.model-panel__trims').forEach((group) => {
    const trims = group.querySelectorAll('.trim');
    const panels = [...trims].map((trim) => document.getElementById(trim.getAttribute('aria-controls')));

    trims.forEach((trim, index) => {
      trim.addEventListener('click', () => {
        select(trims, trim);
        panels.forEach((panel, panelIndex) => { panel.hidden = panelIndex !== index; });
      });
    });
  });

  initCreditCalculator();
  initCatalogFilters();
  initCarDetail();
  if (document.querySelector('.service-strip')) initServiceStrip();

  const desktop = window.matchMedia('(min-width: 768px)');
  const slider = document.querySelector('.reviews__slider');
  if (!slider) return;
  let reviews;

  function updateReviews() {
    if (desktop.matches) {
      reviews = new Swiper(slider, {
        slidesPerView: 2,
        spaceBetween: 20,
        breakpoints: { 1024: { slidesPerView: 3 } },
        watchOverflow: true,
        navigation: {
          prevEl: '.reviews__previous',
          nextEl: '.reviews__next',
        },
        pagination: {
          el: '.reviews__pagination',
          clickable: true,
        },
        a11y: {
          prevSlideMessage: 'Предыдущий отзыв',
          nextSlideMessage: 'Следующий отзыв',
          paginationBulletMessage: 'Перейти к отзыву {{index}}',
        },
      });
    } else if (reviews) {
      reviews.destroy(true, true);
      reviews = null;
    }
  }

  desktop.addEventListener('change', updateReviews);
  updateReviews();
});

