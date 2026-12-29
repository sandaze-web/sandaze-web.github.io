const html = document.documentElement
const body = document.body
const pageWrapper = document.querySelector('.main')
const burgerButton = document.querySelector('.icon-menu')
const menu = document.querySelector('.menu')
const lockPaddingElements = document.querySelectorAll('[data-lp]')


const toggleBodyLock = (isLock) => {
  FLS(`Попап ${isLock ? 'открыт' : 'закрыт'}`)
  const lockPaddingValue = window.innerWidth - pageWrapper.offsetWidth

  setTimeout(() => {
    if (lockPaddingElements) {
      lockPaddingElements.forEach((element) => {
        element.style.paddingRight = isLock ? `${lockPaddingValue}px` : '0px'
      })
    }
  
    body.style.paddingRight = isLock ? `${lockPaddingValue}px` : '0px'
    body.classList.toggle('lock', isLock)
  }, isLock ? 0 : 500)
}
{
  const root = document.documentElement

  // Dialogs can move focus to a button or restore it after a touch.
  document.addEventListener('pointerdown', (event) => {
    root.toggleAttribute('data-touch-input', event.pointerType === 'touch' || event.pointerType === 'pen')
  }, { capture: true, passive: true })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') root.removeAttribute('data-touch-input')
  }, true)
}

 // logger (Full Logging System) =================================================================================================================
function FLS(message) {
  setTimeout(() => (window.FLS ? console.log(message) : null), 0)
}

// Проверка браузера на поддержку .webp изображений =================================================================================================================
function isWebp() {
  // Проверка поддержки webp
  const testWebp = (callback) => {
    const webP = new Image()

    webP.onload = webP.onerror = () => callback(webP.height === 2)
    webP.src =
      'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA'
  }
  // Добавление класса _webp или _no-webp для HTML
  testWebp((support) => {
    const className = support ? 'webp' : 'no-webp'
    html.classList.add(className)

    FLS(support ? 'webp поддерживается' : 'webp не поддерживается')
  })
}

/* Проверка мобильного браузера */
const isMobile = {
  Android: () => navigator.userAgent.match(/Android/i),
  BlackBerry: () => navigator.userAgent.match(/BlackBerry/i),
  iOS: () => navigator.userAgent.match(/iPhone|iPad|iPod/i),
  Opera: () => navigator.userAgent.match(/Opera Mini/i),
  Windows: () => navigator.userAgent.match(/IEMobile/i),
  any: () =>
    isMobile.Android() ||
    isMobile.BlackBerry() ||
    isMobile.iOS() ||
    isMobile.Opera() ||
    isMobile.Windows(),
}
/* Добавление класса touch для HTML если браузер мобильный */
function addTouchClass() {
  // Добавление класса _touch для HTML если браузер мобильный
  if (isMobile.any()) {
    html.classList.add('touch')
  }
}

// Добавление loaded для HTML после полной загрузки страницы
function addLoadedClass() {
  window.addEventListener('load', () => {
    setTimeout(() => {
      html.classList.add('loaded')
    }, 0)
  })
}

// Получение хеша в адресе сайта
const getHash = () => {
  if (location.hash) {
    return location.hash.replace('#', '')
  }
}

// Указание хеша в адресе сайта
function setHash(hash) {
  hash = hash ? `#${hash}` : window.location.href.split('#')[0]
  history.pushState('', '', hash)
}

// Функция для фиксированной шапки при скролле =================================================================================================================
function headerFixed() {
  const header = document.querySelector('.home-page > .header')
  if (!header) return

  const updateHeader = () => {
    header.classList.toggle('header--scrolled', window.scrollY > 0)
  }

  window.addEventListener('scroll', updateHeader, { passive: true })
  window.addEventListener('pageshow', updateHeader)
  updateHeader()
}

// Аккордион =================================================================================================================
function initAccordion(toggleClass, contentClass, toggleActiveClass = (item, content) => {}) {
  const toggles = document.querySelectorAll(`.${toggleClass}`);

  toggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const content = toggle.querySelector(`.${contentClass}`);
      if (content.classList.contains(contentClass)) {
        // Проверяем, раскрыт ли контент
        if (content.style.maxHeight) {
          // Скрываем контент
          content.style.maxHeight = null;

          toggleActiveClass(toggle, content)
        } else {
          // Скрываем все остальные контенты
          document.querySelectorAll(`.${contentClass}`).forEach(item => {
            item.style.maxHeight = null;
          });

          // Раскрываем текущий контент
          content.style.maxHeight = content.scrollHeight + "px";

          toggleActiveClass(toggle, content)
        }
      }
    });
  });
}

// Из img.svg в <svg> Все img.svg внутри класса svg конвертируются в svg =======================================================================================================================================================================================================================
function imgToSvg () {
  $('.svg img').each(function () {
    let $img = $(this);
    let imgID = $img.attr('id');
    let imgClass = $img.attr('class');
    let imgURL = $img.attr('src');

    $.get(imgURL, function (data) {
      // Get the SVG tag, ignore the rest
      let $svg = $(data).find('svg');

      // Add replaced image's ID to the new SVG
      if (typeof imgID !== 'undefined') {
        $svg = $svg.attr('id', imgID);
      }
      // Add replaced image's classes to the new SVG
      if (typeof imgClass !== 'undefined') {
        $svg = $svg.attr('class', imgClass + ' replaced-svg');
      }

      // Remove any invalid XML tags as per http://validator.w3.org
      $svg = $svg.removeAttr('xmlns:a');

      // Check if the viewport is set, if the viewport is not set the SVG wont't scale.
      if (!$svg.attr('viewBox') && $svg.attr('height') && $svg.attr('width')) {
        $svg.attr('viewBox', '0 0 ' + $svg.attr('height') + ' ' + $svg.attr('width'))
      }

      // Replace image with new SVG
      $img.replaceWith($svg);

    }, 'xml');

  });
}

// Универсальная функция для открытия и закрытия попапо =================================================================================================================
const togglePopupWindows = () => {
  document.addEventListener('click', ({ target }) => {
    if (target.closest('[data-type]')) {
      const popup = document.querySelector(
        `[data-popup="${target.dataset.type}"]`
      )

      if (document.querySelector('._is-open')) {
        document.querySelectorAll('._is-open').forEach((modal) => {
          modal.classList.remove('_is-open')
        })
      }

      popup.classList.add('_is-open')
      toggleBodyLock(true)
    }

    if (
      target.classList.contains('_overlay-bg') ||
      target.closest('.button-close')
    ) {
      const popup = target.closest('._overlay-bg')

      popup.classList.remove('_is-open')
      toggleBodyLock(false)
    }
  })
}

// Модуль работы с меню (бургер) =======================================================================================================================================================================================================================
const menuInit = () => {
  if (burgerButton) {
    document.addEventListener('click', ({ target }) => {
      if (target.closest('.icon-menu')) {
        html.classList.toggle('menu-open')
        toggleBodyLock(html.classList.contains('menu-open'))
      }
    })
  }
}
const menuOpen = () => {
  toggleBodyLock(true)
  html.classList.add('menu-open')
}
const menuClose = () => {
  toggleBodyLock(false)
  html.classList.remove('menu-open')
}

