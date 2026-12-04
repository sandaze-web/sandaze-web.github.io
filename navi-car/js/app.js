const units = [
  ['days', 86400, ['день', 'дня', 'дней']],
  ['hours', 3600, ['час', 'часа', 'часов']],
  ['minutes', 60, ['минута', 'минуты', 'минут']],
  ['seconds', 1, ['секунда', 'секунды', 'секунд']]
];
const defaultCountdownDuration = '5:12:05:32'; // дни:часы:минуты:секунды

function unitLabel(value, forms) {
  const lastTwo = value % 100;
  const last = value % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return forms[2];
  if (last === 1) return forms[0];
  return last >= 2 && last <= 4 ? forms[1] : forms[2];
}

function initCountdown(element) {
  const { countdown: id, countdownDuration: duration = defaultCountdownDuration } = element.dataset;
  if (!id || !/^\d{1,4}:(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(duration)) return;

  const durationMs = duration.split(':')
    .reduce((total, value, index) => total + Number(value) * units[index][1], 0) * 1000;
  if (!durationMs) return;

  const clock = element.querySelector('[data-countdown-clock]');
  const fields = clock ? [] : units.map(([name, , labels]) => {
    const field = element.querySelector(`[data-countdown-unit="${name}"]`);
    return { labels, value: field?.querySelector('span'), unit: field?.querySelector('small') };
  });
  if (fields.some(field => !field.value || !field.unit)) return;

  const key = `academ:countdown:${id}:${duration}`;
  let startedAt = Date.now();
  try {
    const saved = Number(window.localStorage.getItem(key));
    if (Number.isSafeInteger(saved) && saved > 0 && saved <= startedAt) startedAt = saved;
    else window.localStorage.setItem(key, String(startedAt));
  } catch {
    // Continue counting in this tab if storage is unavailable.
  }

  function update() {
    const elapsed = Math.max(0, Date.now() - startedAt);
    const remaining = durationMs - elapsed % durationMs;
    let seconds = Math.ceil(remaining / 1000);

    const counts = units.map(([, size]) => {
      const count = Math.floor(seconds / size);
      seconds %= size;
      return count;
    });
    const numbers = counts.map((count, index) => String(count).padStart(index === 0 ? 1 : 2, '0'));

    if (clock) {
      const [days, ...time] = numbers;
      const prefix = counts[0] ? days + ' д. ' : '';
      const value = prefix + time.join(':');
      if (clock.textContent !== value) clock.textContent = value;
    }
    fields.forEach(({ labels, value, unit }, index) => {
      const count = counts[index];
      const number = numbers[index];
      const label = unitLabel(count, labels);
      if (value.textContent !== number) value.textContent = number;
      if (unit.textContent !== label) unit.textContent = label;
    });

    window.setTimeout(update, remaining % 1000 || 1000);
  }
  update();
}

function readCatalogNumber(input) {
  const value = input.value.replace(/\s/g, '').replace(',', '.');
  const pattern = input.inputMode === 'decimal' ? /^\d+(?:\.\d+)?$/ : /^\d+$/;
  if (!pattern.test(value)) return null;

  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function initCatalogRange(group) {
  const [from, to] = group.querySelectorAll('input');

  function updateRange(commit = false) {
    const minimum = readCatalogNumber(from);
    const maximum = readCatalogNumber(to);
    const belowMinimum = minimum !== null && maximum !== null && maximum < minimum;

    if (belowMinimum && commit) to.value = from.value;
    to.setCustomValidity(belowMinimum && !commit ? 'Значение «до» должно быть не меньше значения «от».' : '');
  }

  group.addEventListener('input', () => updateRange());
  group.addEventListener('change', () => updateRange(true));
  updateRange(true);
}

function initCatalogChoice(group) {
  const toggle = group.querySelector('[data-choice-toggle]');
  const placeholder = group.querySelector('[data-choice-placeholder]');
  const options = group.querySelector('.catalog-choice__options');
  const inputs = Array.from(options.querySelectorAll('input[type="checkbox"]'));
  const chipRow = group.querySelector('.catalog-choice__chips');
  const counter = group.querySelector('.catalog-choice__count');
  const template = document.getElementById('catalog-choice-chip-template');
  const label = toggle.getAttribute('aria-label');
  const chips = inputs.map(input => {
    const chip = template.content.firstElementChild.cloneNode(true);
    const name = input.labels[0].textContent.trim();
    chip.textContent = name;
    chip.setAttribute('aria-label', `Убрать ${name}`);
    chip.addEventListener('click', () => {
      toggle.focus();
      input.checked = false;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    chipRow.append(chip);
    return chip;
  });

  function updateSelection() {
    const focused = document.activeElement;
    const visible = chips.filter((chip, index) => {
      chip.hidden = !inputs[index].checked;
      return !chip.hidden;
    });
    placeholder.hidden = visible.length > 0;
    chipRow.hidden = visible.length === 0;
    counter.hidden = true;

    let remaining = 0;
    while (visible.length > 1 && chipRow.scrollWidth > chipRow.clientWidth) {
      visible.pop().hidden = true;
      remaining += 1;
      counter.textContent = `+${remaining}`;
      counter.hidden = false;
    }

    toggle.setAttribute('aria-label', remaining ? `${label}, скрыто выбранных: ${remaining}` : label);
    if (chips.includes(focused) && focused.hidden) toggle.focus();
  }

  function setOpen(open) {
    options.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setOpen(options.hidden));
  options.addEventListener('change', updateSelection);

  toggle.addEventListener('keydown', event => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    setOpen(true);
    (inputs.find(input => input.checked) || inputs[0]).focus();
  });
  group.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || options.hidden) return;
    event.preventDefault();
    toggle.focus();
    setOpen(false);
  });
  group.addEventListener('focusout', event => {
    if (event.relatedTarget && !group.contains(event.relatedTarget)) setOpen(false);
  });
  document.addEventListener('pointerdown', event => {
    if (!options.hidden && !group.contains(event.target)) setOpen(false);
  });
  updateSelection();
  new ResizeObserver(updateSelection).observe(group);
  document.fonts.ready.then(updateSelection);
}

