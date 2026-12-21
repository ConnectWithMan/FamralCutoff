(function () {
  'use strict';

  var headerEl = document.getElementById('site-header');
  var footerEl = document.getElementById('site-footer');

  if (headerEl) {
    var active = headerEl.getAttribute('data-active') || '';
    var narrow = headerEl.getAttribute('data-narrow') === '1';
    var barClass = narrow ? 'bar narrow' : 'bar';

    var links = [
      { href: '/josaa/', label: 'JoSAA', key: 'josaa' },
      { href: '/csab/', label: 'CSAB', key: 'csab' },
      { href: '/wbjee/', label: 'WBJEE', key: 'wbjee' },
      { href: '/acpc/', label: 'ACPC', key: 'acpc' },
      { href: '/bitsat/', label: 'BITSAT', key: 'bitsat' },
      { href: '/ras/pre/', label: 'RAS Pre', key: 'ras-pre' },
      { href: '/ras/mains/', label: 'RAS Mains', key: 'ras-mains' },
      { href: 'https://www.famral.com/', label: 'famral.com', key: 'famral' }
    ];

    var navHtml = links.map(function (l) {
      var cur = active === l.key ? ' aria-current="page"' : '';
      return '<a href="' + l.href + '"' + cur + '>' + l.label + '</a>';
    }).join('');

    headerEl.className = 'top';
    headerEl.innerHTML =
      '<div class="' + barClass + '">' +
        '<a class="brand" href="/">Famral <span>Cutoff</span></a>' +
        '<button class="nav-toggle" id="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="site-nav">' +
          '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>' +
        '</button>' +
        '<nav id="site-nav" aria-label="Primary navigation">' + navHtml + '</nav>' +
      '</div>';

    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    if (toggle && nav) {
      toggle.addEventListener('click', function () {
        var open = !nav.classList.contains('open');
        nav.classList.toggle('open', open);
        toggle.setAttribute('aria-expanded', String(open));
      });
    }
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