document.querySelectorAll('input[type="tel"]').forEach((input) => {
  const field = window.jQuery(input)
  const format = '+7 (999) 999-99-99'

  function afterMaskedInput() {
    // Registered after the plugin so its queued buffer update runs first.
    setTimeout(() => {
      if (field.mask() === '') clearMask()
      input.dispatchEvent(new Event('phone-mask:change'))
    })
  }

  function startMask(digits) {
    field.unmask().val(digits ? `+7 (${digits}` : '')
    field.mask(format, { autoclear: false })
    field.off('input.phoneMask').on('input.phoneMask', afterMaskedInput)
    if (!digits) input.value = '+7 (___) ___-__-__'

    const nextDigit = input.value.indexOf('_')
    const caret = nextDigit < 0 ? input.value.length : nextDigit
    input.setSelectionRange(caret, caret)
  }

  function clearMask() {
    field.off('input.phoneMask').unmask().val('')
  }

  input.addEventListener('beforeinput', (event) => {
    if (input.value || event.inputType !== 'insertText' || !/^\d$/.test(event.data ?? '')) return
    if (!event.cancelable) return
    event.preventDefault()
    startMask(/^[78]$/.test(event.data) ? '' : event.data)
  })

  input.addEventListener('paste', (event) => {
    const digits = event.clipboardData.getData('text').replace(/\D/g, '')
    if (!digits) return

    const replacesNumber = input.selectionStart === 0 && input.selectionEnd === input.value.length
    if (input.value && !replacesNumber && digits.length < 10) return

    event.preventDefault()
    const nationalNumber = digits.length === 11 && /^[78]/.test(digits) ? digits.slice(1) : digits
    startMask(nationalNumber.slice(0, 10))
  })

  input.addEventListener('input', () => {
    const activeMask = field.mask()
    if (activeMask === undefined && input.value) {
      const digits = input.value.replace(/\D/g, '')
      const hasPrefix = /^[78]\d{10}$/.test(digits) || input.value.trim().startsWith('+7')
      startMask((hasPrefix ? digits.slice(1) : digits).slice(0, 10))
    }
  })

  input.addEventListener('blur', () => {
    if (field.mask() === '') clearMask()
  })

  input.closest('form')?.addEventListener('keydown', (event) => {
    if (event.target !== input || !['Delete', 'Backspace'].includes(event.key)) return
    if (field.mask() === '') clearMask()
  })
})

document.querySelectorAll('.callback__form').forEach((form) => {
  form.addEventListener('submit', (event) => event.preventDefault())
})

const aboutToggle = document.querySelector('.about__toggle')
if (aboutToggle) {
  const aboutText = document.getElementById(aboutToggle.getAttribute('aria-controls'))

  const updateAboutHeight = () => {
    aboutText.style.setProperty('--about-text-height', `${aboutText.scrollHeight}px`)
  }

  aboutToggle.addEventListener('click', () => {
    updateAboutHeight()
    const expanded = aboutToggle.getAttribute('aria-expanded') === 'true'
    aboutText.toggleAttribute('data-collapsing', expanded)
    aboutToggle.setAttribute('aria-expanded', String(!expanded))
    aboutToggle.textContent = expanded ? 'Читать далее' : 'Свернуть'

    if (expanded) {
      const collapse = aboutText.getAnimations()[0]
      if (collapse) {
        const finishCollapse = () => {
          if (!aboutText.getAnimations().some(animation => animation.playState === 'running')) {
            aboutText.removeAttribute('data-collapsing')
          }
        }
        collapse.finished.then(finishCollapse, finishCollapse)
      } else {
        aboutText.removeAttribute('data-collapsing')
      }
    }
  })

  window.addEventListener('resize', updateAboutHeight)
  document.fonts.ready.then(updateAboutHeight)
  updateAboutHeight()
  aboutToggle.hidden = false
}

const showcaseHeader = document.querySelector('.showcase__header')

if (showcaseHeader) {
  const showcaseJumps = [...showcaseHeader.querySelectorAll('.showcase__jump')]
  const showcaseReducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  showcaseJumps.forEach((button) => {
    button.addEventListener('click', () => {
      const section = document.getElementById(button.getAttribute('aria-controls'))
      const headerHeight = showcaseHeader.getBoundingClientRect().height

      showcaseJumps.forEach((jump) => jump.removeAttribute('aria-current'))
      button.setAttribute('aria-current', 'true')

      window.scrollTo({
        top: window.scrollY + section.getBoundingClientRect().top - headerHeight - 12,
        behavior: showcaseReducedMotion.matches ? 'instant' : 'smooth',
      })
    })
  })
}

const desktopFooter = document.querySelector(':is(.home-page, .catalog-page) .footer')
const desktopFooterQuery = matchMedia('(min-width: 1024px)')

document.querySelectorAll('.footer__toggle').forEach((toggle) => {
  const panel = document.getElementById(toggle.getAttribute('aria-controls'))

  const updatePanel = () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true'
    panel.inert = !expanded && !(desktopFooter && desktopFooterQuery.matches)
  }

  if (desktopFooter) {
    desktopFooterQuery.addEventListener('change', updatePanel)
    updatePanel()
  }

  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toggle.getAttribute('aria-expanded') !== 'true'))
    updatePanel()
  })
})


document.querySelectorAll('.home-carousel').forEach((carousel) => {
  const style = getComputedStyle(carousel)
  const gap = parseFloat(style.getPropertyValue('--carousel-gap'))
  const desktopGap = parseFloat(style.getPropertyValue('--carousel-gap-desktop')) || gap
  const options = {
    slidesPerView: 'auto',
    spaceBetween: gap,
    slidesOffsetBefore: parseFloat(style.getPropertyValue('--carousel-edge-gap')) || 0,
    slidesOffsetAfter: parseFloat(style.getPropertyValue('--carousel-edge-gap')) || 0,
    breakpoints: { 1024: { spaceBetween: desktopGap } },
    speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240,
    grabCursor: true,
    a11y: { slideRole: null },
  }
  let swiper

  if (carousel.hasAttribute('data-carousel-mobile')) {
    const desktop = matchMedia('(min-width: 1024px)')
    const updateCarousel = () => {
      if (desktop.matches) {
        swiper?.destroy()
        swiper = undefined
        carousel.removeAttribute('tabindex')
      } else {
        swiper = new window.Swiper(carousel, options)
        carousel.tabIndex = 0
      }
    }

    updateCarousel()
    desktop.addEventListener('change', updateCarousel)
  } else {
    swiper = new window.Swiper(carousel, options)
  }

  if (carousel.hasAttribute('data-carousel-text')) {
    document.fonts.ready.then(() => swiper?.update())
  }

  const thumbnails = [...(carousel.closest('.used-vehicle__photos')?.querySelectorAll('[data-vehicle-slide]') ?? [])]
  if (thumbnails.length) {
    const selectThumbnail = (selected) => {
      thumbnails.forEach((button) => {
        button.setAttribute('aria-pressed', String(button === selected))
      })
    }

    swiper.on('slideChange', () => {
      selectThumbnail(thumbnails.find((button) => Number(button.dataset.vehicleSlide) === swiper.activeIndex))
    })

    thumbnails.forEach((button) => {
      button.addEventListener('click', () => {
        swiper.slideTo(Number(button.dataset.vehicleSlide))
        selectThumbnail(button)
      })
    })
  }

  carousel.addEventListener('focusin', () => swiper?.keyboard.enable())
  carousel.addEventListener('focusout', (event) => {
    if (!carousel.contains(event.relatedTarget)) swiper?.keyboard.disable()
  })
})

const filterCatalog = document.querySelector('.catalog--used, .catalog--offers')

