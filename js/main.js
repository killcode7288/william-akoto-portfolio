(function () {
  'use strict';

  /* ---------- light / dark theme toggle ---------- */
  var root = document.documentElement;
  var themeBtn = document.getElementById('themeToggle');
  function syncThemeBtn() {
    var dark = root.getAttribute('data-bs-theme') === 'dark';
    themeBtn.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  if (themeBtn) {
    syncThemeBtn();
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-bs-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      syncThemeBtn();
    });
    // follow the OS setting until the visitor picks one themselves
    if (window.matchMedia) {
      matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        var saved = null;
        try { saved = localStorage.getItem('theme'); } catch (err) {}
        if (!saved) { root.setAttribute('data-bs-theme', e.matches ? 'dark' : 'light'); syncThemeBtn(); }
      });
    }
  }

  /* ---------- footer year ---------- */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- skill wheel: six equal segments, titles from the client review ---------- */
  var SEGMENTS = [
    { label: ['Strategic', 'Communications'],             color: '#0f9d7a', icon: '\uF254' }, // chat-quote
    { label: ['Marketing'],                               color: '#6b4a3f', icon: '\uF483' }, // megaphone
    { label: ['Government', 'Relations'],                 color: '#f97316', icon: '\uF62F' }, // bank
    { label: ['Public &', 'Corporate', 'Affairs'], color: '#0b8fd0', icon: '\uF876' }, // building
    { label: ['External', 'Relations'],                   color: '#5c7399', icon: '\uF3EF' }, // globe
    { label: ['Political', 'Strategist'],                 color: '#2d4a5e', icon: '\uF1DE' } // bullseye
  ];

  function polar(cx, cy, r, deg) {
    var a = (deg - 90) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  }
  function arc(cx, cy, rOuter, rInner, a0, a1) {
    var p1 = polar(cx, cy, rOuter, a0), p2 = polar(cx, cy, rOuter, a1);
    var p3 = polar(cx, cy, rInner, a1), p4 = polar(cx, cy, rInner, a0);
    var large = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + p1 + ' A' + rOuter + ' ' + rOuter + ' 0 ' + large + ' 1 ' + p2 +
           ' L' + p3 + ' A' + rInner + ' ' + rInner + ' 0 ' + large + ' 0 ' + p4 + 'Z';
  }

  function buildWheel() {
    var host = document.getElementById('skillWheel');
    if (!host) return;
    var cx = 280, cy = 280, R = 255, r = 92, step = 360 / SEGMENTS.length, gap = 2.2;
    var out = '<svg viewBox="0 0 560 560" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    SEGMENTS.forEach(function (s, i) {
      var a0 = i * step + gap, a1 = (i + 1) * step - gap, mid = (a0 + a1) / 2;
      var lp = polar(cx, cy, (R + r) / 2 + 10, mid);
      if (Math.abs(mid % 180 - 90) > 5) lp[0] += lp[0] > cx ? 8 : -8; // keep long words off the inner edge
      var lines = s.label.length;
      var iconY = lp[1] - [6, 14, 26][lines - 1];
      var textY = lp[1] + [26, 18, 6][lines - 1];
      out += '<g class="seg" data-mid="' + mid + '" style="transform:translate(0,0)">';
      out += '<path d="' + arc(cx, cy, R, r, a0, a1) + '" fill="' + s.color + '"/>';
      out += '<text class="ico" x="' + lp[0].toFixed(1) + '" y="' + iconY.toFixed(1) + '" text-anchor="middle" font-size="34">' + s.icon + '</text>';
      s.label.forEach(function (line, k) {
        out += '<text x="' + lp[0].toFixed(1) + '" y="' + (textY + k * 23).toFixed(1) + '" text-anchor="middle" font-size="19.5">' +
               line.replace('&', '&amp;') + '</text>';
      });
      out += '</g>';
    });
    out += '<text class="hub" x="280" y="276" text-anchor="middle">Core</text>' +
           '<text class="hub" x="280" y="298" text-anchor="middle">Expertise</text>';
    out += '</svg>';
    host.innerHTML = out;

    host.querySelectorAll('.seg').forEach(function (g) {
      var mid = +g.dataset.mid;
      var dx = Math.cos((mid - 90) * Math.PI / 180) * 12, dy = Math.sin((mid - 90) * Math.PI / 180) * 12;
      g.addEventListener('mouseenter', function () { g.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)'; });
      g.addEventListener('mouseleave', function () { g.style.transform = 'translate(0,0)'; });
    });
  }
  buildWheel();

  /* ---------- sticky nav + back-to-top ---------- */
  var nav = document.querySelector('.site-nav');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    nav.classList.toggle('scrolled', y > 120);
    toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* ---------- active nav link on scroll (tab order need not match page order) ---------- */
  var links = document.querySelectorAll('.site-nav .nav-link');
  var targets = Array.prototype.map.call(links, function (a) { return document.querySelector(a.getAttribute('href')); });
  window.addEventListener('scroll', function () {
    var pos = window.scrollY + 160, current = 0, best = -1;
    targets.forEach(function (t, i) {
      if (t && t.offsetTop <= pos && t.offsetTop > best) { best = t.offsetTop; current = i; }
    });
    links.forEach(function (a, i) {
      a.classList.toggle('active', i === current);
      if (i === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }, { passive: true });

  /* ---------- collapse mobile menu after a click ---------- */
  document.querySelectorAll('#mainNav a').forEach(function (a) {
    a.addEventListener('click', function () {
      var el = document.getElementById('mainNav');
      if (el.classList.contains('show')) bootstrap.Collapse.getOrCreateInstance(el).hide();
    });
  });

  /* ---------- close the mobile menu with Esc or a tap outside it ---------- */
  function closeMenu() {
    var el = document.getElementById('mainNav');
    if (el.classList.contains('show')) { bootstrap.Collapse.getOrCreateInstance(el).hide(); return true; }
    return false;
  }
  document.addEventListener('click', function (e) { if (!nav.contains(e.target)) closeMenu(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && closeMenu()) document.querySelector('.navbar-toggler').focus();
  });

  /* ---------- social links without an address yet: don't jump to the top ---------- */
  document.querySelectorAll('.nav-social a[href="#"], .footer-social a[href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---------- scroll-reveal ---------- */
  var revealEls = document.querySelectorAll('.section-news, .section-topics .col, .section-skills .container, .section-about .row, .testi, .section-cta .container');
  revealEls.forEach(function (el) { el.classList.add('reveal'); });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- contact form (FormSubmit, free) ----------
     Posts to FormSubmit, which emails the main recipient and CCs the second.
     If the request fails (blocked network, offline, not yet activated) the visitor
     gets a ready-written email to send through Gmail or their mail app instead.
     Add ?live=1 to the URL to test real sending from localhost. */
  var CONTACT = {
    to: 'darlingtonbrown7288@gmail.com',
    cc: 'williambakoto@gmail.com',
    subject: 'New enquiry from the William Akoto website'
  };

  var form = document.getElementById('contactForm');
  if (form) {
    var okBox = document.getElementById('contactOk');
    var errBox = document.getElementById('contactErr');
    var sendBtn = document.getElementById('contactSubmit');
    var isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) && !/[?&]live=1/.test(location.search);

    function setFallbackLinks() {
      var body = 'Name: ' + form.elements['name'].value + '\nEmail: ' + form.elements['email'].value +
                 '\n\n' + form.elements['message'].value;
      var q = 'to=' + encodeURIComponent(CONTACT.to) + '&cc=' + encodeURIComponent(CONTACT.cc) +
              '&su=' + encodeURIComponent(CONTACT.subject) + '&body=' + encodeURIComponent(body);
      document.getElementById('contactGmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&' + q;
      document.getElementById('contactMailto').href = 'mailto:' + CONTACT.to + '?cc=' + encodeURIComponent(CONTACT.cc) +
        '&subject=' + encodeURIComponent(CONTACT.subject) + '&body=' + encodeURIComponent(body);
    }

    function done(ok) {
      sendBtn.disabled = false;
      sendBtn.textContent = 'Send Message';
      if (ok) {
        okBox.classList.remove('d-none');
        form.reset();
        form.classList.remove('was-validated');
      } else {
        setFallbackLinks();
        errBox.classList.remove('d-none');
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      okBox.classList.add('d-none');
      errBox.classList.add('d-none');
      form.classList.add('was-validated');
      if (!form.checkValidity()) return;
      if (form.elements['_honey'].value) return; // bot filled the hidden field

      sendBtn.disabled = true;
      sendBtn.textContent = 'Sending…';

      // On localhost just simulate success so the design can be previewed.
      if (isLocal) { setTimeout(function () { done(true); }, 600); return; }

      var payload = {
        name: form.elements['name'].value,
        email: form.elements['email'].value,
        message: form.elements['message'].value,
        _cc: CONTACT.cc,
        _subject: CONTACT.subject,
        _template: 'table',
        _captcha: 'false',
        _replyto: form.elements['email'].value,
        _honey: ''
      };

      var ctrl = window.AbortController ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 12000);

      fetch('https://formsubmit.co/ajax/' + CONTACT.to, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (j) {
          if (String(j.success) !== 'true') console.warn('FormSubmit:', j.message || res.status);
          done(res.ok && String(j.success) === 'true');
        });
      }).catch(function (err) {
        console.warn('FormSubmit request failed:', err);
        done(false);
      }).then(function () { clearTimeout(timer); });
    });

    // a footer service opens the form with that service already mentioned
    var modalEl = document.getElementById('contactModal'), prefilled = '';
    modalEl.addEventListener('show.bs.modal', function (e) {
      var service = e.relatedTarget && e.relatedTarget.getAttribute('data-service');
      var msg = form.elements['message'];
      if (msg.value && msg.value !== prefilled) return; // keep what the visitor typed
      prefilled = service ? "I'm interested in: " + service + '\n\n' : '';
      msg.value = prefilled;
    });
    modalEl.addEventListener('shown.bs.modal', function () { form.elements['name'].focus(); });

    document.getElementById('contactModal').addEventListener('hidden.bs.modal', function () {
      okBox.classList.add('d-none');
      errBox.classList.add('d-none');
      form.classList.remove('was-validated');
    });
  }
})();
