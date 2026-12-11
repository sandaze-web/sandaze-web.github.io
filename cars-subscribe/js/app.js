{
  const header = document.querySelector('.header');
  const menuToggle = header?.querySelector('.header__toggle');
  const menuPanel = header?.querySelector('.header__menu');

  if (menuToggle && menuPanel) {
    const mobileMenu = matchMedia('(max-width: 980px)');

    function setMenuOpen(open, restoreFocus = false) {
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      menuPanel.classList.toggle('header__menu--open', open);
      menuPanel.inert = mobileMenu.matches && !open;
      if (restoreFocus) menuToggle.focus();
    }

    setMenuOpen(false);
    mobileMenu.addEventListener('change', () => setMenuOpen(false));

    menuToggle.addEventListener('click', () => {
      setMenuOpen(menuToggle.getAttribute('aria-expanded') === 'false');
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false, true);
      }
    });

    document.addEventListener('click', event => {
      if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
      if (!header.contains(event.target) || event.target.closest('.header__menu a, .header__menu button')) {
        setMenuOpen(false, menuPanel.contains(document.activeElement));
      }
    });
  }
}

{
  const quiz = document.querySelector('[data-quiz]');

  if (quiz) {
    const panels = Array.from(quiz.querySelectorAll('.quiz__panel'));
    const status = quiz.querySelector('[data-quiz-status]');
    const progress = quiz.querySelector('[role="progressbar"]');
    const heading = document.getElementById('quote-title');
    const contactInputs = quiz.querySelectorAll('.quiz__panel--contact input');
    let currentStep = 0;

    function showStep(index, focus = false) {
      currentStep = index;
      panels.forEach((panel, position) => {
        panel.hidden = position !== index;
        panel.inert = panel.hidden;
      });
      contactInputs.forEach(input => { input.disabled = index !== panels.length - 1; });

      status.textContent = `Шаг ${index + 1} из ${panels.length}`;
      progress.setAttribute('aria-valuenow', index);
      progress.style.setProperty('--quiz-progress', index / panels.length);
      if (focus) panels[index].querySelector('legend').focus({ preventScroll: true });
    }

    showStep(0);

    quiz.addEventListener('change', event => {
      if (event.target.type === 'radio') {
        event.target.closest('.quiz__panel').querySelector('[data-quiz-next]').disabled = false;
      }
    });

    quiz.addEventListener('click', event => {
      if (!panels[currentStep].contains(event.target)) return;
      const next = event.target.closest('[data-quiz-next]:enabled');
      if (next && currentStep < panels.length - 1) showStep(currentStep + 1, true);
      if (event.target.closest('[data-quiz-back]') && currentStep > 0) showStep(currentStep - 1, true);
    });

    document.querySelectorAll('[data-quiz-jump]').forEach(button => {
      button.addEventListener('click', () => {
        heading.focus({ preventScroll: true });
        heading.scrollIntoView({
          block: 'start',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
        });
      });
    });
  }
}

function updateFieldError(input, showError = false) {
  const field = input.closest('.field');
  if (!field) return;

  const invalid = !input.validity.valid && (showError || input.getAttribute('aria-invalid') === 'true');
  if (invalid) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }

  const error = field.querySelector('.field__error');
  const message = invalid ? (input.validity.valueMissing ? 'Заполните поле.' : input.validationMessage) : '';
  if (error.textContent !== message) error.textContent = message;
}

document.querySelectorAll('.field').forEach(field => {
  const input = field.querySelector('.field__input');
  const clear = field.querySelector('.field__clear');

  field.addEventListener('focusout', event => {
    if (!field.contains(event.relatedTarget) && (input.value || input.getAttribute('aria-invalid') === 'true')) {
      updateFieldError(input, true);
    }
  });

  input.addEventListener('input', () => updateFieldError(input));

  input.addEventListener('invalid', event => {
    event.preventDefault();
    updateFieldError(input, true);
    if (input.form?.querySelector('input:invalid, select:invalid, textarea:invalid') === input) {
      input.focus();
    }
  });

  clear.addEventListener('click', () => {
    input.removeAttribute('aria-invalid');
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus({ preventScroll: true });
  });
});