function initVehicleLoan(finance) {
  const quote = finance.querySelector('.vehicle-finance__quote');
  const price = quote.querySelector('[name="price"]');
  const fixedPrice = Number(finance.closest('.vehicle')?.querySelector('.vehicle__price data')?.value);
  const monthlyRate = Number(quote.dataset.loanRate) / 1200;
  const deposit = quote.querySelector('[name="deposit"]');
  const term = quote.querySelector('[name="term"]');
  const paymentOutput = quote.querySelector('.vehicle-finance__payment output');
  const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  const years = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'year', unitDisplay: 'long' });
  const months = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'month', unitDisplay: 'long' });
  const formatMoney = value => number.format(value) + ' ₽';
  const ranges = [price, deposit, term].filter(Boolean).map(input => ({
    input,
    output: input.parentElement.querySelector('output')
  }));

  const update = () => {
    const carPrice = price?.valueAsNumber ?? fixedPrice;
    deposit.max = Math.floor(carPrice * Number(deposit.dataset.maxShare));
    const principal = carPrice - deposit.valueAsNumber;
    const duration = term.valueAsNumber;
    const wholeYears = Math.floor(duration / 12);
    const remainingMonths = duration % 12;
    const termParts = [];
    if (wholeYears) termParts.push(years.format(wholeYears));
    if (remainingMonths) termParts.push(months.format(remainingMonths));

    const payment = monthlyRate
      ? principal * monthlyRate / (1 - (1 + monthlyRate) ** -duration)
      : principal / duration;
    paymentOutput.value = 'от ' + formatMoney(payment) + '/мес';

    for (const { input, output } of ranges) {
      output.value = input === term ? termParts.join(' ') : formatMoney(input.valueAsNumber);
      const progress = (input.valueAsNumber - Number(input.min)) / (Number(input.max) - Number(input.min));
      input.style.setProperty('--range-progress', (progress * 100) + '%');
      input.setAttribute('aria-valuetext', output.value);
    }
  };

  quote.addEventListener('input', update);
  update();
}

async function initVehicleBankStrip(finance) {
  const strip = finance.querySelector('.vehicle-finance__bank-strip');
  const track = strip.querySelector('.vehicle-finance__bank-track');
  const banks = track.firstElementChild;
  await Promise.allSettled(Array.from(banks.querySelectorAll('img'), image => image.decode()));
  const width = banks.getBoundingClientRect().width;
  if (!width) return;

  const groupsNeeded = 2 + Math.ceil(Math.max(strip.clientWidth, screen.width) / width);
  for (let index = 1; index < groupsNeeded; index += 1) {
    const copy = banks.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.append(copy);
  }

  new Swiper(strip, {
    slidesPerView: 'auto',
    loop: true,
    speed: Math.round(width / 55 * 1000),
    allowTouchMove: false,
    a11y: { enabled: false },
    autoplay: { delay: 0, disableOnInteraction: false }
  });
  strip.querySelectorAll('.swiper-slide-duplicate').forEach(copy => copy.setAttribute('aria-hidden', 'true'));
}

