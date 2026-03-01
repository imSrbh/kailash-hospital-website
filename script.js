// ===== Mobile Menu Toggle =====
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  navLinks.classList.toggle('active');
  document.body.style.overflow = navLinks.classList.contains('active') ? 'hidden' : '';
}

// Close mobile menu when clicking a link
document.addEventListener('DOMContentLoaded', function () {
  const navLinks = document.querySelectorAll('.nav-links a:not(.dropdown > a)');
  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const nav = document.getElementById('navLinks');
      if (nav.classList.contains('active')) {
        nav.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  });

  // Close menu on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      const nav = document.getElementById('navLinks');
      if (nav.classList.contains('active')) {
        nav.classList.remove('active');
        document.body.style.overflow = '';
      }
    }
  });
});

// ===== Scroll to Top Button =====
(function () {
  var scrollBtn = document.getElementById('scrollTop');
  if (!scrollBtn) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  });

  scrollBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

// ===== Fade-in on Scroll (Intersection Observer) =====
(function () {
  var fadeElements = document.querySelectorAll('.fade-in');
  if (!fadeElements.length) return;

  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    fadeElements.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    fadeElements.forEach(function (el) {
      el.classList.add('visible');
    });
  }
})();

// ===== Sticky Header Shadow on Scroll =====
(function () {
  var header = document.querySelector('.header');
  if (!header) return;

  window.addEventListener('scroll', function () {
    if (window.scrollY > 10) {
      header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.12)';
    } else {
      header.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)';
    }
  });
})();

// ===== Contact Form Handler =====
(function () {
  var form = document.querySelector('.contact-form form');
  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = form.querySelector('#name');
    var phone = form.querySelector('#phone');
    var email = form.querySelector('#email');
    var department = form.querySelector('#department');
    var message = form.querySelector('#message');

    if (!name.value.trim() || !phone.value.trim()) {
      showFormMessage('Please fill in all required fields.', 'error');
      return;
    }

    var phoneRegex = /^[+]?[\d\s-]{10,15}$/;
    if (!phoneRegex.test(phone.value.trim())) {
      showFormMessage('Please enter a valid phone number.', 'error');
      return;
    }

    if (email.value.trim()) {
      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.value.trim())) {
        showFormMessage('Please enter a valid email address.', 'error');
        return;
      }
    }

    var whatsappMsg = 'Hello, I would like to book an appointment.';
    whatsappMsg += '\n\nName: ' + name.value.trim();
    whatsappMsg += '\nPhone: ' + phone.value.trim();
    if (email.value.trim()) whatsappMsg += '\nEmail: ' + email.value.trim();
    if (department.value) whatsappMsg += '\nDepartment: ' + department.options[department.selectedIndex].text;
    if (message.value.trim()) whatsappMsg += '\nMessage: ' + message.value.trim();

    var whatsappUrl =
      'https://wa.me/918601475620?text=' + encodeURIComponent(whatsappMsg);

    showFormMessage(
      'Thank you! Redirecting you to WhatsApp to confirm your inquiry...',
      'success'
    );

    setTimeout(function () {
      window.open(whatsappUrl, '_blank');
    }, 1500);

    form.reset();
  });

  function showFormMessage(msg, type) {
    var existing = form.querySelector('.form-message');
    if (existing) existing.remove();

    var div = document.createElement('div');
    div.className = 'form-message';
    div.textContent = msg;
    div.style.cssText =
      'padding:14px 20px;border-radius:8px;margin-bottom:20px;font-weight:500;font-size:0.92rem;' +
      (type === 'success'
        ? 'background:#e8f5e9;color:#1a6e3a;border:1px solid #a5d6a7;'
        : 'background:#fce4ec;color:#c0392b;border:1px solid #ef9a9a;');

    form.insertBefore(div, form.firstChild);

    setTimeout(function () {
      if (div.parentNode) {
        div.style.transition = 'opacity 0.3s ease';
        div.style.opacity = '0';
        setTimeout(function () {
          if (div.parentNode) div.remove();
        }, 300);
      }
    }, 5000);
  }
})();

// ===== Language Toggle Placeholder =====
function toggleLanguage() {
  var btn = document.querySelector('.lang-toggle');
  if (!btn) return;

  if (btn.textContent.trim().indexOf('हिंदी') === 0) {
    btn.textContent = 'English / हिंदी';
    showLangToast('हिंदी भाषा जल्द उपलब्ध होगी (Hindi coming soon)');
  } else {
    btn.textContent = 'हिंदी / English';
    showLangToast('English language selected');
  }
}

function showLangToast(msg) {
  var existing = document.querySelector('.lang-toast');
  if (existing) existing.remove();

  var toast = document.createElement('div');
  toast.className = 'lang-toast';
  toast.textContent = msg;
  toast.style.cssText =
    'position:fixed;top:80px;left:50%;transform:translateX(-50%);' +
    'background:#1a1a2e;color:white;padding:12px 28px;border-radius:50px;' +
    'font-size:0.9rem;font-weight:500;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,0.2);' +
    'opacity:0;transition:opacity 0.3s ease;';

  document.body.appendChild(toast);
  requestAnimationFrame(function () {
    toast.style.opacity = '1';
  });

  setTimeout(function () {
    toast.style.opacity = '0';
    setTimeout(function () {
      if (toast.parentNode) toast.remove();
    }, 300);
  }, 2500);
}

// ===== Animated Counter for Stats =====
(function () {
  var statNumbers = document.querySelectorAll('.stat-item .number');
  if (!statNumbers.length) return;

  function animateCounter(el) {
    var text = el.textContent.trim();
    var suffix = text.replace(/[\d.]/g, '');
    var num = parseFloat(text);

    if (isNaN(num)) return;

    var duration = 1500;
    var startTime = null;
    var isFloat = text.indexOf('.') !== -1;

    el.textContent = '0' + suffix;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = eased * num;

      if (isFloat) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.floor(current) + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = text;
      }
    }

    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var numbers = entry.target.querySelectorAll('.stat-item .number');
            numbers.forEach(animateCounter);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    var statsContainer = document.querySelector('.hero-stats');
    if (statsContainer) {
      counterObserver.observe(statsContainer);
    }
  }
})();

// ===== Smooth Scroll for Anchor Links =====
document.addEventListener('click', function (e) {
  var link = e.target.closest('a[href^="#"]');
  if (!link) return;

  var targetId = link.getAttribute('href');
  if (targetId === '#') return;

  var target = document.querySelector(targetId);
  if (target) {
    e.preventDefault();
    var headerHeight = document.querySelector('.header')
      ? document.querySelector('.header').offsetHeight
      : 0;
    var top = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
    window.scrollTo({ top: top, behavior: 'smooth' });
  }
});
