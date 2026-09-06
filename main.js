/* ===========================================================
   LaxmiCred Finance — Central JavaScript
=========================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      navToggle.classList.toggle('active');
      navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', navLinks.classList.contains('open'));
    });
  }

  /* ---------- Mobile dropdown (Loans) toggle ---------- */
  var dropdownParents = document.querySelectorAll('.has-dropdown > a.nav-link');
  dropdownParents.forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (window.innerWidth <= 760) {
        e.preventDefault();
        var parent = link.parentElement;
        var wasOpen = parent.classList.contains('open');
        document.querySelectorAll('.has-dropdown.open').forEach(function (el) {
          el.classList.remove('open');
        });
        if (!wasOpen) parent.classList.add('open');
      }
    });
  });

  /* Close mobile menu when a normal (non-dropdown-toggle) link is clicked */
  document.querySelectorAll('.nav-links a:not(.has-dropdown > a)').forEach(function (link) {
    link.addEventListener('click', function () {
      if (window.innerWidth <= 760) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('active');
      }
    });
  });

  /* Close mobile menu on outside click */
  document.addEventListener('click', function (e) {
    if (window.innerWidth <= 760 && navLinks && navToggle) {
      if (!navLinks.contains(e.target) && !navToggle.contains(e.target) && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        navToggle.classList.remove('active');
      }
    }
  });

  /* ---------- Highlight active nav link ---------- */
  var currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a.nav-link, .sidebar-list a').forEach(function (link) {
    var href = link.getAttribute('href') || '';
    var file = href.split('/').pop();
    if (file === currentPage && currentPage !== '') {
      link.classList.add('active');
      if (link.closest('li')) link.closest('li').classList.add('active');
    }
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    if (!q || !a) return;

    a.style.maxHeight = '0px';

    q.addEventListener('click', function () {
      var isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach(function (openItem) {
        if (openItem !== item) {
          openItem.classList.remove('open');
          var openA = openItem.querySelector('.faq-a');
          if (openA) openA.style.maxHeight = '0px';
        }
      });

      if (isOpen) {
        item.classList.remove('open');
        a.style.maxHeight = '0px';
      } else {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 40 + 'px';
      }
    });
  });

  /* ---------- Generic form validation helper ---------- */
  function showError(group, message) {
    group.classList.add('invalid');
    var msg = group.querySelector('.error-msg');
    if (msg) msg.textContent = message;
  }

  function clearError(group) {
    group.classList.remove('invalid');
    var msg = group.querySelector('.error-msg');
    if (msg) msg.textContent = '';
  }

  function isValidMobile(value) {
    return /^[6-9]\d{9}$/.test(value.trim());
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
  }

  function validateForm(form) {
    var valid = true;
    var groups = form.querySelectorAll('.form-group');

    groups.forEach(function (group) {
      var field = group.querySelector('input, select, textarea');
      if (!field) return;

      clearError(group);

      var required = field.hasAttribute('required');
      var value = field.value ? field.value.trim() : '';

      if (required && value === '') {
        showError(group, 'This field is required.');
        valid = false;
        return;
      }

      if (field.type === 'tel' && value !== '') {
        if (!isValidMobile(value)) {
          showError(group, 'Enter a valid 10-digit mobile number.');
          valid = false;
        }
      }

      if (field.type === 'email' && value !== '') {
        if (!isValidEmail(value)) {
          showError(group, 'Enter a valid email address.');
          valid = false;
        }
      }
    });

    return valid;
  }

  /* ---------- Netlify form submit helper ---------- */
  function submitNetlifyForm(form, successId) {
    var successBox = document.getElementById(successId);
    var body = new URLSearchParams(new FormData(form)).toString();
    var submitURL = form.getAttribute('action') || window.location.pathname;
    return fetch(submitURL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function (response) {
      if (!response.ok) throw new Error('Form submission failed');
      form.reset();
      if (successBox) {
        successBox.classList.add('show');
        successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Apply form ---------- */
  var applyForm = document.getElementById('applyForm');
  if (applyForm) {
    applyForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = applyForm.querySelector('button[type="submit"]');

      if (validateForm(applyForm)) {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Submitting…'; }

        /*
         * Build the WhatsApp message BEFORE resetting the form.
         * The application is first saved to Netlify Forms, then WhatsApp
         * opens with the customer's actual application details.
         */
        var formData = new FormData(applyForm);

        var name = formData.get('aName') || '';
        var mobile = formData.get('aMobile') || '';
        var email = formData.get('aEmail') || '';
        var city = formData.get('aCity') || '';
        var loanProduct = formData.get('loanProduct') || '';
        var loanAmount = formData.get('loanAmount') || '';
        var employmentType = formData.get('employmentType') || '';
        var message = formData.get('aMessage') || '';

        var whatsappMessage =
          'Hello LaxmiCred Finance,\n\n' +
          'New Loan Application\n\n' +
          'Name: ' + name + '\n' +
          'Mobile: ' + mobile + '\n' +
          'Email: ' + (email || 'Not provided') + '\n' +
          'City: ' + city + '\n' +
          'Loan Product: ' + loanProduct + '\n' +
          'Loan Amount: ' + loanAmount + '\n' +
          'Employment Type: ' + employmentType + '\n' +
          'Message: ' + (message || 'Not provided') + '\n\n' +
          'Please contact me regarding this application.';

        var whatsappURL =
          'https://wa.me/919327859295?text=' +
          encodeURIComponent(whatsappMessage);

        submitNetlifyForm(applyForm, 'applySuccess').then(function () {
          /*
           * Go to WhatsApp only after Netlify confirms the submission.
           * Using location.href avoids popup blockers on mobile browsers.
           */
          window.location.href = whatsappURL;
        }).catch(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Application';
          }
          alert('Sorry, your application could not be submitted. Please try again or contact us on WhatsApp.');
        }).finally(function () {
          if (submitBtn && document.visibilityState !== 'hidden') {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit Application';
          }
        });
      } else {
        var firstInvalid = applyForm.querySelector('.form-group.invalid');
        if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Contact form ---------- */
  var contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var submitBtn = contactForm.querySelector('button[type="submit"]');
      if (validateForm(contactForm)) {
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Sending…'; }
        submitNetlifyForm(contactForm, 'contactSuccess').catch(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
          alert('Sorry, your message could not be submitted. Please try again or contact us on WhatsApp.');
        }).finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = 'Send Message'; }
        });
      } else {
        var firstInvalid = contactForm.querySelector('.form-group.invalid');
        if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  /* ---------- Live-clear error on input ---------- */
  document.querySelectorAll('.form-group input, .form-group select, .form-group textarea').forEach(function (field) {
    field.addEventListener('input', function () {
      var group = field.closest('.form-group');
      if (group && group.classList.contains('invalid')) clearError(group);
    });
    field.addEventListener('change', function () {
      var group = field.closest('.form-group');
      if (group && group.classList.contains('invalid')) clearError(group);
    });
  });

  /* ---------- Pre-fill loan product on Apply page via query string ---------- */
  var params = new URLSearchParams(window.location.search);
  var productParam = params.get('product');
  var productSelect = document.getElementById('loanProduct');
  if (productParam && productSelect) {
    for (var i = 0; i < productSelect.options.length; i++) {
      if (productSelect.options[i].value === productParam) {
        productSelect.selectedIndex = i;
        break;
      }
    }
  }

});