function initUsedVehicleGallery(gallery, reducedMotion) {
  const thumbStrip = gallery.querySelector('.vehicle-used__thumbs');
  const thumbs = Array.from(gallery.querySelectorAll('.vehicle-used__thumb'));
  const slider = gallery.querySelector('.swiper');
  const photoLinks = Array.from(slider.querySelectorAll('[data-fancybox]'));

  const updateSelection = ({ activeIndex }) => {
    thumbs.forEach((thumb, index) => {
      if (index === activeIndex) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
      photoLinks[index].tabIndex = index === activeIndex ? 0 : -1;
    });

    if (thumbStrip.scrollWidth <= thumbStrip.clientWidth) return;
    const strip = thumbStrip.getBoundingClientRect();
    const thumb = thumbs[activeIndex].getBoundingClientRect();
    const leftEdge = strip.left + 4;
    const rightEdge = strip.right - 4;
    const offset = thumb.left < leftEdge
      ? thumb.left - leftEdge
      : Math.max(0, thumb.right - rightEdge);

    if (offset) thumbStrip.scrollBy({ left: offset, behavior: reducedMotion ? 'instant' : 'smooth' });
  };

  window.Fancybox?.bind(gallery, '[data-fancybox="vehicle-gallery"]');
  const swiper = new Swiper(slider, {
    initialSlide: 1,
    rewind: true,
    speed: reducedMotion ? 0 : 400,
    a11y: {
      prevSlideMessage: 'Предыдущая фотография',
      nextSlideMessage: 'Следующая фотография'
    },
    navigation: {
      prevEl: gallery.querySelector('.vehicle-used__arrow--prev'),
      nextEl: gallery.querySelector('.vehicle-used__arrow--next')
    },
    on: { init: updateSelection, slideChange: updateSelection }
  });

  thumbs.forEach((thumb, index) => thumb.addEventListener('click', () => swiper.slideTo(index)));
}

function initUsedVehicleLayout(vehicle, mobile) {
  const actions = vehicle.querySelector('.vehicle__title-actions');
  const title = vehicle.querySelector('.vehicle__title');
  const verification = vehicle.querySelector('.vehicle-used__verification');
  const payment = vehicle.querySelector('.vehicle-finance__payment');
  const disclaimer = payment.querySelector('.vehicle-finance__info');
  const paymentTitle = payment.querySelector('p');

  const syncLayout = () => {
    (mobile.matches ? verification : title).append(actions);
    (mobile.matches ? payment : paymentTitle).append(disclaimer);
  };
  syncLayout();
  mobile.addEventListener('change', syncLayout);
}