if (filterCatalog) {
  const mainFilters = filterCatalog.querySelector('[data-filter-main]')
  const mainPanel = document.getElementById('used-filters')
  const inlinePanel = mainFilters.closest('.filter-panel--inline')
  const header = filterCatalog.querySelector('.catalog-header__container')
  const searchBar = header.querySelector('.catalog-header__search-bar')
  const quickBar = header.querySelector('.catalog-header__quick-bar')
  const quickFilters = header.querySelector('.catalog-filters')
  const segments = header.querySelector('.catalog-segments')
  const listing = filterCatalog.querySelector('.catalog-used__container')
  const breadcrumbs = listing?.querySelector('.breadcrumbs')
  const desktop = window.matchMedia('(min-width: 1024px)')
  const brandPanel = document.getElementById('filter-brand')
  const brandTrigger = mainFilters.querySelector('.filter-panel__picker--brand')
  const brandDropdown = document.getElementById('filter-brand-dropdown')
  const brandContent = brandPanel.querySelector('.filter-picker__brands')
  const brandSearch = brandContent.querySelector('[data-filter-search]')
  const clearBrandSearch = brandContent.querySelector('.filter-picker__clear-search')
  const brandEmpty = brandContent.querySelector('.filter-picker__empty')
  const brandOptions = brandContent.querySelectorAll('[data-select-brand]')
  const clearVehicle = mainFilters.querySelector('[data-filter-clear-vehicle]')
  const modelPanel = document.getElementById('filter-model')
  const modelForm = modelPanel.querySelector('form')
  const modelFooter = modelPanel.querySelector('.filter-panel__footer')
  const modelDropdown = document.getElementById('filter-model-dropdown')
  const modelTrigger = mainFilters.querySelector('.filter-panel__picker--model')
  const brandLabel = filterCatalog.querySelector('[data-filter-brand-label]')
  const brandChip = filterCatalog.querySelector('[data-filter-brand-chip]')
  const brandChipButton = brandChip.closest('button')
  const removeBrandChip = brandChipButton.nextElementSibling
  const modelLabel = filterCatalog.querySelector('[data-filter-model-label]')
  const desktopPickers = () => inlinePanel && desktop.matches
  let brand = brandChip.hasAttribute('data-filter-initial-brand') ? brandChip.textContent.trim() : ''
  let models = []

  const placePicker = (trigger, dialog, dropdown, ...content) => {
    if (desktop.matches) {
      if (dialog.open) dialog.close()
      dropdown.append(...content)
      trigger.setAttribute('popovertarget', dropdown.id)
      trigger.setAttribute('aria-controls', dropdown.id)
      trigger.setAttribute('aria-expanded', 'false')
      trigger.removeAttribute('aria-haspopup')
    } else {
      if (dropdown.matches(':popover-open')) dropdown.hidePopover()
      dialog.append(...content)
      trigger.removeAttribute('popovertarget')
      trigger.removeAttribute('aria-expanded')
      trigger.setAttribute('aria-controls', dialog.id)
      trigger.setAttribute('aria-haspopup', 'dialog')
    }
    content[0].querySelector('[data-filter-search]').toggleAttribute('autofocus', desktop.matches)
  }

  const syncLayout = () => {
    if (desktop.matches) {
      if (mainPanel.open) mainPanel.close()
      header.prepend(breadcrumbs)
      inlinePanel.before(segments)
      inlinePanel.append(mainFilters)
    } else {
      listing.prepend(breadcrumbs)
      quickBar.before(segments)
      mainPanel.querySelector('.filter-panel__footer').before(mainFilters)
    }
    placePicker(brandTrigger, brandPanel, brandDropdown, brandContent)
    placePicker(modelTrigger, modelPanel, modelDropdown, modelForm, modelFooter)
  }

  if (inlinePanel) {
    syncLayout()
    desktop.addEventListener('change', syncLayout)
  }

  let previousScroll = Math.max(0, window.scrollY)
  let scrollingDown = false
  let scrollFrame

  const updateQuickBar = () => {
    scrollFrame = undefined
    const root = document.scrollingElement
    const scroll = Math.max(0, Math.min(window.scrollY, root.scrollHeight - root.clientHeight))
    if (scroll !== previousScroll) scrollingDown = scroll > previousScroll
    previousScroll = scroll

    const docked = quickBar.getBoundingClientRect().top <= searchBar.getBoundingClientRect().bottom + 1
    quickBar.inert = !desktop.matches && scroll > 0 && docked && scrollingDown
  }

  const scheduleQuickBar = () => {
    if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateQuickBar)
  }

  window.addEventListener('scroll', scheduleQuickBar, { passive: true })
  desktop.addEventListener('change', () => {
    scrollingDown = false
    scheduleQuickBar()
  })

  const updateVehicle = () => {
    brandLabel.textContent = brand || 'Выбрать марку'
    brandChip.textContent = brand || 'Марка'
    modelLabel.textContent = models.join(', ') || 'Любая модель'
    modelTrigger.hidden = !brand
    clearVehicle.hidden = !brand
    brandChipButton.classList.toggle('catalog-filters__control--selected', Boolean(brand))
    removeBrandChip.hidden = !brand
    quickFilters.swiper?.update()
    brandOptions.forEach((option) => {
      option.setAttribute('aria-pressed', String(option.dataset.selectBrand === brand))
    })
  }

  updateVehicle()

  const namedControls = (form) => [...form.querySelectorAll('input[name]')]
  const selectedData = (form) => new FormData(form)
  const restore = (form, data) => {
    form.querySelectorAll('[data-wheel-manual]').forEach((option) => {
      const input = option.querySelector('input')
      const value = data.get(input.name) || ''
      const preset = [...option.parentElement.querySelectorAll('input')].find((item) =>
        item !== input && item.value && value && Number(item.value) === Number(value)
      )
      const manual = Boolean(value && !preset)
      option.hidden = !manual
      input.disabled = !manual
      input.value = manual ? value : ''
      option.querySelector('span').textContent = input.value.replace('.', ',')
      if (preset) data.set(input.name, preset.value)
    })
    namedControls(form).forEach((input) => {
      const values = data.getAll(input.name)
      if (input.type === 'checkbox' || input.type === 'radio') {
        input.checked = !input.disabled && (values.includes(input.value) || (input.type === 'radio' && !values.length && !input.value))
      } else {
        input.value = values[0] ?? ''
      }
    })
  }

  const validateRanges = (form) => {
    let valid = true
    form.querySelectorAll('[data-filter-range]').forEach((range) => {
      const inputs = namedControls(range)
      const bounds = inputs.filter((input) => input.type !== 'radio' || input.checked)
      const [min, max] = bounds.map((input) => input.value)
      const invalid = min && max && Number(min) > Number(max)
      inputs.forEach((input) => {
        if (invalid) input.setAttribute('aria-invalid', 'true')
        else input.removeAttribute('aria-invalid')
      })
      const error = range.querySelector('.filter-range__error')
      error.hidden = !invalid
      if (invalid) valid = false
    })
    return valid
  }

  const wheelOptions = (rail) => [...rail.querySelectorAll('.filter-wheel__option:not([hidden])')]
  const alignWheel = (rail) => {
    const options = wheelOptions(rail)
    const index = options.findIndex((option) => option.querySelector('input').checked)
    rail.scrollTop = Math.max(0, index) * options[0].offsetHeight
  }

  const alignWheels = (form) => {
    form.querySelectorAll('.filter-wheel__rail').forEach(alignWheel)
  }

  const updateQuick = (form) => {
    const values = [...selectedData(form).values()].filter(Boolean)
    const submit = document.querySelector(`button[form="${form.id}"]`)
    submit.disabled = !validateRanges(form) || (values.length === 0 && form.dataset.hadSelection !== 'true')
  }

  const resetPickerSearch = (content) => {
    const search = content.querySelector('[data-filter-search]')
    search.value = ''
    search.dispatchEvent(new Event('input'))
  }

  const showPicker = (panel) => {
    resetPickerSearch(panel)
    panel.showModal()
    panel.querySelector('.filter-panel__content').scrollTop = 0
  }

  const restoreModelSelection = () => {
    namedControls(modelForm).forEach((input) => {
      input.checked = input.value ? models.includes(input.value) : !models.length
    })
  }

  const openModels = () => {
    restoreModelSelection()
    showPicker(modelPanel)
  }

  brandTrigger.addEventListener('click', () => {
    if (!desktopPickers()) showPicker(brandPanel)
  })

  brandDropdown.addEventListener('beforetoggle', (event) => {
    const open = event.newState === 'open'
    brandTrigger.setAttribute('aria-expanded', String(open))
    if (open) resetPickerSearch(brandContent)
  })

  modelTrigger.addEventListener('click', () => {
    if (!desktopPickers()) openModels()
  })

  modelDropdown?.addEventListener('beforetoggle', (event) => {
    const open = event.newState === 'open'
    modelTrigger.setAttribute('aria-expanded', String(open))
    if (open) {
      restoreModelSelection()
      resetPickerSearch(modelForm)
      modelForm.querySelector('.filter-picker__list').scrollTop = 0
    }
  })

  clearBrandSearch.addEventListener('click', () => {
    brandSearch.value = ''
    brandSearch.dispatchEvent(new Event('input'))
    brandSearch.focus()
  })

  filterCatalog.querySelectorAll('button[aria-haspopup="dialog"][aria-controls]:not(.filter-panel__picker, .vehicle-toggle)').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'))
      if (panel === brandPanel) {
        showPicker(brandPanel)
      } else {
        const quick = panel.querySelector('[data-filter-quick]')
        if (quick) {
          restore(quick, selectedData(mainFilters))
          quick.dataset.hadSelection = String([...selectedData(quick).values()].some(Boolean))
          updateQuick(quick)
        }
        panel.showModal()
        panel.querySelector('.filter-panel__content').scrollTop = 0
        if (quick) alignWheels(quick)
      }
    })
  })

  filterCatalog.querySelectorAll('dialog.filter-panel').forEach((panel) => {
    panel.querySelector('[data-filter-close]').addEventListener('click', () => panel.close())
    panel.addEventListener('click', (event) => {
      if (event.target !== panel) return
      const bounds = panel.getBoundingClientRect()
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX >= bounds.right) panel.close()
    })
  })

  filterCatalog.querySelectorAll('[data-filter-reset]').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = button.closest('dialog')
      const form = panel?.querySelector('form') ?? mainFilters
      restore(form, new FormData())
      if (form === modelForm) namedControls(form)[0].checked = true
      if (form === mainFilters) {
        brand = ''
        models = []
        updateVehicle()
      }
      if (form.hasAttribute('data-filter-quick')) {
        alignWheels(form)
        updateQuick(form)
      } else validateRanges(form)
    })
  })

  const clearBrand = () => {
    brand = ''
    models = []
    updateVehicle()
  }

  clearVehicle.addEventListener('click', () => {
    clearBrand()
    brandTrigger.focus()
  })

  removeBrandChip.addEventListener('click', () => {
    clearBrand()
    brandChipButton.focus()
  })

  brandOptions.forEach((button) => {
    button.addEventListener('click', () => {
      if (brand !== button.dataset.selectBrand) models = []
      brand = button.dataset.selectBrand
      updateVehicle()
      if (desktopPickers()) {
        brandDropdown.hidePopover()
        brandTrigger.focus()
      } else {
        openModels()
      }
    })
  })

  filterCatalog.querySelectorAll('[data-filter-search]').forEach((input) => {
    input.addEventListener('input', () => {
      const query = input.value.trim().toLocaleLowerCase('ru')
      const scope = input === brandSearch ? brandContent : modelForm
      const rows = [...scope.querySelectorAll('[data-filter-search-item]')]
      rows.forEach((row) => {
        row.hidden = !row.textContent.toLocaleLowerCase('ru').includes(query)
      })
      if (input === brandSearch) {
        clearBrandSearch.hidden = !input.value
        brandEmpty.hidden = rows.some((row) => !row.hidden)
        brandContent.querySelector('.filter-picker__list').scrollTop = 0
      }
    })
  })

  modelForm.addEventListener('change', (event) => {
    const [all, ...options] = namedControls(modelForm)
    if (event.target === all && all.checked) options.forEach((option) => { option.checked = false })
    all.checked = options.every((option) => !option.checked)
  })
  modelForm.addEventListener('submit', (event) => {
    event.preventDefault()
    models = selectedData(modelForm).getAll('model').filter(Boolean)
    updateVehicle()
    if (modelDropdown?.matches(':popover-open')) {
      modelDropdown.hidePopover()
      modelTrigger.focus()
    } else {
      modelPanel.close()
      if (brandPanel.open) brandPanel.close()
    }
  })

  filterCatalog.querySelectorAll('[data-filter-quick], [data-filter-main]').forEach((form) => {
    form.addEventListener('input', () => {
      if (form !== mainFilters) updateQuick(form)
      else validateRanges(form)
    })
    form.addEventListener('submit', (event) => {
      event.preventDefault()
      if (!validateRanges(form)) return

      if (form !== mainFilters) {
        const data = selectedData(mainFilters)
        const quickData = selectedData(form)
        new Set(namedControls(form).map((input) => input.name)).forEach((name) => {
          data.delete(name)
          quickData.getAll(name).forEach((value) => data.append(name, value))
        })
        restore(mainFilters, data)
        validateRanges(mainFilters)
      }
      form.closest('dialog')?.close()
    })
  })

  filterCatalog.querySelectorAll('.filter-wheel__rail:has(input[type="radio"])').forEach((rail) => {
    rail.addEventListener('change', () => alignWheel(rail))
    rail.addEventListener('scroll', () => {
      if (!rail.closest('dialog').open) return
      const options = wheelOptions(rail)
      const index = Math.round(rail.scrollTop / options[0].offsetHeight)
      const input = options[index]?.querySelector('input')
      if (input && !input.checked) {
        input.checked = true
        input.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })
  })
}