{
  const phoneMask = '+7 (999) 999-99-99';
  const emptyMask = '+7 (___) ___-__-__';
  const firstSlot = 4;
  const slotPositions = [4, 5, 6, 9, 10, 11, 13, 14, 16, 17];

  function digitsOnly(value) {
    return value.replace(/\D/g, '');
  }

  function normalizeNumber(value, initialDigit = false) {
    const digits = digitsOnly(value);
    const hasPrefix = /^[78]/.test(digits) &&
      (digits.length === 11 || (initialDigit && digits.length === 1) || /^\s*\+7/.test(value));

    return (hasPrefix ? digits.slice(1) : digits).slice(0, 10);
  }

  document.querySelectorAll('input[type="tel"]').forEach(field => {
    const maskedField = window.jQuery(field);
    let active = false;
    let prefixOnly = false;

    function updateValidity(showError = false) {
      const length = active ? (maskedField.mask() || '').length : 0;
      const incomplete = active && length !== 10;
      field.setCustomValidity(incomplete ? 'Введите номер телефона полностью.' : '');
      updateFieldError(field, showError && incomplete);
    }

    function setNumber(digits) {
      field.value = `+7 (${digits}`;
      maskedField.mask(phoneMask, { autoclear: false, completed: () => updateValidity() });
      active = true;
      prefixOnly = digits.length === 0;
      if (prefixOnly) field.value = emptyMask;
      if (document.activeElement === field) {
        const caret = slotPositions[digits.length] ?? field.value.length;
        field.setSelectionRange(caret, caret);
      }
      updateValidity();
    }

    function clearNumber() {
      maskedField.unmask();
      field.value = '';
      active = false;
      prefixOnly = false;
    }

    function resetIfEmpty(deleting = false) {
      if (!active) return;

      if ((maskedField.mask() || '').length) {
        prefixOnly = false;
      } else if (!prefixOnly || deleting) {
        clearNumber();
      }
      updateValidity();
    }

    if (digitsOnly(field.value)) setNumber(normalizeNumber(field.value));

    field.addEventListener('beforeinput', event => {
      if (active || !event.cancelable || event.inputType !== 'insertText') return;
      if (!event.data || !digitsOnly(event.data)) {
        event.preventDefault();
        return;
      }
      event.preventDefault();
      setNumber(normalizeNumber(event.data, true));
    });

    field.addEventListener('input', event => {
      if (active && !field.value) {
        clearNumber();
        updateValidity();
        return;
      }

      if (!active) {
        if (digitsOnly(field.value)) setNumber(normalizeNumber(field.value, true));
        else field.value = '';
        return;
      }

      // Masked Input updates its buffer asynchronously for native input and IME events.
      const deleting = event.inputType?.startsWith('delete');
      setTimeout(() => resetIfEmpty(deleting), 0);
    });

    field.addEventListener('paste', event => {
      const value = event.clipboardData?.getData('text') || '';
      const digits = digitsOnly(value);
      const replacing = field.selectionStart <= firstSlot && field.selectionEnd === field.value.length;
      if (digits && (!active || replacing || digits.length >= 10)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setNumber(normalizeNumber(value));
      }
    }, true);

    field.addEventListener('keyup', event => {
      if (event.key === 'Backspace' || event.key === 'Delete') {
        resetIfEmpty(true);
      } else {
        updateValidity();
      }
    });

    field.addEventListener('blur', () => {
      if (active && prefixOnly && !(maskedField.mask() || '').length) {
        // The plugin clears an all-placeholder buffer on blur. Retain the entered prefix.
        setTimeout(() => {
          if (active && prefixOnly && document.activeElement !== field) field.value = emptyMask;
        }, 0);
      }
      updateValidity(true);
    });

    field.addEventListener('focus', () => {
      if (active && prefixOnly) {
        // Focus formatting runs on the plugin's timer, so restore the national entry position.
        setTimeout(() => {
          if (active && prefixOnly && document.activeElement === field) {
            field.value = emptyMask;
            field.setSelectionRange(firstSlot, firstSlot);
          }
        }, 12);
      }
    });
  });
}

{
  const carousel = document.querySelector('[data-brands-carousel]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  if (carousel) {
    let slider;

    function initBrandsCarousel() {
      slider?.destroy(true, true);
      const animate = !reducedMotion.matches;
      slider = new Swiper(carousel, {
        slidesPerView: 'auto',
        initialSlide: 2,
        loop: animate,
        allowTouchMove: !animate,
        speed: animate ? 1500 : 0,
        spaceBetween: 28.696,
        autoplay: animate ? { delay: 0, disableOnInteraction: false } : false,
        breakpoints: { 481: { spaceBetween: 0, speed: animate ? 2700 : 0 } },
        a11y: { enabled: false }
      });
    }

    initBrandsCarousel();
    reducedMotion.addEventListener('change', initBrandsCarousel);
  }
}

document.querySelectorAll('[data-catalog-chips]').forEach(group => {
  const allChip = group.querySelector('[data-catalog-clear]');
  const selectedFilter = 'button[aria-pressed="true"]:not([data-catalog-clear])';

  group.addEventListener('click', event => {
    const chip = event.target.closest('button[aria-pressed]');
    if (!chip) return;

    if (chip === allChip) {
      group.querySelectorAll(selectedFilter).forEach(selected => {
        selected.setAttribute('aria-pressed', 'false');
      });
    } else {
      chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'false');
    }

    allChip.setAttribute('aria-pressed', !group.querySelector(selectedFilter));
  });
});

