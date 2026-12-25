(function () {
  'use strict';

  var headerEl = document.getElementById('site-header');
  var footerEl = document.getElementById('site-footer');

  if (headerEl) {
    var active = headerEl.getAttribute('data-active') || '';
    var narrow = headerEl.getAttribute('data-narrow') === '1';
    var barClass = narrow ? 'bar narrow' : 'bar';
    var rasActive = active === 'ras' || active === 'ras-pre' || active === 'ras-mains';

    var engLinks = [
      { href: '/josaa/', label: 'JoSAA', key: 'josaa' },
      { href: '/csab/', label: 'CSAB', key: 'csab' },
      { href: '/wbjee/', label: 'WBJEE', key: 'wbjee' },
      { href: '/acpc/', label: 'ACPC', key: 'acpc' },
      { href: '/bitsat/', label: 'BITSAT', key: 'bitsat' }
    ];

    var navHtml = engLinks.map(function (l) {
      var cur = active === l.key ? ' aria-current="page"' : '';
      return '<a class="nav-link" href="' + l.href + '"' + cur + '>' + l.label + '</a>';
    }).join('');

    var rasMenuHtml =
      '<div class="nav-group' + (rasActive ? ' is-active' : '') + '">' +
        '<button class="nav-link nav-drop-btn" id="ras-nav-btn" type="button" aria-haspopup="true" aria-expanded="false" aria-controls="ras-nav-menu">' +
          '<span>RAS</span>' +
          '<svg class="nav-caret" width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</button>' +
        '<div class="nav-drop-menu" id="ras-nav-menu" role="menu" hidden>' +
          '<a class="nav-drop-item" href="/ras/pre/" role="menuitem"' + (active === 'ras-pre' ? ' aria-current="page"' : '') + '><span>RAS Pre</span><small>Out of 200</small></a>' +
          '<a class="nav-drop-item" href="/ras/mains/" role="menuitem"' + (active === 'ras-mains' ? ' aria-current="page"' : '') + '><span>RAS Mains</span><small>Out of 800</small></a>' +
          '<div class="nav-drop-sep" role="separator"></div>' +
          '<a class="nav-drop-item" href="/ras/" role="menuitem"' + (active === 'ras' ? ' aria-current="page"' : '') + '><span>All RAS Cutoffs</span><small>2018–2026</small></a>' +
        '</div>' +
      '</div>';

    var upscLinkHtml =
      '<a class="nav-link" href="/upsc/cse/"' + (active === 'upsc-cse' ? ' aria-current="page"' : '') + '>UPSC CSE</a>';

    var mobileSectionsHtml =
      '<div class="nav-mobile-section">' +
        '<span class="nav-section-label">Engineering</span>' +
        '<div class="nav-mobile-grid">' +
          engLinks.map(function (l) {
            var cur = active === l.key ? ' aria-current="page"' : '';
            return '<a class="nav-link" href="' + l.href + '"' + cur + '>' + l.label + '</a>';
          }).join('') +
        '</div>' +
      '</div>' +
      '<div class="nav-mobile-section">' +
        '<span class="nav-section-label">Government Exams</span>' +
        '<div class="nav-mobile-grid">' +
          '<a class="nav-link" href="/ras/pre/"' + (active === 'ras-pre' ? ' aria-current="page"' : '') + '>RAS Pre</a>' +
          '<a class="nav-link" href="/ras/mains/"' + (active === 'ras-mains' ? ' aria-current="page"' : '') + '>RAS Mains</a>' +
          '<a class="nav-link" href="/upsc/cse/"' + (active === 'upsc-cse' ? ' aria-current="page"' : '') + '>UPSC CSE</a>' +
          '<a class="nav-link" href="/ras/"' + (active === 'ras' ? ' aria-current="page"' : '') + '>All RAS</a>' +
        '</div>' +
      '</div>' +
      '<div class="nav-mobile-footer">' +
        '<a class="nav-ext-btn" href="https://www.famral.com/" target="_blank" rel="noopener noreferrer">' +
          '<span>famral.com</span>' +
          '<svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 3h6v6M11 3L3 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>' +
      '</div>';

    var extDesktopHtml =
      '<span class="nav-divider" aria-hidden="true"></span>' +
      '<a class="nav-ext-btn" href="https://www.famral.com/" target="_blank" rel="noopener noreferrer">' +
        '<span>famral.com</span>' +
        '<svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M5 3h6v6M11 3L3 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</a>';

    headerEl.className = 'top';
    headerEl.innerHTML =
      '<div class="' + barClass + '">' +
        '<a class="brand" href="/">' +
          '<span class="brand-mark" aria-hidden="true">' +
            '<svg width="26" height="26" viewBox="0 0 32 32" fill="none"><rect width="32" height="32" rx="7" fill="#0f6cbd"/><text x="16" y="22.5" font-family="Segoe UI,system-ui,Arial" font-size="19" font-weight="700" text-anchor="middle" fill="#fff">F</text></svg>' +
          '</span>' +
          '<span class="brand-text">Famral <span>Cutoff</span></span>' +
        '</a>' +
        '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="site-nav">' +
          '<svg class="icon-menu" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
          '<svg class="icon-close" width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
        '</button>' +
        '<nav id="site-nav" aria-label="Primary navigation">' +
          '<div class="nav-desktop">' +
            navHtml +
            rasMenuHtml +
            upscLinkHtml +
            extDesktopHtml +
          '</div>' +
          '<div class="nav-mobile">' + mobileSectionsHtml + '</div>' +
        '</nav>' +
      '</div>';

    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    var rasBtn = document.getElementById('ras-nav-btn');
    var rasMenu = document.getElementById('ras-nav-menu');

    function setRasOpen(open) {
      if (!rasBtn || !rasMenu) return;
      rasMenu.hidden = !open;
      rasBtn.setAttribute('aria-expanded', String(open));
    }

    function setMobileOpen(open) {
      if (!toggle || !nav) return;
      nav.classList.toggle('open', open);
      toggle.setAttribute('aria-expanded', String(open));
    }

    if (toggle && nav) {
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        setMobileOpen(!nav.classList.contains('open'));
      });
    }

    if (rasBtn && rasMenu) {
      rasBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        setRasOpen(rasMenu.hidden);
      });
    }

    document.addEventListener('click', function (e) {
      if (rasMenu && !rasMenu.hidden && !rasMenu.contains(e.target) && e.target !== rasBtn && (!rasBtn || !rasBtn.contains(e.target))) {
        setRasOpen(false);
      }
      if (nav && nav.classList.contains('open') && !headerEl.contains(e.target)) {
        setMobileOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        setRasOpen(false);
        setMobileOpen(false);
      }
    });
  }

  if (footerEl) {
    var fNarrow = footerEl.getAttribute('data-narrow') === '1';
    var footClass = fNarrow ? 'foot narrow' : 'foot';

    var leftText = '&copy; ' + new Date().getFullYear() + ' Famral. All rights reserved.';

    footerEl.innerHTML =
      '<div class="' + footClass + '">' +
        '<span>' + leftText + '</span>' +
        '<span>' +
          '<a href="https://www.famral.com/about" target="_blank" rel="noopener noreferrer">About Us</a> · ' +
          '<a href="https://www.famral.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a> · ' +
          '<a href="https://www.famral.com/terms" target="_blank" rel="noopener noreferrer">Terms &amp; Conditions</a> · ' +
          '<a href="https://www.famral.com/contact" target="_blank" rel="noopener noreferrer">Contact Us</a>' +
        '</span>' +
      '</div>';
  }
})();
