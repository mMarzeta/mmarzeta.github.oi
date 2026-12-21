(function () {
  'use strict';

  function updateHeaderHeightVar() {
    var header = document.querySelector('.site-header');
    if (!header) return;
    var height = Math.round(header.getBoundingClientRect().height);
    if (height > 0) {
      document.documentElement.style.setProperty('--header-h', height + 'px');
    }
  }

  function initMobileNav() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;

    function closeMenu() {
      nav.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });
  }

  function updateYearRange() {
    var yearEl = document.getElementById('year-range');
    if (!yearEl) return;
    var currentYear = new Date().getFullYear();
    var startYear = yearEl.getAttribute('data-start') || String(currentYear);
    yearEl.textContent =
      String(startYear) === String(currentYear)
        ? String(startYear)
        : startYear + '–' + currentYear;
  }

  function initContactFormValidation() {
    var form = document.querySelector('.contact-form');
    if (!form) return;

    var fields = Array.prototype.slice.call(
      form.querySelectorAll('input[required], textarea[required]')
    );

    function validateField(field) {
      var value = field.value.trim();
      var isValid = true;

      if (!value) {
        isValid = false;
      } else if (field.type === 'email') {
        isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      }

      field.classList.toggle('is-invalid', !isValid);
      field.setAttribute('aria-invalid', String(!isValid));
      return isValid;
    }

    fields.forEach(function (field) {
      field.addEventListener('input', function () {
        if (field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
      field.addEventListener('blur', function () {
        if (field.value.trim() !== '') {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', function (event) {
      var firstInvalid = null;
      fields.forEach(function (field) {
        if (!validateField(field) && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        event.preventDefault();
        firstInvalid.focus();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    updateHeaderHeightVar();
    window.addEventListener('resize', updateHeaderHeightVar);
    initMobileNav();
    updateYearRange();
    initContactFormValidation();
  });
})();