{
  const vehicle = document.querySelector('.vehicle');

  if (vehicle) {
    const swatches = vehicle.querySelectorAll('.vehicle__swatch');
    const colorName = vehicle.querySelector('.vehicle__color span');

    swatches.forEach(swatch => {
      swatch.addEventListener('click', () => {
        swatches.forEach(option => option.setAttribute('aria-pressed', option === swatch));
        colorName.textContent = swatch.textContent.trim();
      });
    });

    const engines = vehicle.querySelectorAll('[data-engine]');
    const trims = [...vehicle.querySelectorAll('[data-engines]')];
    const drive = vehicle.querySelector('.equipment__drive');
    const toggle = drive.querySelector('.equipment__toggle');
    const specs = drive.querySelector('.equipment__specs');
    const empty = vehicle.querySelector('.equipment__empty');
    const emptyTitle = empty.querySelector('.equipment__empty-title');
    const trimName = emptyTitle.querySelector('span');
    const mobile = window.matchMedia('(max-width: 480px)');
    let expanded = false;

    function syncSpecs() {
      toggle.setAttribute('aria-expanded', expanded);
      specs.inert = mobile.matches && !expanded;
    }

    function selectTrim(trim, engine) {
      trims.forEach(option => option.setAttribute('aria-pressed', option === trim));
      drive.hidden = trim !== trims[0];
      empty.hidden = !drive.hidden;
      emptyTitle.hidden = engine === '150';
      trimName.textContent = trim.textContent.trim();
      expanded = false;
      syncSpecs();
    }

    engines.forEach(engine => {
      engine.addEventListener('click', () => {
        if (engine.getAttribute('aria-pressed') === 'true') return;

        engines.forEach(option => option.setAttribute('aria-pressed', option === engine));
        trims.forEach(trim => {
          trim.hidden = !trim.dataset.engines.split(' ').includes(engine.dataset.engine);
        });
        selectTrim(trims.find(trim => !trim.hidden), engine.dataset.engine);
      });
    });

    trims.forEach(trim => {
      trim.addEventListener('click', () => {
        if (trim.getAttribute('aria-pressed') === 'true') return;
        const engine = vehicle.querySelector('[data-engine][aria-pressed="true"]');
        selectTrim(trim, engine.dataset.engine);
      });
    });

    syncSpecs();
    specs.dataset.collapsible = '';
    mobile.addEventListener('change', syncSpecs);
    toggle.addEventListener('click', () => {
      expanded = !expanded;
      syncSpecs();
    });

    const aboutToggle = document.querySelector('.subscription-steps__about-toggle');
    aboutToggle.hidden = false;
    aboutToggle.addEventListener('click', () => {
      const expanded = aboutToggle.getAttribute('aria-expanded') === 'true';
      aboutToggle.setAttribute('aria-expanded', !expanded);
      aboutToggle.setAttribute('aria-label', expanded ? 'Развернуть текст о компании' : 'Свернуть текст о компании');
    });
  }
}