function initBlog(page, reducedMotion) {
  page.querySelectorAll('[data-blog-slider]').forEach(slider => {
    const cars = slider.dataset.blogSlider === 'cars';
    new Swiper(slider, {
      slidesPerView: 'auto',
      spaceBetween: 8,
      speed: reducedMotion ? 0 : 450,
      breakpoints: {
        681: { slidesPerView: cars ? 2 : 3 },
        900: { slidesPerView: 3 },
        1100: { slidesPerView: cars ? 4 : 3 }
      }
    });
  });

  page.querySelectorAll('.blog__tags, .blog-reactions').forEach(group => {
    group.addEventListener('click', event => {
      const selected = event.target.closest('[aria-pressed]');
      if (!selected) return;
      group.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      selected.setAttribute('aria-pressed', 'true');
    });
  });

  const article = page.querySelector('[data-blog-article]');
  if (!article) return;

  const dialog = page.querySelector('#blog-consult-dialog');
  page.querySelector('[data-blog-consult]').addEventListener('click', () => dialog.showModal());
  dialog.querySelector('.blog-dialog__close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });

  const mobileToc = page.querySelector('#blog-mobile-toc');
  mobileToc.addEventListener('click', event => {
    if (event.target.closest('a')) mobileToc.hidePopover();
  });

  const share = article.querySelector('.blog-share');
  document.addEventListener('pointerdown', event => {
    if (share.open && !share.contains(event.target)) share.open = false;
  });
  share.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !share.open) return;
    share.open = false;
    share.querySelector('summary').focus();
  });
  share.querySelector('[data-blog-copy]').addEventListener('click', async event => {
    const label = event.currentTarget.querySelector('[data-blog-copy-label]');
    const status = share.querySelector('[data-blog-copy-status]');
    try {
      const link = new URL(window.location.href);
      link.hash = '';
      await navigator.clipboard.writeText(link.href);
      label.textContent = 'Ссылка скопирована';
    } catch {
      label.textContent = 'Не удалось скопировать';
    }
    status.textContent = label.textContent;
  });
  share.addEventListener('toggle', () => {
    if (share.open) return;
    share.querySelector('[data-blog-copy-label]').textContent = 'Скопировать ссылку';
    share.querySelector('[data-blog-copy-status]').textContent = '';
  });

  const sections = Array.from(article.querySelectorAll('.blog-article__chapter'));
  const tocLinks = page.querySelectorAll('.article-toc__links a');
  const progressBar = article.querySelector('progress');
  const progressCircle = page.querySelector('.blog-float--progress');
  const header = page.querySelector('.header');
  let currentSection;
  let offset = 0;

  const updateProgress = () => {
    const bounds = article.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const start = Math.max(0, bounds.top + scrollTop - offset);
    const end = bounds.bottom + scrollTop - window.innerHeight;
    const percent = Math.min(100, Math.max(0, (scrollTop - start) / Math.max(1, end - start) * 100));
    progressBar.value = percent;
    progressCircle.style.setProperty('--blog-progress', percent + '%');

    const active = sections.findLast(section => section.getBoundingClientRect().top <= offset + 4);
    if (active === currentSection) return;
    currentSection = active;
    tocLinks.forEach(link => {
      if (active && link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  window.addEventListener('scroll', updateProgress, { passive: true });
  const updateOffset = () => {
    offset = header.getBoundingClientRect().height + 24;
    document.documentElement.style.setProperty('--blog-anchor-offset', offset + 'px');
    updateProgress();
  };
  window.addEventListener('resize', updateOffset);
  updateOffset();
}

function initSitePopups() {
  const popupSelector = 'dialog:is(.site-popup,.used-filter-sheet)';
  const callbackTitle = document.getElementById('callback-title');
  const defaultTitle = callbackTitle?.textContent;
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-popup-open]');
    if (!trigger) return;

    const popup = document.getElementById(trigger.dataset.popupOpen);
    if (!popup?.matches(popupSelector)) return;

    event.preventDefault();
    if (popup.open) return;

    if (popup.id === 'callback-popup' && callbackTitle) {
      const vehicleTitle = trigger.dataset.popupVehicleTitle;
      const vehicleName = vehicleTitle && trigger.closest('.car-card, .vehicle')
        ?.querySelector('.car-card__link, .vehicle__model')?.textContent.trim();

      callbackTitle.textContent = vehicleName
        ? `${vehicleTitle} ${vehicleName}`
        : trigger.dataset.popupTitle || defaultTitle;
    }
    popup.showModal();
  });

  document.querySelectorAll(popupSelector).forEach(popup => {
    let pressedBackdrop = false;
    const closingClass = 'site-popup--closing';

    const close = async () => {
      if (popup.classList.contains(closingClass)) return;

      popup.classList.add(closingClass);
      const fade = popup.getAnimations().find(animation => animation.transitionProperty === 'opacity');
      if (fade) await fade.finished.catch(() => {});
      popup.close();
      popup.classList.remove(closingClass);
    };

    popup.addEventListener('cancel', event => {
      event.preventDefault();
      close();
    });

    popup.addEventListener('pointerdown', event => {
      pressedBackdrop = event.target === popup;
    });

    popup.addEventListener('click', event => {
      const clickedBackdrop = pressedBackdrop && event.target === popup;
      if (clickedBackdrop || event.target.closest('[data-popup-close]')) close();
      pressedBackdrop = false;
    });
  });
}

function initUsedCatalogMobile(filters, mobileLayout) {
  const strip = filters.querySelector('.used-catalog__filter-strip');
  const sort = filters.querySelector('.used-catalog__mobile-sort');
  const sortButton = strip.querySelector('[aria-controls="used-mobile-sort"]');

  function setSortOpen(open) {
    sort.hidden = !open;
    sortButton.setAttribute('aria-expanded', String(open));
  }

  sortButton.addEventListener('click', () => setSortOpen(sort.hidden));
  sort.addEventListener('click', event => {
    if (!event.target.matches('input')) return;
    setSortOpen(false);
    sortButton.focus({ preventScroll: true });
  });
  filters.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || sort.hidden) return;
    setSortOpen(false);
    sortButton.focus({ preventScroll: true });
  });
  document.addEventListener('pointerdown', event => {
    if (!sort.hidden && !sort.contains(event.target) && !sortButton.contains(event.target)) {
      setSortOpen(false);
    }
  });
  strip.addEventListener('scroll', () => setSortOpen(false), { passive: true });
  initScrollDrag(strip, 'clientX', 'scrollLeft');

  const sheets = document.querySelectorAll('.used-filter-sheet');
  mobileLayout.addEventListener('change', () => {
    if (mobileLayout.matches) return;
    setSortOpen(false);
    sheets.forEach(sheet => { if (sheet.open) sheet.close(); });
  });
  document.querySelectorAll('[data-filter-year-wheel]').forEach(initUsedYearWheel);
  initUsedAllFilters(document.getElementById('used-mobile-all'), sheets, strip);
}