const storyViewer = document.querySelector('.story-viewer')

if (storyViewer) {
  const stage = storyViewer.querySelector('.story-viewer__carousel')
  const panel = storyViewer.querySelector('.story-viewer__panel')
  const closeButton = storyViewer.querySelector('.story-viewer__close')
  const previousButton = storyViewer.querySelector('.story-viewer__arrow--prev')
  const nextButton = storyViewer.querySelector('.story-viewer__arrow--next')
  const steps = [...storyViewer.querySelectorAll('.story-viewer__step')]
  const triggers = document.querySelectorAll('.stories__link')
  const viewedPrefix = 'navi-car:story-viewed:'
  const storyDuration = 5000
  let swiper
  let opener
  let opening
  let clock
  let press
  let skipTap

  function updateClock() {
    if (!clock) return
    if (press || document.hidden) clock.pause()
    else clock.play()
  }

  function showViewedState(trigger) {
    trigger.dataset.viewed = ''
    trigger.setAttribute('aria-description', 'Просмотрено')
  }

  function playStory() {
    if (!storyViewer.open || storyViewer.hasAttribute('data-closing')) return
    clock?.cancel()

    const index = swiper.activeIndex
    previousButton.disabled = swiper.isBeginning
    nextButton.disabled = swiper.isEnd
    const trigger = triggers[index]
    if (!trigger.hasAttribute('data-viewed')) {
      showViewedState(trigger)
      try {
        localStorage.setItem(viewedPrefix + trigger.dataset.storyId, '1')
      } catch {
        // The current page still shows the viewed state when storage is unavailable.
      }
    }

    if (stage.contains(document.activeElement) && !swiper.slides[index].contains(document.activeElement)) {
      closeButton.focus({ preventScroll: true })
    }

    swiper.slides.forEach((slide, i) => { slide.inert = i !== index })
    steps.forEach((step, i) => {
      step.classList.toggle('story-viewer__step--complete', i < index)
      if (i === index) step.setAttribute('aria-current', 'step')
      else step.removeAttribute('aria-current')
    })

    clock = steps[index].firstElementChild.animate(
      { transform: ['scaleX(0)', 'scaleX(1)'] },
      { duration: storyDuration, fill: 'forwards' }
    )
    clock.onfinish = nextStory
    updateClock()
  }

  function nextStory() {
    if (swiper.isEnd) closeViewer()
    else swiper.slideNext()
  }

  function openViewer(trigger, index, pointer) {
    if (storyViewer.open) return
    const thumbnail = trigger.querySelector('img').getBoundingClientRect()
    opener = trigger
    press = null
    skipTap = false
    storyViewer.toggleAttribute('data-pointer-open', pointer)
    storyViewer.showModal()

    if (!swiper) {
      swiper = new window.Swiper(stage, {
        speed: 0,
        runCallbacksOnInit: false,
        on: {
          slideChange() {
            if (clock) playStory()
          },
        },
      })
    } else {
      swiper.update()
    }

    const frame = panel.getBoundingClientRect()
    const x = thumbnail.left + thumbnail.width / 2 - (frame.left + frame.width / 2)
    const y = thumbnail.top + thumbnail.height / 2 - (frame.top + frame.height / 2)
    const scale = thumbnail.width / frame.width
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240
    opening = panel.animate([
      { opacity: 0, transform: `translate(${x}px, ${y}px) scale(${scale})` },
      { opacity: 1, transform: 'none' },
    ], { duration, easing: 'ease', fill: 'both' })

    swiper.slideTo(index, 0, false)
    swiper.keyboard.enable()
    playStory()
  }

  async function closeViewer() {
    if (!storyViewer.open || storyViewer.hasAttribute('data-closing')) return
    storyViewer.setAttribute('data-closing', '')
    clock?.cancel()
    clock = null
    press = null
    swiper.keyboard.disable()

    if (opening.currentTime > 0) {
      opening.reverse()
      await opening.finished
    }

    opening.cancel()
    storyViewer.close()
    storyViewer.removeAttribute('data-closing')
    opener.focus({ preventScroll: true })
  }

  triggers.forEach((trigger, index) => {
    try {
      if (localStorage.getItem(viewedPrefix + trigger.dataset.storyId) === '1') showViewedState(trigger)
    } catch {
      // Start with unread stories when storage is unavailable.
    }
    trigger.addEventListener('click', (event) => openViewer(trigger, index, event.detail > 0))
  })

  steps.forEach((step, index) => {
    step.addEventListener('click', () => swiper.slideTo(index))
  })

  stage.addEventListener('pointerdown', (event) => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return
    press = { id: event.pointerId, time: performance.now() }
    skipTap = false
    updateClock()
  })

  function release(event) {
    if (press?.id !== event.pointerId) return
    skipTap = event.type === 'pointercancel' || performance.now() - press.time >= 250
    press = null
    updateClock()
  }

  window.addEventListener('pointerup', release)
  window.addEventListener('pointercancel', release)
  document.addEventListener('visibilitychange', updateClock)

  stage.addEventListener('click', (event) => {
    if (skipTap || event.target.closest('a, button') || !swiper.allowClick) return
    const bounds = stage.getBoundingClientRect()
    if (event.clientX - bounds.left < bounds.width / 3) swiper.slidePrev()
    else nextStory()
  })

  closeButton.addEventListener('click', closeViewer)
  previousButton.addEventListener('click', () => swiper.slidePrev())
  nextButton.addEventListener('click', nextStory)
  storyViewer.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') storyViewer.removeAttribute('data-pointer-open')
  })
  storyViewer.addEventListener('cancel', (event) => {
    event.preventDefault()
    closeViewer()
  })
}