{
  const carousel = document.querySelector('[data-subscription-carousel]');
  const picks = document.querySelector('[data-popular-picks]');

  if ((carousel || picks) && typeof Swiper === 'function') {
    const mobile = matchMedia('(max-width: 480px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const speed = reducedMotion.matches ? 0 : 280;

    const cars = carousel && new Swiper(carousel.querySelector('.swiper'), {
      slidesPerView: 'auto',
      spaceBetween: 8,
      speed,
      navigation: {
        prevEl: carousel.querySelector('.subscription-carousel__previous'),
        nextEl: carousel.querySelector('.subscription-carousel__next')
      },
      a11y: { prevSlideMessage: 'Предыдущий автомобиль', nextSlideMessage: 'Следующий автомобиль' },
      breakpoints: { 481: { spaceBetween: 16 } }
    });

    let popular;
    function syncPopular() {
      if (mobile.matches) {
        popular = new Swiper(picks, {
          slidesPerView: 2,
          spaceBetween: 8,
          speed: reducedMotion.matches ? 0 : 280
        });
      } else {
        popular?.destroy(true, true);
        popular = undefined;
      }
    }

    if (picks) {
      syncPopular();
      mobile.addEventListener('change', syncPopular);
    }

    reducedMotion.addEventListener('change', () => {
      const speed = reducedMotion.matches ? 0 : 280;
      if (cars) cars.params.speed = speed;
      if (popular) popular.params.speed = speed;
    });
  }
}

{
  const faq = document.querySelector('[data-faq]');

  if (faq) {
    let activeQuestion = faq.querySelector('.faq__toggle[aria-expanded="true"]');

    function setQuestion(question, expanded) {
      question.setAttribute('aria-expanded', expanded);
      document.getElementById(question.getAttribute('aria-controls')).inert = !expanded;
    }

    faq.addEventListener('click', event => {
      const question = event.target.closest('.faq__toggle');
      if (!question) return;

      const expand = question !== activeQuestion;
      if (activeQuestion) setQuestion(activeQuestion, false);
      if (expand) setQuestion(question, true);
      activeQuestion = expand ? question : null;
    });
  }
}

{
  const dialog = document.getElementById('callback-dialog');

  if (dialog) {
    const root = document.documentElement;
    const closeButton = dialog.querySelector('.callback-dialog__close');
    const vehiclePreview = dialog.querySelector('.callback-dialog__vehicle');
    let opener;
    let transitionVersion = 0;
    let pressedBackdrop = false;

    function showVehicleOverview(button) {
      const card = button.dataset.callbackOpen === 'card';
      const vehicle = card ? button.closest('.car-card')
        : button.dataset.callbackOpen === 'vehicle' ? button.closest('.vehicle') : null;
      const model = dialog.querySelector('[data-callback-model]');
      const description = dialog.querySelector('#callback-dialog-description');
      const price = dialog.querySelector('#dialog-vehicle-price');
      const badge = dialog.querySelector('[data-callback-availability]');

      dialog.classList.toggle('callback-dialog--vehicle', Boolean(vehicle));
      dialog.querySelector('[data-callback-generic-title]').hidden = Boolean(vehicle);
      dialog.querySelector('.callback-dialog__media').hidden = Boolean(vehicle);
      vehiclePreview.hidden = !vehicle;
      description.hidden = Boolean(vehicle);
      model.hidden = !vehicle;
      dialog.setAttribute('aria-describedby', vehicle ? price.id : description.id);
      if (!vehicle) return;

      const sourcePhoto = vehicle.querySelector(card ? '.car-card__media img' : '[data-vehicle-photo]');
      const photoSlot = vehiclePreview.querySelector('.callback-dialog__vehicle-photo');
      const photoUrl = sourcePhoto?.currentSrc || sourcePhoto?.getAttribute('src');
      if (photoUrl) {
        const photo = sourcePhoto.cloneNode();
        photo.src = photoUrl;
        photo.removeAttribute('srcset');
        photo.removeAttribute('sizes');
        photo.removeAttribute('data-vehicle-photo');
        photo.loading = 'eager';
        photoSlot.replaceChildren(photo);
      } else {
        photoSlot.replaceChildren();
      }

      model.textContent = vehicle.querySelector(card ? '.car-card__title' : '[data-vehicle-model]').textContent.trim();
      price.textContent = vehicle.querySelector(card ? '.car-card__price' : '[data-vehicle-price]').textContent.trim();
      badge.textContent = vehicle.querySelector(card ? '.car-card__badge:not([hidden])' : '[data-vehicle-availability]:not([hidden])')?.textContent.trim() || '';
      badge.hidden = !badge.textContent;
    }

    function openDialog(button) {
      if (dialog.hasAttribute('data-visible')) return;

      transitionVersion++;
      opener = button;
      pressedBackdrop = false;
      showVehicleOverview(button);
      if (!dialog.open) {
        root.style.setProperty('--callback-scrollbar-gap', `${window.innerWidth - root.clientWidth}px`);
        dialog.showModal();
      }
      dialog.setAttribute('data-visible', '');
    }

    async function closeDialog() {
      if (!dialog.hasAttribute('data-visible')) return;

      const version = ++transitionVersion;
      dialog.removeAttribute('data-visible');
      await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
      if (transitionVersion !== version) return;

      dialog.close();
      root.style.removeProperty('--callback-scrollbar-gap');
      const focusTarget = opener?.closest('[inert]')?.closest('.header')?.querySelector('.header__toggle') || opener;
      if (focusTarget?.getClientRects().length) focusTarget.focus({ preventScroll: true });
    }

    function isBackdrop(event) {
      if (event.target !== dialog) return false;
      const { left, right, top, bottom } = dialog.getBoundingClientRect();
      return event.clientX < left || event.clientX >= right || event.clientY < top || event.clientY >= bottom;
    }

    document.addEventListener('click', event => {
      const button = event.target.closest('[data-callback-open]');
      if (button) openDialog(button);
    });

    closeButton.addEventListener('click', closeDialog);
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      closeDialog();
    });
    dialog.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
      }
    });
    dialog.addEventListener('pointerdown', event => { pressedBackdrop = isBackdrop(event); });
    dialog.addEventListener('click', event => {
      if (pressedBackdrop && isBackdrop(event)) closeDialog();
      pressedBackdrop = false;
    });
  }
}


document.querySelectorAll('[data-local-form]').forEach(form => {
  form.addEventListener('submit', event => event.preventDefault());
});
