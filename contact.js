/* =============================================================
   contact.js — Contact page specific JS
   - Full form validation (JS + :user-invalid CSS)
   - Toast notification system
   - Character counter for textarea
   ============================================================= */

(function () {
  'use strict';

  /* ===========================================================
     TOAST SYSTEM
     =========================================================== */
  const toastContainer = document.getElementById('toast-container');

  /**
   * Show a toast notification.
   * @param {'success'|'error'} type
   * @param {string} title
   * @param {string} message
   */
  function showToast(type, title, message) {
    if (!toastContainer) return;

    const icons = { success: '✅', error: '❌' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <div class="toast-body">
        <div class="toast-title">${title}</div>
        <div class="toast-msg">${message}</div>
      </div>
    `;

    toastContainer.appendChild(toast);

    // Auto-remove after 5s
    const removeToast = () => {
      toast.style.animation = 'slideOut 0.3s ease forwards';
      toast.addEventListener('animationend', () => toast.remove(), { once: true });
    };

    setTimeout(removeToast, 5000);
  }

  /* ===========================================================
     FORM VALIDATION
     =========================================================== */
  const form = document.getElementById('contactForm');
  if (!form) return;

  // ---------- Validation rules ----------
  const validators = {
    name: {
      el: () => form.elements['name'],
      errorId: 'name-error',
      validate(el) {
        if (!el.value.trim()) return 'Please enter your full name.';
        if (el.value.trim().length < 2) return 'Name must be at least 2 characters.';
        return null; // valid
      }
    },
    email: {
      el: () => form.elements['email'],
      errorId: 'email-error',
      validate(el) {
        if (!el.value.trim()) return 'Please enter your email address.';
        // RFC 5322 simplified
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!re.test(el.value.trim())) return 'Please enter a valid email address.';
        return null;
      }
    },
    subject: {
      el: () => form.elements['subject'],
      errorId: 'subject-error',
      validate(el) {
        if (!el.value) return 'Please select a subject.';
        return null;
      }
    },
    message: {
      el: () => form.elements['message'],
      errorId: 'message-error',
      validate(el) {
        if (!el.value.trim()) return 'Please write a message.';
        if (el.value.trim().length < 10) return 'Message must be at least 10 characters.';
        return null;
      }
    },
    privacy: {
      el: () => form.elements['privacy'],
      errorId: 'privacy-error',
      validate(el) {
        if (!el.checked) return 'You must agree to the Privacy Policy.';
        return null;
      }
    }
  };

  // ---------- Apply/clear error state on a field ----------
  function setError(field, errorMsg) {
    const el = field.el();
    const errorEl = document.getElementById(field.errorId);

    if (errorMsg) {
      el.classList.add('js-invalid');
      el.classList.remove('js-valid');
      el.setAttribute('aria-invalid', 'true');
      if (errorEl) {
        errorEl.style.display = 'flex';
        errorEl.innerHTML = `<span aria-hidden="true">⚠️</span> ${errorMsg}`;
      }
    } else {
      el.classList.remove('js-invalid');
      if (el.type !== 'checkbox') el.classList.add('js-valid');
      el.removeAttribute('aria-invalid');
      if (errorEl) errorEl.style.display = 'none';
    }
  }

  // ---------- Validate a single field ----------
  function validateField(fieldKey) {
    const field = validators[fieldKey];
    if (!field) return true;

    const el = field.el();
    if (!el) return true;

    const error = field.validate(el);
    setError(field, error);
    return error === null;
  }

  // ---------- Validate entire form ----------
  function validateAll() {
    let allValid = true;
    let firstInvalidEl = null;

    Object.keys(validators).forEach(key => {
      const valid = validateField(key);
      if (!valid) {
        allValid = false;
        if (!firstInvalidEl) firstInvalidEl = validators[key].el();
      }
    });

    if (firstInvalidEl) {
      firstInvalidEl.focus();
      firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return allValid;
  }

  // ---------- Real-time validation on blur ----------
  Object.keys(validators).forEach(key => {
    const field = validators[key];
    const el = field.el();
    if (!el) return;

    const eventType = (el.type === 'checkbox') ? 'change' : 'blur';

    el.addEventListener(eventType, () => validateField(key));

    // Clear errors as user types/changes
    if (el.type !== 'checkbox') {
      el.addEventListener('input', () => {
        if (el.classList.contains('js-invalid')) {
          validateField(key);
        }
      });
    }
  });

  // ---------- Submit ----------
  form.addEventListener('submit', function (e) {
    e.preventDefault();

    if (!validateAll()) {
      showToast('error', 'Incomplete Form', 'Please fill in all required fields correctly.');
      return;
    }

    // Simulate async submission
    const submitBtn  = document.getElementById('submit-btn');
    const btnText    = submitBtn.querySelector('.btn-text');
    const btnIcon    = submitBtn.querySelector('.btn-icon');
    const btnSpinner = submitBtn.querySelector('.btn-spinner');

    submitBtn.disabled  = true;
    btnText.textContent = 'Sending…';
    btnIcon.style.display    = 'none';
    btnSpinner.style.display = 'inline';

    setTimeout(() => {
      submitBtn.disabled  = false;
      btnText.textContent = 'Send Message';
      btnIcon.style.display    = 'inline';
      btnSpinner.style.display = 'none';

      // Clear form
      form.reset();
      Object.keys(validators).forEach(key => {
        const field = validators[key];
        const el = field.el();
        if (el) {
          el.classList.remove('js-invalid', 'js-valid');
          el.removeAttribute('aria-invalid');
        }
        const errorEl = document.getElementById(field.errorId);
        if (errorEl) errorEl.style.display = 'none';
      });

      // Reset char counter
      if (charCount) charCount.textContent = '0 / 500';

      showToast('success', 'Message Sent! 🎉', "We'll get back to you within 24 hours.");
    }, 1800);
  });

  /* ===========================================================
     CHARACTER COUNTER
     =========================================================== */
  const messageArea = form.elements['message'];
  const charCount   = document.getElementById('char-count');
  const MAX_CHARS   = 500;

  if (messageArea && charCount) {
    messageArea.setAttribute('maxlength', MAX_CHARS);

    messageArea.addEventListener('input', () => {
      const len = messageArea.value.length;
      charCount.textContent = `${len} / ${MAX_CHARS}`;
      charCount.classList.toggle('near-limit', len >= MAX_CHARS * 0.8 && len < MAX_CHARS);
      charCount.classList.toggle('at-limit',   len >= MAX_CHARS);
    });
  }

})();