document.addEventListener('click', (event) => {
  const control = event.target.closest('.vehicle-toggle[aria-pressed]')
  if (!control) return

  const pressed = String(control.getAttribute('aria-pressed') !== 'true')
  const group = control.dataset.vehicleToggleGroup

  if (group) {
    document.querySelectorAll(`.vehicle-toggle[data-vehicle-toggle-group="${CSS.escape(group)}"]`).forEach((button) => {
      button.setAttribute('aria-pressed', pressed)
    })
  } else {
    control.setAttribute('aria-pressed', pressed)
  }
})

;(() => {
  const timers = []

  document.querySelectorAll('time[data-countdown]').forEach((element) => {
    const duration = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(element.dateTime)
    if (!duration) return

    const [, hours = '0', minutes = '0', seconds = '0'] = duration
    const total = Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds)
    if (Number.isSafeInteger(total) && total > 0) timers.push({ element, total })
  })

  if (!timers.length) return

  const startedAt = performance.now()
  const updateTimers = () => {
    const elapsed = Math.floor((performance.now() - startedAt) / 1000)

    timers.forEach(({ element, total }) => {
      // Keep zero visible for one tick before restarting the countdown.
      const remaining = total - (elapsed % (total + 1))
      const hours = Math.floor(remaining / 3600)
      const minutes = Math.floor((remaining % 3600) / 60)
      const seconds = remaining % 60

      element.textContent = [hours, minutes, seconds]
        .map((part) => String(part).padStart(2, '0'))
        .join(' : ')
      element.dateTime = `PT${hours}H${minutes}M${seconds}S`
    })
  }

  updateTimers()
  window.setInterval(updateTimers, 1000)
  document.addEventListener('visibilitychange', updateTimers)
})()

const vehiclePage = document.querySelector('.vehicle')

if (vehiclePage) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const desktop = matchMedia('(min-width: 1024px)')
  const benefitsDuration = 9600
  const benefits = new window.Swiper('.vehicle-benefits__slider', {
    slidesPerView: 'auto',
    slidesPerGroup: 4,
    loop: true,
    speed: reducedMotion.matches ? 0 : benefitsDuration,
    autoplay: {
      enabled: !reducedMotion.matches,
      delay: 0,
      disableOnInteraction: false,
      pauseOnMouseEnter: true,
    },
  })

  reducedMotion.addEventListener('change', ({ matches }) => {
    benefits.params.speed = matches ? 0 : benefitsDuration
    if (matches) {
      benefits.autoplay.stop()
      benefits.slideToClosest(0)
    } else {
      benefits.autoplay.start()
    }
  })

  vehiclePage.querySelectorAll('[data-vehicle-scroll]').forEach((button) => {
    button.addEventListener('click', () => {
      document.getElementById(button.dataset.vehicleScroll).scrollIntoView({
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      })
    })
  })

  vehiclePage.querySelector('.vehicle-colors')?.addEventListener('change', (event) => {
    vehiclePage.querySelector('[data-color-label]').textContent = event.target.value
  })

  const creditSheet = document.getElementById('vehicle-credit-sheet')
  const creditForm = creditSheet.querySelector('.credit-sheet__form')
  const consent = creditForm.elements.consent
  const submit = creditForm.querySelector('button[type="submit"]')
  const syncConsent = () => { submit.disabled = !consent.checked }
  consent.addEventListener('change', syncConsent)
  syncConsent()

  const openSheet = (sheet) => {
    if (sheet === creditSheet && desktop.matches) {
      consent.checked = false
      syncConsent()
    }

    sheet.showModal()
    sheet.querySelector('.trim-sheet__scroll').scrollTop = 0
  }

  vehiclePage.querySelectorAll('button[aria-haspopup="dialog"][aria-controls]:not(.vehicle-toggle)').forEach((button) => {
    const sheet = document.getElementById(button.getAttribute('aria-controls'))
    button.addEventListener('click', () => openSheet(sheet))
  })

  vehiclePage.querySelectorAll('.trim-sheet').forEach((sheet) => {
    sheet.querySelectorAll('.trim-sheet__close, [data-sheet-close]').forEach((button) => {
      button.addEventListener('click', () => sheet.close())
    })
    sheet.addEventListener('click', (event) => {
      if (event.target !== sheet) return

      const bounds = sheet.getBoundingClientRect()
      if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) {
        sheet.close()
      }
    })
    sheet.querySelector('[data-trim-offer]')?.addEventListener('click', () => {
      sheet.close()
      if (desktop.matches) {
        openSheet(creditSheet)
        return
      }

      const field = vehiclePage.querySelector('.callback__form input')
      field.focus({ preventScroll: true })
      field.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth' })
    })
  })

  const creditConfirmation = document.getElementById('vehicle-credit-confirmation')
  creditForm.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!creditConfirmation) return

    creditSheet.close()
    openSheet(creditConfirmation)
  })
  vehiclePage.querySelector('.trade-sheet form').addEventListener('submit', (event) => event.preventDefault())
}

