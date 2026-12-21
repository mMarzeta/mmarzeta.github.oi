(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var form = document.querySelector('.contact-form');
    if (!form) return;

    var submitBtn = form.querySelector('button[type="submit"]');
    var statusEl = form.querySelector('.form-status');
    var pageLoadedAt = Date.now();
    var isSubmitting = false;

    function showStatus(type, message) {
      if (!statusEl) return;
      statusEl.textContent = message;
      statusEl.className = 'form-status form-status--' + type;
      statusEl.hidden = false;
    }

    function clearStatus() {
      if (!statusEl) return;
      statusEl.textContent = '';
      statusEl.className = 'form-status';
      statusEl.hidden = true;
    }

    form.addEventListener('submit', function (event) {
      if (event.defaultPrevented || isSubmitting) {
        event.preventDefault();
        return;
      }

      event.preventDefault();
      clearStatus();
      isSubmitting = true;

      var originalLabel = submitBtn ? submitBtn.textContent : '';
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Wysyłanie…';
      }

      var getVal = function (name) {
        var el = form.elements.namedItem(name);
        return el && typeof el.value === 'string' ? el.value.trim() : '';
      };

      var payload = {
        imie_i_nazwisko: getVal('imie_i_nazwisko'),
        email: getVal('email'),
        telefon: getVal('telefon'),
        opis: getVal('opis'),
        _honey: getVal('_honey'),
        elapsed_ms: Math.max(0, Date.now() - pageLoadedAt)
      };

      fetch(form.action, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(function (response) {
          return response
            .json()
            .catch(function () {
              return {};
            })
            .then(function (data) {
              return { ok: response.ok, status: response.status, data: data };
            });
        })
        .then(function (result) {
          if (result.ok && result.data && result.data.ok) {
            showStatus(
              'success',
              result.data.message ||
                'Dziękujemy! Wiadomość została wysłana. Skontaktujemy się wkrótce.'
            );
            form.reset();
            form.querySelectorAll('.is-invalid').forEach(function (el) {
              el.classList.remove('is-invalid');
              el.setAttribute('aria-invalid', 'false');
            });
            pageLoadedAt = Date.now();
            return;
          }

          if (result.status === 422 && result.data && result.data.fields) {
            Object.keys(result.data.fields).forEach(function (fieldName) {
              var field = form.elements.namedItem(fieldName);
              if (field && field.classList) {
                field.classList.add('is-invalid');
                field.setAttribute('aria-invalid', 'true');
              }
            });
          }

          var errorMsg =
            (result.data && result.data.error) ||
            'Nie udało się wysłać wiadomości. Proszę spróbować ponownie lub zadzwonić pod numer +48 536 390 990.';
          showStatus('error', errorMsg);
        })
        .catch(function () {
          showStatus(
            'error',
            'Brak połączenia z serwerem. Proszę spróbować ponownie lub skontaktować się telefonicznie (+48 536 390 990) albo mailowo (adwokat@marzena-litewka.pl).'
          );
        })
        .finally(function () {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalLabel;
          }
        });
    });
  });
})();
