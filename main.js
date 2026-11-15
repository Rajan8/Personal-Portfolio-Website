/* ============================================================
   Rajan Lamichhane — Portfolio · shared script (all pages)
   ============================================================ */

/* ---------- contact form (Web3Forms, falls back to email app) ----------
   Setup: get a free access key at https://web3forms.com (enter your email),
   then paste it into the hidden "access_key" field in index.html.        */
(function () {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const status = document.getElementById('formStatus');
  const btn = form.querySelector('button[type="submit"]');
  const EMAIL = 'rajanlami8@gmail.com';

  function show(type, html) {
    status.className = 'form-status show ' + type;
    status.innerHTML = html;
  }
  function mailtoFallback(name, email, message) {
    const subject = encodeURIComponent('Portfolio contact from ' + name);
    const body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
    window.location.href = 'mailto:' + EMAIL + '?subject=' + subject + '&body=' + body;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const message = f.message.value.trim();

    if (!name || !email || !message) {
      show('err', 'Fill in every field before sending.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      show('err', 'That email address doesn\u2019t look right.');
      return;
    }
    if (f.botcheck && f.botcheck.checked) return; // spam bot

    const key = (f.access_key && f.access_key.value) || '';
    if (!key || key.indexOf('YOUR_') === 0) {
      // No key configured yet: open the visitor's email app instead.
      mailtoFallback(name, email, message);
      return;
    }

    btn.disabled = true;
    const label = btn.textContent;
    btn.textContent = 'Sending\u2026';
    status.className = 'form-status';

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form)
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.success) throw new Error(data.message || 'Send failed');
        form.reset();
        show('ok', 'Thanks, ' + name.split(' ')[0].replace(/[<>&]/g, '') + '! Your message is on its way. I\u2019ll reply by email soon.');
      })
      .catch(function () {
        show('err', 'Couldn\u2019t send right now. Please email me directly at <a href="mailto:' + EMAIL + '">' + EMAIL + '</a>.');
      })
      .finally(function () {
        btn.disabled = false;
        btn.textContent = label;
      });
  });
})();

/* ---------- mobile menu ---------- */
(function () {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.getElementById('site-links');
  if (!toggle || !links) return;
  function setOpen(open) {
    links.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setOpen(!links.classList.contains('open')); });
  links.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.site-nav')) setOpen(false);
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', function () { setOpen(false); });
})();

/* ---------- scroll progress, back-to-top ---------- */
(function () {
  const bar = document.querySelector('.scroll-progress');
  const topBtn = document.querySelector('.to-top');
  let ticking = false;
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (topBtn) topBtn.classList.toggle('show', y > 600);
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
  if (topBtn) topBtn.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
})();

/* ---------- highlight current section in nav ---------- */
(function () {
  if (!('IntersectionObserver' in window)) return;
  const navLinks = Array.from(document.querySelectorAll('nav.links a[href^="#"]'));
  const map = new Map();
  navLinks.forEach(function (a) {
    const id = a.getAttribute('href').slice(1);
    const sec = id === 'top' ? document.querySelector('.hero') : document.getElementById(id);
    if (sec) map.set(sec, a);
  });
  const io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      navLinks.forEach(function (a) { a.classList.remove('active'); });
      map.get(entry.target).classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach(function (_, sec) { io.observe(sec); });
})();

/* ---------- reveal on scroll + stat counters ---------- */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window)) return;

  const targets = document.querySelectorAll(
    '.section-head, .spec-card, .tl-item, .achieve-item, .skill-block, .readout, .stat-strip, .cad-callout, .contact-list, .contact-form, .cad-card, .proj-step, .proj-cover, .proj-pager'
  );
  targets.forEach(function (el) { el.classList.add('reveal'); });
  const revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      revealIO.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  targets.forEach(function (el) { revealIO.observe(el); });

  if (reduceMotion) return;
  const nums = document.querySelectorAll('.stat-num[data-count]');
  const countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = parseInt(el.dataset.count, 10);
      const start = performance.now();
      const dur = 900;
      (function step(now) {
        const t = Math.min((now - start) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - t, 3)));
        if (t < 1) requestAnimationFrame(step);
      })(start);
      countIO.unobserve(el);
    });
  }, { threshold: 0.6 });
  nums.forEach(function (el) { countIO.observe(el); });
})();

/* ---------- copy email ---------- */
(function () {
  const toast = document.querySelector('.toast');
  let hideTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
  }
  document.querySelectorAll('.copy-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const text = btn.dataset.copy;
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(
          function () { showToast('Email copied to clipboard'); },
          function () { showToast(text); }
        );
      } else {
        showToast(text);
      }
    });
  });
})();

(function () {
  const el = document.getElementById('typewriter');
  if (!el) return;
  const words = ['Robotics', 'Mechatronics', 'Machine Learning', 'Arduino', 'Python', 'Fusion 360', 'Electronics', 'C'];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) { el.textContent = words[0]; return; }

  let wordIndex = 0, charIndex = 0, deleting = false;
  const typeSpeed = 90, deleteSpeed = 45, holdTime = 1300, gapTime = 300;

  function tick() {
    const word = words[wordIndex];
    if (!deleting) {
      charIndex++;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === word.length) {
        deleting = true;
        setTimeout(tick, holdTime);
        return;
      }
      setTimeout(tick, typeSpeed);
    } else {
      charIndex--;
      el.textContent = word.slice(0, charIndex);
      if (charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(tick, gapTime);
        return;
      }
      setTimeout(tick, deleteSpeed);
    }
  }
  tick();
})();