function initScrollDrag(scroller, coordinate, scrollOffset, onRelease) {
  let drag;
  let didDrag = false;

  scroller.addEventListener('pointerdown', event => {
    didDrag = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    if (scrollOffset === 'scrollLeft' && scroller.scrollWidth <= scroller.clientWidth) return;
    drag = { id: event.pointerId, start: event[coordinate], offset: scroller[scrollOffset] };
  });
  scroller.addEventListener('dragstart', event => {
    if (drag) event.preventDefault();
  });
  scroller.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId || !event.buttons) return;
    const distance = event[coordinate] - drag.start;
    if (!didDrag && Math.abs(distance) < 6) return;
    if (!didDrag) {
      scroller.setPointerCapture(event.pointerId);
      scroller.setAttribute('data-dragging', '');
    }
    didDrag = true;
    scroller[scrollOffset] = drag.offset - distance;
  });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => {
    scroller.addEventListener(type, event => {
      if (drag?.id !== event.pointerId) return;
      drag = undefined;
      if (!didDrag) return;
      scroller.removeAttribute('data-dragging');
      onRelease?.();
    });
  });
  scroller.addEventListener('click', event => {
    if (!didDrag || event.detail === 0) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);
}

function initUsedAllFilters(dialog, sheets, strip) {
  const form = dialog.querySelector('form');
  const quickForms = [...sheets].filter(sheet => sheet !== dialog).map(sheet => sheet.querySelector('form'));
  const counter = strip.querySelector('[data-filter-count]');
  const selections = [...strip.querySelectorAll('[data-filter-selection]')];

  function updateStrip() {
    if (!counter) return;
    const active = new Set();
    for (const [name, value] of new FormData(form)) {
      if (value.trim()) active.add(name.replace(/-(from|to)$/, ''));
    }
    counter.textContent = active.size;
    counter.hidden = !active.size;
    counter.closest('button').toggleAttribute('data-filter-active', Boolean(active.size));

    for (const selection of selections) {
      const options = form.elements.namedItem(selection.dataset.filterSelection);
      const labels = [...options].filter(input => input.checked).map(input => input.labels[0].textContent.trim());
      selection.querySelector('[data-filter-caption]').textContent = labels.join(', ');
      selection.querySelector('[data-filter-placeholder]').hidden = Boolean(labels.length);
      selection.querySelector('[data-filter-clear]').hidden = !labels.length;
    }
  }

  function copyValues(source, target) {
    const names = new Set([...source.elements].map(field => field.name).filter(Boolean));
    const data = new FormData(source);
    for (const field of target.querySelectorAll('input[name], select[name]')) {
      if (!names.has(field.name)) continue;

      const values = data.getAll(field.name);
      if (field.type === 'checkbox') {
        field.checked = values.includes(field.value);
        field.dispatchEvent(new Event('change', { bubbles: true }));
      } else if (field.type === 'radio') {
        const value = values[0];
        field.checked = value ? field.value === value : field.defaultChecked;
      } else {
        field.value = values[0] ?? '';
        field.setCustomValidity('');
      }
    }
  }

  for (const quickForm of quickForms) {
    quickForm.addEventListener('submit', () => {
      copyValues(quickForm, form);
      updateStrip();
    });
  }

  function applyFullForm() {
    quickForms.forEach(quickForm => copyValues(form, quickForm));
    updateStrip();
  }

  for (const selection of selections) {
    const name = selection.dataset.filterSelection;
    const quickForm = quickForms.find(candidate => candidate.elements.namedItem(name));
    selection.querySelector('[data-filter-clear]').addEventListener('click', () => {
      for (const option of form.elements.namedItem(name)) {
        option.checked = false;
        option.dispatchEvent(new Event('change', { bubbles: true }));
      }
      selection.querySelector('[data-popup-open]').focus({ preventScroll: true });
      copyValues(form, quickForm);
      updateStrip();
    });
  }

  form.addEventListener('submit', applyFullForm);
  form.addEventListener('reset', () => {
    quickForms.forEach(quickForm => quickForm.reset());
    [form, ...quickForms].forEach(filterForm => {
      filterForm.querySelectorAll('input[inputmode]').forEach(input => input.setCustomValidity(''));
    });
    requestAnimationFrame(() => {
      form.querySelectorAll('.catalog-choice__option input').forEach(input => {
        input.dispatchEvent(new Event('change', { bubbles: true }));
      });
      updateStrip();
    });
  });
}