document.querySelectorAll('.vehicle-credit__panel').forEach((credit) => {
  let principalPrice = Number(credit.dataset.price)
  const monthlyRate = Number(credit.querySelector('[data-credit-rate]').dataset.creditRate) / 1200
  const deposit = credit.querySelector('#credit-deposit')
  const depositEdit = credit.querySelector('#credit-deposit-edit')
  const term = credit.querySelector('#credit-term')
  const termLabel = credit.querySelector('#credit-term-value')
  const monthly = credit.querySelector('#credit-monthly')
  const vehicles = credit.querySelector('#credit-vehicle-options')
  const preview = credit.hasAttribute('data-credit-preview')
  const previewPayment = monthly.value
  const summaries = credit.closest('main').querySelectorAll('[data-credit-summary]')
  const money = new Intl.NumberFormat('ru-RU')
  const yearsFormat = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'year', unitDisplay: 'long' })
  const monthsFormat = new Intl.NumberFormat('ru-RU', { style: 'unit', unit: 'month', unitDisplay: 'long' })

  const updateCredit = () => {
    const months = term.valueAsNumber
    const years = Math.floor(months / 12)
    const remainingMonths = months % 12
    const termText = remainingMonths
      ? `${yearsFormat.format(years)} ${monthsFormat.format(remainingMonths)}`
      : yearsFormat.format(years)
    depositEdit.value = `${money.format(deposit.valueAsNumber)} ₽`
    deposit.setAttribute('aria-valuetext', depositEdit.value)
    term.setAttribute('aria-valuetext', termText)
    for (const range of [deposit, term]) {
      range.style.setProperty('--range-progress', `${100 * (range.valueAsNumber - range.min) / (range.max - range.min)}%`)
    }
    termLabel.value = termText
    if (preview && (!vehicles || !principalPrice)) {
      monthly.value = previewPayment
      return
    }

    const amount = principalPrice - deposit.valueAsNumber
    const payment = monthlyRate === 0
      ? amount / months
      : amount * monthlyRate / -Math.expm1(-months * Math.log1p(monthlyRate))
    monthly.value = `${money.format(Math.round(payment))} ₽/мес`
    summaries.forEach((summary) => { summary.textContent = monthly.value })
  }

  deposit.addEventListener('input', updateCredit)
  term.addEventListener('input', updateCredit)
  depositEdit.addEventListener('change', () => {
    const digits = depositEdit.value.replace(/\D/g, '')
    if (digits) deposit.value = digits
    updateCredit()
  })
  depositEdit.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') depositEdit.blur()
  })
  credit.querySelector('.vehicle-credit__edit').addEventListener('click', () => {
    depositEdit.focus()
    depositEdit.select()
  })

  if (vehicles) {
    const displayedPrice = credit.querySelector('#credit-vehicle-price')
    const depositLimit = credit.querySelector('#credit-deposit-max')
    const initialDepositMax = deposit.max
    const updateVehicle = () => {
      const selectedPrice = Number(vehicles.querySelector(':checked')?.dataset.price)
      principalPrice = Number.isFinite(selectedPrice) && selectedPrice > 0 ? selectedPrice : 0
      displayedPrice.hidden = !principalPrice
      displayedPrice.textContent = principalPrice ? `${money.format(principalPrice)} ₽` : ''
      deposit.max = principalPrice || initialDepositMax
      depositLimit.textContent = `${money.format(Number(deposit.max))} ₽`
      updateCredit()
    }

    vehicles.addEventListener('change', updateVehicle)
    updateVehicle()
  } else {
    updateCredit()
  }
})

document.querySelectorAll('.field-dropdown').forEach((dropdown) => {
  const trigger = dropdown.querySelector('.field-dropdown__trigger')
  const value = dropdown.querySelector('.field-dropdown__value')
  const options = dropdown.querySelector('.field-dropdown__options')

  options.addEventListener('beforetoggle', (event) => {
    trigger.setAttribute('aria-expanded', String(event.newState === 'open'))
  })

  options.addEventListener('toggle', (event) => {
    if (event.newState === 'open') options.querySelector('input:checked')?.focus()
  })

  options.addEventListener('change', (event) => {
    value.textContent = event.target.nextElementSibling.textContent
  })

  options.addEventListener('click', (event) => {
    if (!event.target.matches('input[type="radio"]')) return

    options.hidePopover()
    trigger.focus()
  })
})

document.querySelectorAll('[data-tabs]').forEach((tabList) => {
  const tabs = [...tabList.querySelectorAll('[role="tab"]')]
  const selectTab = (selected) => {
    tabs.forEach((tab) => {
      const active = tab === selected
      tab.tabIndex = active ? 0 : -1
      tab.setAttribute('aria-selected', String(active))
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
    })
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectTab(tab))
    tab.addEventListener('keydown', (event) => {
      const next = {
        ArrowLeft: (index + tabs.length - 1) % tabs.length,
        ArrowRight: (index + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      }[event.key]
      if (next === undefined) return

      event.preventDefault()
      selectTab(tabs[next])
      tabs[next].focus()
    })
  })
})

document.querySelectorAll('[data-service-sheet]').forEach((creditApplication) => {
  const applicationForm = creditApplication.querySelector('form')
  const applicationConsent = applicationForm.elements.consent
  const applicationSubmit = applicationForm.querySelector('button[type="submit"]')

  const sheetId = creditApplication.id
  document.querySelectorAll(`button[type="button"][aria-controls="${sheetId}"]`).forEach((button) => {
    button.addEventListener('click', () => creditApplication.showModal())
  })

  document.querySelector(`[data-appraisal-sheet="${sheetId}"]`)?.addEventListener('submit', (event) => {
    event.preventDefault()
    creditApplication.showModal()
  })

  creditApplication.querySelector('.trim-sheet__close').addEventListener('click', () => {
    creditApplication.close()
  })

  creditApplication.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return

    event.preventDefault()
    creditApplication.close()
  })

  creditApplication.addEventListener('click', (event) => {
    if (event.target !== creditApplication) return

    const bounds = creditApplication.getBoundingClientRect()
    if (event.clientY < bounds.top || event.clientX < bounds.left || event.clientX > bounds.right) {
      creditApplication.close()
    }
  })

  if (applicationConsent.defaultChecked) {
    applicationConsent.addEventListener('change', () => {
      applicationSubmit.disabled = !applicationConsent.checked
    })
  }
  applicationForm.addEventListener('submit', (event) => event.preventDefault())
})

const promotionCategories = document.querySelectorAll('.promotions-page__categories button')

promotionCategories.forEach((button) => {
  button.addEventListener('click', () => {
    promotionCategories.forEach((category) => {
      category.setAttribute('aria-pressed', String(category === button))
    })
  })
})

const journal = document.querySelector('.journal')

if (journal) {
  const categories = [...journal.querySelectorAll('.journal__category')]
  categories.forEach((category) => {
    category.addEventListener('click', () => {
      categories.forEach((button) => {
        button.setAttribute('aria-pressed', String(button === category))
      })
    })
  })

  const sortTrigger = journal.querySelector('.journal__sort')
  const sortDialog = journal.querySelector('#journal-sort')
  const sortDropdown = journal.querySelector('#journal-sort-dropdown')
  const sortOptions = sortDialog.querySelector('.journal-sort__options')
  const sortDialogContent = sortOptions.parentElement
  const sortValue = sortTrigger.querySelector('.journal__sort-value')
  const desktopSort = matchMedia('(min-width: 1024px)')
  let selectedSort = sortOptions.querySelector('input:checked')

  const placeSortOptions = () => {
    if (desktopSort.matches) {
      if (sortDialog.open) sortDialog.close()
      sortDropdown.append(sortOptions)
      sortTrigger.removeAttribute('aria-haspopup')
      sortTrigger.setAttribute('aria-controls', sortDropdown.id)
      sortTrigger.setAttribute('aria-expanded', 'false')
    } else {
      if (sortDropdown.matches(':popover-open')) sortDropdown.hidePopover()
      sortDialogContent.append(sortOptions)
      sortTrigger.setAttribute('aria-haspopup', 'dialog')
      sortTrigger.setAttribute('aria-controls', sortDialog.id)
      sortTrigger.removeAttribute('aria-expanded')
    }
  }

  placeSortOptions()
  desktopSort.addEventListener('change', placeSortOptions)

  sortTrigger.addEventListener('click', () => {
    selectedSort.checked = true
    if (desktopSort.matches) {
      sortDropdown.togglePopover({ source: sortTrigger })
    } else {
      sortDialog.showModal()
    }
  })

  sortDropdown.addEventListener('beforetoggle', (event) => {
    if (desktopSort.matches) sortTrigger.setAttribute('aria-expanded', String(event.newState === 'open'))
  })

  sortDropdown.addEventListener('toggle', (event) => {
    if (event.newState === 'open' && sortDropdown.matches(':popover-open')) selectedSort.focus({ preventScroll: true })
  })

  sortOptions.querySelectorAll('input').forEach((option) => {
    option.addEventListener('click', () => {
      selectedSort = option
      sortValue.textContent = option.labels[0].textContent.trim()
      if (desktopSort.matches) {
        sortDropdown.hidePopover()
        sortTrigger.focus()
      } else {
        sortDialog.close()
      }
    })
  })
}

