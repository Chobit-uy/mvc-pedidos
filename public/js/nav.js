// MVC Pedidos — Shared nav: hamburger toggle
// Dark mode is handled per-page; this only manages the mobile menu.
(function () {
  'use strict';

  var hamburger = document.getElementById('hamburger');
  var navMobile = document.getElementById('nav-mobile');

  if (!hamburger || !navMobile) return;

  function openMenu() {
    navMobile.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    navMobile.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  function toggleMenu(e) {
    e.stopPropagation();
    navMobile.classList.contains('open') ? closeMenu() : openMenu();
  }

  hamburger.addEventListener('click', toggleMenu);

  // Close when any mobile link is clicked
  var links = navMobile.querySelectorAll('.nav-mobile-link');
  for (var i = 0; i < links.length; i++) {
    links[i].addEventListener('click', closeMenu);
  }

  // Close on outside click
  document.addEventListener('click', function (e) {
    if (navMobile.classList.contains('open') &&
        !navMobile.contains(e.target) &&
        e.target !== hamburger &&
        !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Close on Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });
})();
