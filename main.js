(function () {
  'use strict';

  window.__afReady = true;

  var doc = document;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  var navbar = doc.querySelector('.navbar');
  var toTop = doc.getElementById('backToTop');

  function watchSentinel(id, onChange) {
    var el = doc.getElementById(id);
    if (!el || !hasIO) return;
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      onChange(!e.isIntersecting && e.boundingClientRect.top < 0);
    }).observe(el);
  }
  watchSentinel('sentinel-nav', function (past) {
    if (navbar) navbar.classList.toggle('scrolled', past);
  });
  watchSentinel('sentinel-top', function (past) {
    if (toTop) toTop.classList.toggle('show', past);
  });
  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }

  /* Scroll reveal */
  var revealEls = [].slice.call(doc.querySelectorAll('[data-reveal]'));
  // stagger siblings (cards in a grid) a little
  var groups = new Map();
  revealEls.forEach(function (el) {
    var p = el.parentElement;
    var n = groups.get(p) || 0;
    el.style.setProperty('--i', Math.min(n, 5));
    groups.set(p, n + 1);
  });
  if (hasIO && !reduceMotion) {
    var revealIO = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Active nav link */
  var links = [].slice.call(doc.querySelectorAll('.navbar-nav .nav-link[href^="#"]'));
  var linkFor = {};
  links.forEach(function (a) { linkFor[a.getAttribute('href').slice(1)] = a; });
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
        var a = linkFor[e.target.id];
        if (a) { a.classList.add('active'); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(linkFor).forEach(function (id) {
      var sec = doc.getElementById(id);
      if (sec) spy.observe(sec);
    });
  }

  /* Mobile menu */
  var menu = doc.getElementById('mynavbar');
  var toggler = doc.querySelector('.navbar-toggler');
  if (menu && toggler) {
    var icon = toggler.querySelector('i');
    menu.addEventListener('show.bs.collapse', function () {
      doc.body.classList.add('menu-open');
      if (icon) icon.className = 'fa-solid fa-xmark';
    });
    menu.addEventListener('hide.bs.collapse', function () {
      doc.body.classList.remove('menu-open');
      if (icon) icon.className = 'fa-solid fa-bars';
    });
    // tapping a link closes the overlay
    menu.addEventListener('click', function (e) {
      if (e.target.closest('.nav-link') && menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
      }
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('show') && window.bootstrap) {
        window.bootstrap.Collapse.getOrCreateInstance(menu).hide();
        toggler.focus();
      }
    });
    var mq = window.matchMedia('(min-width: 1200px)');
    var onMq = function (m) {
      if (m.matches) {
        doc.body.classList.remove('menu-open');
        menu.classList.remove('show');
        toggler.setAttribute('aria-expanded', 'false');
        if (icon) icon.className = 'fa-solid fa-bars';
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  }

  /* Placeholder links */
  doc.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#"]');
    if (a) e.preventDefault();
  });

  /* Testimonial carousel */
  var track = doc.getElementById('testimonialSlider');
  if (track) {
    var prev = doc.querySelector('.testimonial-buttons .prev-btn');
    var next = doc.querySelector('.testimonial-buttons .next-btn');
    var behavior = reduceMotion ? 'auto' : 'smooth';

    var step = function () {
      var item = track.querySelector('.item');
      var gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return item ? item.getBoundingClientRect().width + gap : track.clientWidth;
    };
    var go = function (dir) {
      var max = track.scrollWidth - track.clientWidth;
      var x = track.scrollLeft;
      if (dir > 0) {
        if (x >= max - 4) track.scrollTo({ left: 0, behavior: behavior });
        else track.scrollBy({ left: step(), behavior: behavior });
      } else {
        if (x <= 4) track.scrollTo({ left: max, behavior: behavior });
        else track.scrollBy({ left: -step(), behavior: behavior });
      }
    };
    if (next) next.addEventListener('click', function () { go(1); });
    if (prev) prev.addEventListener('click', function () { go(-1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
  }
})();