const journalArticle = document.querySelector('.journal-article')

if (journalArticle) {
  const indicators = journalArticle.querySelectorAll('.journal-article__progress')
  const articleBody = journalArticle.querySelector('.journal-article__body')
  const header = journalArticle.querySelector('.journal-article__header')
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')

  const updateReadingProgress = () => {
    const body = articleBody.getBoundingClientRect()
    const headerHeight = header.getBoundingClientRect().height
    const progressRange = Math.max(1, body.height - innerHeight + headerHeight)
    const readingProgress = Math.max(0, Math.min(100, (headerHeight - body.top) / progressRange * 100))
    indicators.forEach((indicator) => { indicator.value = readingProgress })
  }

  window.addEventListener('scroll', updateReadingProgress, { passive: true })
  const articleResize = new ResizeObserver(updateReadingProgress)
  articleResize.observe(articleBody)
  updateReadingProgress()

  journalArticle.querySelectorAll('[data-journal-scroll]').forEach((button) => {
    const target = document.getElementById(button.dataset.journalScroll)
    button.addEventListener('click', () => {
      target.focus({ preventScroll: true })
      target.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth' })
    })
  })
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-guest-prompt]')
  if (!button || event.defaultPrevented) return

  const prompt = document.getElementById(button.dataset.guestPrompt)
  if (prompt instanceof HTMLDialogElement && prompt.classList.contains('account-prompt--guest') && !prompt.open) {
    prompt.showModal()
  }
})

{
  const favorites = document.querySelector('.favorites--saved')

  if (favorites) {
    const sort = favorites.querySelector('.favorites__sort')
    const dialog = favorites.querySelector('.favorites__sort-dialog')
    const dropdown = favorites.querySelector('.favorites__sort-dropdown')
    const options = dialog.querySelector('.favorites__sort-options')
    const dialogContent = options.parentElement
    const desktop = matchMedia('(min-width: 1024px)')

    const placeSort = () => {
      if (desktop.matches) {
        if (dialog.open) dialog.close()
        dropdown.append(options)
        sort.popoverTargetElement = dropdown
        sort.removeAttribute('aria-haspopup')
        sort.setAttribute('aria-controls', dropdown.id)
      } else {
        if (dropdown.matches(':popover-open')) dropdown.hidePopover()
        dialogContent.append(options)
        sort.removeAttribute('popovertarget')
        sort.setAttribute('aria-haspopup', 'dialog')
        sort.setAttribute('aria-controls', dialog.id)
      }
    }

    placeSort()
    desktop.addEventListener('change', placeSort)
    sort.addEventListener('click', () => {
      if (!desktop.matches) dialog.showModal()
    })
    dropdown.addEventListener('toggle', (event) => {
      if (event.newState === 'open' && dropdown.matches(':popover-open')) {
        options.querySelector('input:checked')?.focus({ preventScroll: true })
      }
    })
    options.addEventListener('click', (event) => {
      if (!event.target.matches('input[type="radio"]')) return

      sort.querySelector('span').textContent = event.target.labels[0].textContent.trim()
      if (desktop.matches) {
        dropdown.hidePopover()
        sort.focus()
      } else {
        dialog.close()
      }
    })

    const toggle = favorites.querySelector('.favorites__select')
    const selectionCount = favorites.querySelector('.favorites__selection-count')
    const selectAll = favorites.querySelector('.favorites__select-all input')
    const cards = favorites.querySelector('.favorites__cards')
    const choices = [...cards.querySelectorAll('.model-card__selection')]
    const cardControls = cards.querySelectorAll('.model-card__link, .model-card__favorite')
    const actions = favorites.querySelector('.favorites__actions')
    const compare = actions.querySelector('.button--dark')

    const updateSelection = () => {
      const count = choices.filter((choice) => choice.checked).length
      selectionCount.querySelector('span').textContent = count
      selectAll.checked = count === choices.length
      selectAll.indeterminate = count > 0 && count < choices.length
      compare.disabled = count < 2
    }

    toggle.addEventListener('click', () => {
      const selecting = toggle.getAttribute('aria-pressed') === 'false'
      toggle.setAttribute('aria-pressed', String(selecting))
      toggle.textContent = selecting ? 'Отмена' : 'Выбрать'
      sort.hidden = selecting
      selectionCount.hidden = !selecting
      selectAll.closest('label').hidden = !selecting
      actions.inert = !selecting
      cards.classList.toggle('favorites__cards--selecting', selecting)
      for (const control of cardControls) control.inert = selecting
      for (const choice of choices) {
        choice.checked = false
        choice.hidden = !selecting
        choice.labels[0].hidden = !selecting
      }
      updateSelection()
    })

    selectAll.addEventListener('change', () => {
      for (const choice of choices) choice.checked = selectAll.checked
      updateSelection()
    })
    cards.addEventListener('change', updateSelection)
  }
}

{
  const comparison = document.querySelector('.comparison--multiple')

  if (comparison) {
    const columns = [...comparison.querySelectorAll('.comparison__column')]
    const mobileSpecs = comparison.querySelector('#comparison-specs')
    const desktopSpecs = comparison.querySelector('#comparison-desktop-specs')
    const differences = comparison.querySelector('.comparison__toolbar input')
    const desktopDifferences = comparison.querySelector('.comparison__desktop-controls input')
    const catalog = comparison.querySelector('.comparison__catalog')
    const count = columns[0].querySelectorAll('.swiper-slide').length
    const canNavigate = count > 2
    const positions = [0, Math.floor(count / 2)]

    comparison.querySelector('.comparison__count span').textContent = count

    const filterRows = (specs, enabled, readValue) => {
      for (const row of specs.querySelectorAll('.comparison__row')) {
        const values = [...row.querySelectorAll('dd')].map(readValue)
        const known = values.filter((value) => value && value !== '—')
        row.hidden = enabled && new Set(known).size < 2
      }

      for (const group of specs.querySelectorAll('.comparison__group')) {
        group.hidden = !group.querySelector('.comparison__row:not([hidden])')
      }
    }

    const updateRows = () => {
      filterRows(mobileSpecs, differences.checked, (cell, column) => {
        const current = cell.children[positions[column]]
        for (const value of cell.children) value.hidden = value !== current
        return current?.textContent.trim()
      })
      catalog.hidden = !differences.checked
      filterRows(desktopSpecs, desktopDifferences.checked, (cell) => cell.textContent.trim())
    }

    for (const toggle of [differences, desktopDifferences]) {
      toggle.addEventListener('change', () => {
        differences.checked = desktopDifferences.checked = toggle.checked
        updateRows()
      })
    }
    columns.forEach((column, index) => {
      const current = column.querySelector('.comparison__index')
      column.querySelector('.comparison__total').textContent = count
      column.querySelector('.comparison__navigation').hidden = !canNavigate

      const slider = new window.Swiper(column.querySelector('.comparison__slider'), {
        slidesPerView: 1,
        initialSlide: positions[index],
        allowTouchMove: canNavigate,
        speed: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 240,
        navigation: canNavigate ? {
          prevEl: column.querySelector('.comparison__prev'),
          nextEl: column.querySelector('.comparison__next'),
        } : false,
      })

      current.textContent = slider.activeIndex + 1
      slider.on('slideChange', () => {
        positions[index] = slider.activeIndex
        current.textContent = slider.activeIndex + 1
        updateRows()
      })
    })

    comparison.addEventListener('comparison:version', (event) => {
      const { index, values } = event.detail
      for (const row of comparison.querySelectorAll('[data-version-field]')) {
        const cells = row.querySelectorAll('dd')
        const value = values[row.dataset.versionField]
        if (mobileSpecs.contains(row)) {
          for (const cell of cells) {
            if (cell.children[index]) cell.children[index].textContent = value
          }
        } else if (cells[index]) {
          cells[index].textContent = value
        }
      }
      updateRows()
    })

    updateRows()
  }
}