function initUsedYearWheel(wheel) {
  const options = [...wheel.querySelectorAll('input')];
  const rowHeight = () => options[0].parentElement.offsetHeight;
  const alignSelection = () => {
    const index = options.findIndex(option => option.checked);
    if (index >= 0) wheel.scrollTop = index * rowHeight();
  };

  const selectCentered = () => {
    const height = rowHeight();
    if (!height) return;
    const index = Math.min(options.length - 1, Math.round(wheel.scrollTop / height));
    options[index].checked = true;
  };
  initScrollDrag(wheel, 'clientY', 'scrollTop', () => {
    selectCentered();
    alignSelection();
  });
  wheel.addEventListener('change', alignSelection);
  wheel.addEventListener('scroll', selectCentered, { passive: true });
  wheel.closest('dialog').addEventListener('toggle', event => {
    if (event.newState === 'open') alignSelection();
  });
}

function initPhoneMask(field) {
  const mask = '+7 (___) ___-__-__';
  const positions = [...mask.matchAll(/_/g)].map(match => match.index);
  const prefix = '+7 (';

  function render(digits, caret) {
    let index = 0;
    field.value = mask.replace(/_/g, () => digits[index++] ?? '_');
    const position = positions[caret] ?? mask.length;
    field.setSelectionRange(position, position);
  }

  field.addEventListener('beforeinput', event => {
    if (!event.cancelable || event.isComposing) return;
    const started = field.value.startsWith(prefix);
    const countDigits = end => started
      ? field.value.slice(prefix.length, end).replace(/\D/g, '').length
      : 0;
    const digits = started ? field.value.slice(prefix.length).replace(/\D/g, '') : '';
    let start = countDigits(field.selectionStart);
    let end = countDigits(field.selectionEnd);

    if (event.inputType === 'insertText' && event.data?.length === 1) {
      event.preventDefault();
      if (!/\d/.test(event.data)) return;
      const digit = !started && /^[78]$/.test(event.data) ? '' : event.data;
      if (start === positions.length) return;
      render((digits.slice(0, start) + digit + digits.slice(end)).slice(0, positions.length), start + digit.length);
    }

    if (started && ['deleteContentBackward', 'deleteContentForward'].includes(event.inputType)) {
      event.preventDefault();
      if (start === end) {
        if (event.inputType === 'deleteContentBackward') start = Math.max(0, start - 1);
        else end += 1;
      }
      const remaining = digits.slice(0, start) + digits.slice(end);
      if (remaining) render(remaining, start);
      else field.value = '';
    }
  });

  field.addEventListener('input', () => {
    const value = field.value;
    let digits = value.replace(/\D/g, '');
    if (!digits) {
      field.value = '';
      return;
    }
    if (value.startsWith('+7') || /^\s*[78]\s*$/.test(value) || (digits.length === 11 && /^[78]/.test(digits))) {
      digits = digits.slice(1);
    }
    digits = digits.slice(0, positions.length);
    render(digits, digits.length);
  });
}


