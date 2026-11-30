(function () {
  'use strict';

  var WA_NUMBER = '919820213940';
  var EMAIL = 'relipapsol@gmail.com';

  document.documentElement.classList.add('js');

  function openWhatsApp(text) {
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
  }

  // Year
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Header shadow, scroll progress, back-to-top
  var header = document.querySelector('.header');
  var progress = document.getElementById('progress');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle('is-scrolled', y > 8);
    progress.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    toTop.classList.toggle('is-visible', y > 900);
  }
  toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.getElementById('menuBtn');
  var nav = document.getElementById('nav');
  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Highlight current section in nav
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]:not(.btn)'));
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) {
      var target = document.querySelector(a.getAttribute('href'));
      if (target) spy.observe(target);
    });

    // Reveal on scroll
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { revealer.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Product filters
  var chips = document.querySelectorAll('.chip');
  var products = document.querySelectorAll('.product');
  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.dataset.filter;
      chips.forEach(function (c) {
        var active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-selected', String(active));
      });
      products.forEach(function (p) {
        var show = filter === 'all' || p.dataset.cat.split(' ').indexOf(filter) !== -1;
        p.classList.toggle('is-hidden', !show);
      });
    });
  });

  // Per-product WhatsApp order
  function orderProduct(name) {
    openWhatsApp(
      'Hello Reliable Paper Solutions, I would like to order ' + name + '.\n\n' +
      'GSM: \nSize / Reel width: \nQuantity: \nDelivery location: \n\n' +
      'Please share the rate and availability.'
    );
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-order]');
    if (btn) orderProduct(btn.dataset.order);
  });

  // Paper challenges tabs
  var issueTabs = Array.prototype.slice.call(document.querySelectorAll('#issueTabs [role="tab"]'));
  function showIssue(tab, focus) {
    issueTabs.forEach(function (t) {
      var active = t === tab;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-active', active);
    });
    if (focus) tab.focus();
  }
  issueTabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener('click', function () { showIssue(tab); });
    tab.addEventListener('keydown', function (e) {
      var step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      showIssue(issueTabs[(i + step + issueTabs.length) % issueTabs.length], true);
    });
  });

  // Product detail modal (content is read from the card itself)
  var modal = document.getElementById('productModal');
  var modalName = '';

  function openProduct(card) {
    var media = card.querySelector('.product__img').cloneNode(true);
    var tag = media.querySelector('.tag');
    modalName = card.querySelector('.product__actions [data-order]').dataset.order;
    document.getElementById('modalTag').textContent = tag.textContent;
    tag.remove();
    media.classList.add('modal__media');
    media.id = 'modalMedia';
    document.getElementById('modalMedia').replaceWith(media);
    document.getElementById('modalTitle').innerHTML = card.querySelector('h3').innerHTML;
    document.getElementById('modalDesc').textContent = card.querySelector('.product__body > p').textContent;
    document.getElementById('modalVariants').innerHTML = card.querySelector('.variants__list').innerHTML;
    document.getElementById('modalUses').innerHTML = card.querySelector('.uses').innerHTML;
    if (typeof modal.showModal === 'function') modal.showModal();
  }

  products.forEach(function (card) {
    var orderBtn = card.querySelector('.product__body > .btn[data-order]');
    var actions = document.createElement('div');
    actions.className = 'product__actions';
    var details = document.createElement('button');
    details.className = 'btn btn--soft';
    details.type = 'button';
    details.textContent = 'View details';
    details.addEventListener('click', function () { openProduct(card); });
    orderBtn.classList.remove('btn--block');
    orderBtn.parentNode.insertBefore(actions, orderBtn);
    actions.appendChild(details);
    actions.appendChild(orderBtn);
    card.querySelector('.product__img').addEventListener('click', function () { openProduct(card); });
    card.querySelector('.product__img').style.cursor = 'zoom-in';
  });

  document.getElementById('modalClose').addEventListener('click', function () { modal.close(); });
  document.getElementById('modalOrder').addEventListener('click', function () { orderProduct(modalName); });
  modal.addEventListener('click', function (e) { if (e.target === modal) modal.close(); });

  // Paper finder
  var JOBS = [
    { job: 'Corrugated boxes', paper: 'Kraft Paper', gsm: '120 – 200', extra: ['BF', '18 – 28'], img: 'kraft-paper', anchor: 'kraft-paper',
      text: 'Kraft is the backbone of corrugated packaging. Choose higher BF for heavier loads and export cartons.' },
    { job: 'Paper bags', paper: 'Kraft Paper', gsm: '80 – 140', extra: ['Colour', 'Natural brown'], img: 'kraft-paper', anchor: 'kraft-paper',
      text: 'Lighter kraft grades fold and glue cleanly for carry bags and retail bags.' },
    { job: 'Mono cartons', paper: 'Duplex Board', gsm: '230 – 350', extra: ['Back', 'Grey / White'], img: 'duplex-board', anchor: 'duplex-board',
      text: 'Coated duplex prints sharply and creases well — the standard for pharma, FMCG and retail cartons.' },
    { job: 'Books & notebooks', paper: 'Maplitho', gsm: '58 – 70', extra: ['Finish', 'Uncoated'], img: 'maplitho-paper', anchor: 'maplitho-paper',
      text: 'Uncoated maplitho writes and prints well, with consistent whiteness page after page.' },
    { job: 'Letterheads', paper: 'Maplitho', gsm: '80 – 100', extra: ['Finish', 'Uncoated'], img: 'maplitho-paper', anchor: 'maplitho-paper',
      text: 'A heavier maplitho gives letterheads and office stationery a quality feel.' },
    { job: 'Brochures & catalogues', paper: 'Coated Paper & Board', gsm: '130 – 170', extra: ['Covers', '250 – 300 GSM'], img: 'art-paper', anchor: 'coated-paper-board',
      text: 'Coated paper reproduces colour and images crisply. Pair it with coated board for covers.' },
    { job: 'Posters', paper: 'Coated Paper & Board', gsm: '130 – 170', extra: ['Finish', 'Gloss / Matt'], img: 'art-paper', anchor: 'coated-paper-board',
      text: 'Gloss for bold colour and impact, matt for reduced glare and a premium look.' },
    { job: 'Food wraps', paper: 'OGR Paper', gsm: '35 – 60', extra: ['Property', 'Grease resistant'], img: 'rolls-sheets', anchor: 'ogr-paper',
      text: 'Oil and grease resistant paper keeps wraps and bakery packs clean and unstained.' }
  ];

  var jobsEl = document.getElementById('finderJobs');
  var resultEl = document.getElementById('finderResult');

  function showJob(i) {
    var j = JOBS[i];
    Array.prototype.forEach.call(jobsEl.children, function (b, k) {
      b.classList.toggle('is-active', k === i);
      b.setAttribute('aria-selected', String(k === i));
    });
    resultEl.innerHTML =
      '<img src="images/' + j.img + '.jpg" alt="' + j.paper + '" loading="lazy">' +
      '<div class="finder__info">' +
        '<small>Recommended for ' + j.job.toLowerCase() + '</small>' +
        '<h3>' + j.paper + '</h3>' +
        '<p>' + j.text + '</p>' +
        '<div class="finder__stats">' +
          '<div><span>Typical GSM</span><strong>' + j.gsm + '</strong></div>' +
          '<div><span>' + j.extra[0] + '</span><strong>' + j.extra[1] + '</strong></div>' +
        '</div>' +
        '<div class="hero__actions" style="margin-top:8px">' +
          '<button class="btn btn--whatsapp" type="button" id="finderOrder">Get rate for ' + j.paper + '</button>' +
          '<a class="btn btn--ghost" href="#' + j.anchor + '">See product</a>' +
        '</div>' +
      '</div>';
    document.getElementById('finderOrder').addEventListener('click', function () {
      openWhatsApp('Hello Reliable Paper Solutions, I need ' + j.paper + ' for ' + j.job.toLowerCase() +
        ' (around ' + j.gsm + ' GSM).\n\nSize / Reel width: \nQuantity: \nDelivery location: \n\nPlease share the rate and availability.');
    });
  }

  JOBS.forEach(function (j, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'job';
    b.setAttribute('role', 'tab');
    b.textContent = j.job;
    b.addEventListener('click', function () { showJob(i); });
    jobsEl.appendChild(b);
  });
  showJob(0);
  var note = document.createElement('p');
  note.className = 'finder__note';
  note.textContent = 'Typical ranges for guidance — tell us about your job and we will confirm the right grade.';
  resultEl.parentNode.appendChild(note);

  // Enquiry builder
  var form = document.getElementById('quoteForm');
  var product = document.getElementById('qProduct');
  var error = document.getElementById('qError');

  function val(id) { return document.getElementById(id).value.trim(); }

  function buildEnquiry() {
    if (!product.value) {
      error.hidden = false;
      product.classList.add('is-invalid');
      product.focus();
      return null;
    }
    error.hidden = true;
    product.classList.remove('is-invalid');
    var lines = [
      'Hello Reliable Paper Solutions, I would like a rate for:',
      '',
      'Product: ' + product.value,
      'GSM: ' + (val('qGsm') || '-'),
      'Form: ' + val('qForm'),
      'Size / Reel width: ' + (val('qSize') || '-'),
      'Quantity: ' + (val('qQty') || '-'),
      'Delivery location: ' + (val('qLoc') || '-')
    ];
    if (val('qName')) lines.push('Name / Company: ' + val('qName'));
    lines.push('', 'Please share the rate and availability.');
    return lines.join('\n');
  }

  product.addEventListener('change', function () {
    if (product.value) { error.hidden = true; product.classList.remove('is-invalid'); }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = buildEnquiry();
    if (text) openWhatsApp(text);
  });

  document.getElementById('qEmail').addEventListener('click', function () {
    var text = buildEnquiry();
    if (!text) return;
    window.location.href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent('Paper rate enquiry – ' + product.value) +
      '&body=' + encodeURIComponent(text);
  });

  // Paper weight calculator
  var TO_METRES = { 'in': 0.0254, cm: 0.01, mm: 0.001 };
  var calcIds = ['cL', 'cW', 'cUnit', 'cGsm', 'cSheets', 'cReams'];

  function fmtKg(kg) {
    if (!isFinite(kg) || kg <= 0) return '–';
    if (kg < 1) return (kg * 1000).toFixed(1) + ' g';
    if (kg >= 1000) return (kg / 1000).toFixed(2) + ' t';
    return kg.toFixed(2) + ' kg';
  }

  function calculate() {
    var unit = TO_METRES[document.getElementById('cUnit').value];
    var l = parseFloat(val('cL')) * unit;
    var w = parseFloat(val('cW')) * unit;
    var gsm = parseFloat(val('cGsm'));
    var sheets = parseInt(val('cSheets'), 10);
    var reams = parseFloat(val('cReams'));

    var sheetKg = l * w * gsm / 1000;
    var reamKg = sheetKg * sheets;
    document.getElementById('oSheet').textContent = fmtKg(sheetKg);
    document.getElementById('oReam').textContent = fmtKg(reamKg);
    document.getElementById('oTotal').textContent = fmtKg(reamKg * reams);
  }

  calcIds.forEach(function (id) {
    document.getElementById(id).addEventListener('input', calculate);
  });
  calculate();
})();