{
  const dialog = document.getElementById('comparison-version')

  if (dialog) {
    const comparison = dialog.closest('.comparison')
    const form = dialog.querySelector('form.comparison-version__form')
    const trims = form.querySelector('.comparison-version__trims')
    const hint = form.querySelector('.comparison-version__hint')
    const confirm = dialog.querySelector('button[form]')
    let activeIndex

    const updateOptions = () => {
      const modification = form.elements.modification.value
      for (const group of trims.querySelectorAll('[data-modification]')) {
        const active = group.dataset.modification === modification
        group.hidden = !active
        for (const option of group.querySelectorAll('input')) {
          option.disabled = !active
          option.checked = false
        }
        if (active && !group.querySelector('input:checked')) {
          group.querySelector('input').checked = true
        }
      }
      hint.hidden = Boolean(modification)
      trims.inert = !modification
      confirm.disabled = !form.elements.trim.value
    }

    comparison.addEventListener('click', (event) => {
      const trigger = event.target.closest('.comparison__version-trigger')
      if (!trigger) return

      const card = trigger.closest('.comparison__card')
      activeIndex = [...card.parentElement.children].indexOf(card)
      form.reset()
      updateOptions()
      dialog.showModal()
      form.scrollTop = 0
    })

    form.addEventListener('change', (event) => {
      if (event.target.name === 'modification') updateOptions()
    })

    form.addEventListener('submit', (event) => {
      event.preventDefault()
      const modification = form.querySelector('[name="modification"]:checked')
      const trim = form.querySelector('[name="trim"]:checked:not(:disabled)')
      if (!modification || !trim) return

      const option = trim.closest('label')
      const values = {
        price: option.querySelector('.comparison-version__price').textContent.trim(),
        trim: option.querySelector('.comparison-version__trim-name').textContent.trim(),
        transmission: modification.dataset.transmission,
        drive: modification.dataset.drive,
        power: modification.dataset.power,
      }

      for (const list of comparison.querySelectorAll('.comparison__slides, .comparison__desktop-cards')) {
        const card = list.children[activeIndex]
        if (!card) continue

        card.querySelector('.model-card__price').textContent = values.price
        const cardTrim = card.querySelector('.comparison__card-trim')
        cardTrim.querySelector('span').textContent = values.trim
        cardTrim.hidden = false
      }
      comparison.dispatchEvent(new CustomEvent('comparison:version', { detail: { index: activeIndex, values } }))
      dialog.close()
    })
  }
}

const phoneForm = document.querySelector('[data-auth-phone]')

if (phoneForm) {
  const phone = phoneForm.elements.phone
  const submit = phoneForm.querySelector('button[type="submit"]')
  const updateSubmit = () => {
    submit.disabled = !phone.validity.valid
  }

  for (const event of ['beforeinput', 'input', 'paste', 'cut', 'keyup', 'change', 'blur']) {
    phone.addEventListener(event, () => requestAnimationFrame(updateSubmit))
  }
  phone.addEventListener('phone-mask:change', updateSubmit)
  phoneForm.addEventListener('submit', (event) => event.preventDefault())
  window.addEventListener('pageshow', updateSubmit)
  updateSubmit()
}

const nameForm = document.querySelector('[data-auth-name]')

if (nameForm) {
  const name = nameForm.elements.namedItem('given-name')
  const submit = nameForm.querySelector('button[type="submit"]')
  const updateSubmit = () => {
    submit.disabled = name.value.trim() === ''
  }

  name.addEventListener('input', updateSubmit)
  name.addEventListener('change', updateSubmit)
  nameForm.addEventListener('submit', (event) => event.preventDefault())
  window.addEventListener('pageshow', updateSubmit)
  updateSubmit()
}

const profileDetails = document.querySelector('.auth__details-toggle')

profileDetails?.addEventListener('click', () => {
  const expanded = profileDetails.getAttribute('aria-expanded') === 'true'
  profileDetails.setAttribute('aria-expanded', String(!expanded))
})

const codeFields = [...document.querySelectorAll('[data-auth-code] input')]

const fillCode = (digits, from) => {
  const start = digits.length === codeFields.length ? 0 : from
  const part = digits.slice(0, codeFields.length - start)

  Array.from(part).forEach((digit, index) => {
    codeFields[start + index].value = digit
  })

  codeFields[Math.min(start + part.length, codeFields.length - 1)].focus()
}

codeFields.forEach((field, index) => {
  field.addEventListener('focus', () => field.select())

  field.addEventListener('input', () => {
    const digits = field.value.replace(/\D/g, '')
    field.value = ''
    if (digits) fillCode(digits.slice(0, codeFields.length), index)
  })

  field.addEventListener('paste', (event) => {
    event.preventDefault()
    const digits = event.clipboardData.getData('text').replace(/\D/g, '')
    if (digits) fillCode(digits.slice(0, codeFields.length), index)
  })

  field.addEventListener('keydown', (event) => {
    if (event.key === 'Backspace' && !field.value && index > 0) {
      event.preventDefault()
      codeFields[index - 1].value = ''
      codeFields[index - 1].focus()
    }
  })
})

const profileSettings = document.querySelector('[data-profile-settings]')
profileSettings?.addEventListener('submit', (event) => event.preventDefault())

const mobileContacts = document.querySelector('.mobile-contacts')

if (mobileContacts) {
  const mobileViewport = window.matchMedia('(max-width: 1023px)')
  const footer = document.querySelector('.footer')
  const footerLogo = footer.querySelector('.footer__credit a')
  const actions = document.querySelectorAll('.mobile-actions')
  const footerLogoGap = 16
  const panelGap = 8
  let contactLift = 0
  let frame = 0

  const updateContacts = () => {
    frame = 0
    if (!mobileViewport.matches) return

    const contacts = mobileContacts.getBoundingClientRect()
    const baseBottom = contacts.bottom + contactLift
    let lift = Math.max(0, baseBottom - footerLogo.getBoundingClientRect().top + footerLogoGap)

    for (const panel of actions) {
      if (panel.inert || panel.hidden) continue
      const area = panel.getBoundingClientRect()
      if (area.width && area.bottom > 0 && area.top < baseBottom && area.bottom > contacts.top + contactLift) {
        lift = Math.max(lift, baseBottom - area.top + panelGap)
      }
    }

    if (lift !== contactLift) {
      contactLift = lift
      mobileContacts.style.setProperty('--contact-lift', lift + 'px')
    }
  }

  const queueContactsUpdate = () => {
    if (!frame) frame = requestAnimationFrame(updateContacts)
  }

  window.addEventListener('scroll', queueContactsUpdate, { passive: true })
  window.addEventListener('resize', queueContactsUpdate)
  document.addEventListener('focusin', queueContactsUpdate)
  document.addEventListener('focusout', queueContactsUpdate)
  const layoutObserver = new ResizeObserver(queueContactsUpdate)
  layoutObserver.observe(document.body)
  layoutObserver.observe(footer)
  actions.forEach((panel) => layoutObserver.observe(panel))
  queueContactsUpdate()
}

document.addEventListener('DOMContentLoaded', function(){ // Аналог $(document).ready(function(){
  
});


// Паралакс мышей ========================================================================================
// const mousePrlx = new MousePRLX({})
// =======================================================================================================

// Фиксированный header ==================================================================================
headerFixed()
// =======================================================================================================

// Использование аккордиона ==================================================================================
// initAccordion('faq__item', 'faq__item-answer', (item, content) => {
//     item.classList.toggle('active')
//     content.classList.toggle('active')
// })

// img.svg в <svg> ==================================================================================
// imgToSvg()
// =======================================================================================================


// togglePopupWindows()
// =======================================================================================================