document.addEventListener('DOMContentLoaded', () => {
  initSitePopups();
  document.querySelectorAll('[data-countdown]').forEach(initCountdown);
  document.querySelectorAll('[data-filter-range]').forEach(initCatalogRange);
  document.querySelectorAll('[data-catalog-choice]').forEach(initCatalogChoice);

  const header = document.querySelector('body > .header');
  if (header) {
    const syncHeaderHeight = () => {
      document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
    };
    syncHeaderHeight();
    new ResizeObserver(syncHeaderHeight).observe(header);
  }

  const overlayHeader = document.querySelector('.header--overlay');
  if (overlayHeader) {
    const updateHeader = () => {
      overlayHeader.classList.toggle('header--scrolled', window.scrollY > 0);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    window.addEventListener('pageshow', updateHeader);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobileLayout = window.matchMedia('(max-width: 480px)');
  document.querySelectorAll('[data-scroll-drag]').forEach(scroller => {
    initScrollDrag(scroller, 'clientX', 'scrollLeft');
  });
  const newVehicle = document.querySelector('.vehicle--new');
  const gifts = document.querySelector('.vehicle__gift-group');
  if (gifts) {
    const overview = gifts.parentElement;
    const slot = document.querySelector('.vehicle__gifts-slot');
    const placeGifts = () => (mobileLayout.matches ? slot : overview).append(gifts);
    placeGifts();
    mobileLayout.addEventListener('change', placeGifts);
  }
  if (newVehicle) {
    const title = newVehicle.querySelector('.vehicle__title');
    const actions = title.querySelector('.vehicle__title-actions');
    const availability = newVehicle.querySelector('.vehicle__availability');
    const placeActions = () => {
      if (mobileLayout.matches) availability.after(actions);
      else title.append(actions);
    };
    placeActions();
    mobileLayout.addEventListener('change', placeActions);
  }
  document.querySelectorAll('[data-trim-collapse]').forEach(button => {
    button.addEventListener('click', () => {
      const details = button.closest('details');
      details.open = false;
      details.querySelector('summary').focus();
    });
  });
  document.querySelectorAll('.used-catalog__mobile-filters').forEach(filters => {
    initUsedCatalogMobile(filters, mobileLayout);
  });
  document.querySelectorAll('[data-catalog-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'));
    });
  });

  document.querySelectorAll('.blog-page').forEach(page => initBlog(page, reducedMotion));
  const vehicleOffers = document.querySelector('.vehicle-offers');
  if (vehicleOffers) {
    const usedVehicle = vehicleOffers.closest('.vehicle--used');
    const track = vehicleOffers.querySelector('.swiper-wrapper');
    const offers = Array.from(track.children);
    if (!reducedMotion) {
      for (const offer of [...offers, ...offers]) {
        const copy = offer.cloneNode(true);
        copy.setAttribute('aria-hidden', 'true');
        copy.querySelector('button').tabIndex = -1;
        track.append(copy);
      }
    }
    new Swiper(vehicleOffers, {
      slidesPerView: 'auto',
      spaceBetween: newVehicle || usedVehicle ? 8 : 12,
      slidesOffsetBefore: usedVehicle ? 25 : 0,
      breakpoints: { 451: { spaceBetween: 12, slidesOffsetBefore: 0 } },
      loop: !reducedMotion,
      speed: reducedMotion ? 0 : 400,
      autoplay: reducedMotion ? false : {
        delay: 2000,
        disableOnInteraction: false,
        waitForTransition: false
      }
    });
  }

  const gallery = document.querySelector('.vehicle-gallery');
  if (gallery) {
    window.Fancybox?.bind(gallery, '[data-fancybox="vehicle-gallery"]');
    new Swiper(gallery.querySelector('.swiper'), {
      slidesPerView: 'auto',
      spaceBetween: 8,
      speed: reducedMotion ? 0 : 400,
      a11y: {
        prevSlideMessage: 'Предыдущая фотография',
        nextSlideMessage: 'Следующая фотография'
      },
      navigation: {
        prevEl: gallery.querySelector('.brand-recommendations__prev'),
        nextEl: gallery.querySelector('.brand-recommendations__next')
      }
    });
  }

  document.querySelectorAll('.vehicle-used__gallery').forEach(gallery => {
    initUsedVehicleGallery(gallery, reducedMotion);
  });

  document.querySelectorAll('.vehicle--special, .vehicle--used-detail').forEach(vehicle => {
    initUsedVehicleLayout(vehicle, mobileLayout);
  });

  document.querySelectorAll('[data-home-carousel]').forEach(carousel => {
    let slider;
    const syncCarousel = () => {
      if (!mobileLayout.matches) {
        slider?.destroy(true, true);
        slider = undefined;
        return;
      }
      if (slider) return;
      slider = new Swiper(carousel, {
        wrapperClass: 'home-carousel__track',
        slideClass: 'home-carousel__slide',
        slidesPerView: 'auto',
        spaceBetween: 8,
        speed: reducedMotion ? 0 : 400
      });
    };
    syncCarousel();
    mobileLayout.addEventListener('change', syncCarousel);
  });

  document.querySelectorAll('.header__mobile-menu').forEach(menu => {
    const header = menu.closest('.header');
    const firstControl = header.querySelector('.header__mobile-contacts a');
    const lastControl = header.querySelector('.header__mobile-callback button');
    const isOpen = () => menu.getAttribute('aria-expanded') === 'true';
    const setOpen = open => {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Закрыть меню' : 'Меню');
    };
    const closeMenu = () => setOpen(false);
    mobileLayout.addEventListener('change', closeMenu);
    menu.addEventListener('click', () => setOpen(!isOpen()));
    header.addEventListener('keydown', event => {
      if (!isOpen()) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenu();
        menu.focus();
      } else if (event.key === 'Tab') {
        const boundary = event.shiftKey ? firstControl : lastControl;
        if (event.target !== boundary) return;
        event.preventDefault();
        (event.shiftKey ? lastControl : firstControl).focus();
      }
    });
  });

  document.querySelectorAll('.vehicle-finance').forEach(finance => {
    if (finance.querySelector('[data-loan-rate]')) initVehicleLoan(finance);
    if (!reducedMotion) initVehicleBankStrip(finance);
  });

  const partners = document.querySelector('.partners__slider');
  if (partners) new Swiper(partners, {
    slidesPerView: 'auto',
    spaceBetween: 80,
    loop: true,
    loopAdditionalSlides: 12,
    speed: 8000,
    allowTouchMove: false,
    autoplay: reducedMotion ? false : { delay: 0, disableOnInteraction: false }
  });

  const recommendations = document.querySelector('.brand-recommendations');
  if (recommendations) {
    new Swiper(recommendations.querySelector('.swiper'), {
      slidesPerView: recommendations.hasAttribute('data-mobile-auto') ||
        recommendations.matches(':is(.brand-page, .vehicle--new, .vehicle--used-detail) .brand-recommendations') ? 'auto' : 1,
      spaceBetween: 8,
      speed: reducedMotion ? 0 : 450,
      breakpoints: {
        451: { slidesPerView: recommendations.hasAttribute('data-mobile-auto') ? 2 : 1 },
        640: { slidesPerView: 2 },
        960: { slidesPerView: 3 },
        1280: { slidesPerView: 4 }
      },
      navigation: {
        prevEl: recommendations.querySelector('.brand-recommendations__prev'),
        nextEl: recommendations.querySelector('.brand-recommendations__next')
      }
    });
  }

  document.querySelectorAll('.car-card__favorite, .vehicle__favorite').forEach(button => {
    button.addEventListener('click', () => {
      const active = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(active));
    });
  });

  document.querySelectorAll('.vehicle__share').forEach(button => {
    const status = button.parentElement.querySelector('.vehicle__share-status');
    let feedbackTimer;
    button.addEventListener('click', async () => {
      clearTimeout(feedbackTimer);
      button.classList.remove('vehicle__share--copied');
      const url = new URL(window.location.href);
      url.hash = '';

      try {
        await navigator.clipboard.writeText(url.href);
        button.classList.add('vehicle__share--copied');
        status.textContent = 'Ссылка скопирована';
      } catch {
        status.textContent = 'Не удалось скопировать ссылку';
      }

      feedbackTimer = setTimeout(() => {
        button.classList.remove('vehicle__share--copied');
        status.textContent = '';
      }, 2200);
    });
  });

  document.querySelectorAll('.about__toggle, .review-card').forEach(block => {
    const reviewToggle = block.querySelector('.review-card__toggle');
    const copy = block.querySelector('.about__copy, .review-card__copy');
    const trigger = reviewToggle || block.querySelector('.vehicle__read-more') || block;
    let expansion;

    if (reviewToggle) {
      reviewToggle.setAttribute('aria-expanded', 'false');
      reviewToggle.hidden = false;
    }

    block.addEventListener('click', event => {
      if (reviewToggle && !copy.contains(event.target) && !reviewToggle.contains(event.target)) return;
      if (!event.target.closest('button') && window.getSelection()?.type === 'Range') return;
      const start = copy.getBoundingClientRect().height;
      expansion?.cancel();
      const expanded = trigger.getAttribute('aria-expanded') !== 'true';
      trigger.setAttribute('aria-expanded', String(expanded));
      const end = copy.getBoundingClientRect().height;
      if (!reducedMotion) {
        expansion = copy.animate([{ height: start + 'px' }, { height: end + 'px' }], {
          duration: 450, easing: 'ease-in-out'
        });
      }
    });
  });

  const forms = document.querySelectorAll('.questions__form, .brand-offer__form, .vehicle-finance__form, .trade-in-evaluation__form, .site-popup__form');
  document.querySelectorAll('input[type="tel"][name="phone"]').forEach(initPhoneMask);
  forms.forEach(form => form.addEventListener('submit', event => event.preventDefault()));
});

