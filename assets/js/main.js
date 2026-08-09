/* =========================================================
   Blask — skrypty strony
   Menu mobilne, animacje wejścia, liczniki, walidacja formularzy
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------
     Rok w stopce
     -------------------------------------------------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --------------------------------------------------
     Menu mobilne
     -------------------------------------------------- */
  var toggle = document.getElementById('nav-toggle');
  var nav = document.getElementById('nav');

  function closeNav() {
    if (!nav || !toggle) return;
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Otwórz menu');
  }

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Zamknij menu' : 'Otwórz menu');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeNav();
    });

    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('is-open')) return;
      if (nav.contains(e.target) || toggle.contains(e.target)) return;
      closeNav();
    });
  }

  /* --------------------------------------------------
     Cień nagłówka po przewinięciu
     -------------------------------------------------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --------------------------------------------------
     Animacje wejścia sekcji
     -------------------------------------------------- */
  var revealables = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        el.style.transitionDelay = Math.min(i * 70, 280) + 'ms';
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.12 });

    revealables.forEach(function (el) { revealObserver.observe(el); });
  }

  /* --------------------------------------------------
     Liczniki w sekcji „Dlaczego Blask”
     -------------------------------------------------- */
  var counters = document.querySelectorAll('[data-count]');

  function formatNumber(value) {
    return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function animateCounter(el) {
    var target = parseInt(el.dataset.count, 10) || 0;
    var suffix = el.dataset.suffix || '';

    if (reduceMotion) {
      el.textContent = formatNumber(target) + suffix;
      return;
    }

    var duration = 1400;
    var start = null;

    function frame(now) {
      if (start === null) start = now;
      var progress = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(target * eased)) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if (!('IntersectionObserver' in window)) {
      counters.forEach(animateCounter);
    } else {
      var counterObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        });
      }, { threshold: 0.5 });

      counters.forEach(function (el) { counterObserver.observe(el); });
    }
  }

  /* --------------------------------------------------
     Podświetlanie aktywnej pozycji w menu
     -------------------------------------------------- */
  var sections = Array.prototype.slice.call(
    document.querySelectorAll('main section[id]')
  );
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll('.nav-list a[href^="#"]')
  );

  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle(
            'is-active',
            link.getAttribute('href') === '#' + entry.target.id
          );
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* --------------------------------------------------
     Walidacja formularzy
     -------------------------------------------------- */
  var PHONE_RE = /^(\+?48)?[\s-]?(\d[\s-]?){9}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

  function setError(input, message) {
    var holder = document.querySelector('[data-error-for="' + input.id + '"]');
    input.classList.toggle('has-error', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (holder) {
      holder.textContent = message || '';
      holder.classList.toggle('is-visible', Boolean(message));
    }
  }

  function validateField(input) {
    var value = (input.value || '').trim();

    if (input.required && input.type === 'checkbox' && !input.checked) {
      return 'To pole jest wymagane.';
    }
    if (input.required && input.type !== 'checkbox' && !value) {
      return 'To pole jest wymagane.';
    }
    if (input.type === 'tel' && value && !PHONE_RE.test(value)) {
      return 'Podaj numer w formacie 600 000 000.';
    }
    if (input.type === 'email' && value && !EMAIL_RE.test(value)) {
      return 'Podaj poprawny adres e-mail.';
    }
    if (input.type === 'number' && value) {
      var num = Number(value);
      if (!isFinite(num) || num <= 0) return 'Podaj liczbę większą od zera.';
    }
    if (input.id === 'f-name' && value && value.length < 3) {
      return 'Podaj imię i nazwisko.';
    }
    return '';
  }

  function setupForm(form, statusEl, successText) {
    if (!form) return;

    var fields = Array.prototype.slice.call(
      form.querySelectorAll('input, select, textarea')
    );

    fields.forEach(function (input) {
      input.addEventListener('blur', function () {
        setError(input, validateField(input));
      });
      input.addEventListener('input', function () {
        if (input.classList.contains('has-error')) {
          setError(input, validateField(input));
        }
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var firstInvalid = null;
      fields.forEach(function (input) {
        var message = validateField(input);
        setError(input, message);
        if (message && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        if (statusEl) {
          statusEl.textContent = 'Popraw zaznaczone pola i spróbuj ponownie.';
          statusEl.classList.add('is-error');
        }
        firstInvalid.focus();
        return;
      }

      // Demo: brak backendu. Podłącz tu wysyłkę do własnego endpointu,
      // np. fetch('/api/wycena', { method: 'POST', body: new FormData(form) }).
      var submitBtn = form.querySelector('button[type="submit"]');
      var originalLabel = submitBtn ? submitBtn.textContent : '';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Wysyłanie…';
      }

      window.setTimeout(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalLabel;
        }
        if (statusEl) {
          statusEl.textContent = successText;
          statusEl.classList.remove('is-error');
        }
        form.reset();
      }, 700);
    });
  }

  setupForm(
    document.getElementById('quick-form'),
    document.getElementById('quick-status'),
    'Dziękujemy! Oddzwonimy w ciągu 15 minut.'
  );

  setupForm(
    document.getElementById('quote-form'),
    document.getElementById('quote-status'),
    'Zapytanie wysłane. Wycenę odeślemy w ciągu 2 godzin roboczych.'
  );
})();
