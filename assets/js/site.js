(function () {
  var root = document.documentElement;
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return [].slice.call((ctx || document).querySelectorAll(sel)); }

  /* Theme toggle */
  function effective() {
    var t = root.getAttribute('data-theme');
    if (t) { return t; }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  var toggle = $('.theme-toggle');
  if (toggle) {
    root.setAttribute('data-theme', effective());
    toggle.hidden = false;
    toggle.addEventListener('click', function () {
      var next = effective() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /* Copy buttons: data-copy holds the text ("__url__" means this page's address) */
  $$('[data-copy]').forEach(function (btn) {
    var label = $('.copy-label', btn);
    var original = label ? label.textContent : '';
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      if (text === '__url__') { text = window.location.href; }
      if (!(navigator.clipboard && navigator.clipboard.writeText)) { return; }
      navigator.clipboard.writeText(text).then(function () {
        if (!label) { return; }
        label.textContent = 'Copied';
        setTimeout(function () { label.textContent = original; }, 1600);
      }, function () {});
    });
  });

  /* Print button on the resume */
  $$('[data-print]').forEach(function (btn) {
    btn.hidden = false;
    btn.addEventListener('click', function () { window.print(); });
  });

  /* Service desk queue */
  var queue = $('[data-queue]');
  if (queue) {
    var labels = ['Open', 'In progress', 'Resolved'];
    var actions = ['Start work', 'Resolve', 'Reopen'];
    var tickets = $$('.ticket', queue);
    var count = $('.queue-count', queue);
    var bar = $('.queue-bar span', queue);
    var done = $('.queue-done', queue);
    var hint = $('.queue-hint', queue);
    var render = function () {
      var resolved = 0;
      tickets.forEach(function (t) {
        var s = Number(t.getAttribute('data-state'));
        if (s === 2) { resolved++; }
        var chip = $('.chip', t);
        chip.textContent = labels[s];
        chip.setAttribute('data-state', s);
        var btn = $('.mini', t);
        btn.textContent = actions[s];
        btn.setAttribute('aria-label', actions[s] + ': ' + $('.ticket-title', t).textContent);
        $('.ticket-fix', t).hidden = (s !== 2);
      });
      count.textContent = resolved + ' of ' + tickets.length + ' resolved';
      bar.style.width = (resolved / tickets.length * 100) + '%';
      done.hidden = (resolved !== tickets.length);
      if (hint) { hint.hidden = (resolved === tickets.length); }
    };
    tickets.forEach(function (t) {
      t.setAttribute('data-state', 0);
      var btn = $('.mini', t);
      btn.hidden = false;
      btn.addEventListener('click', function () {
        t.setAttribute('data-state', (Number(t.getAttribute('data-state')) + 1) % 3);
        render();
      });
    });
    render();
  }

  /* Filters and search (Projects and Writing) */
  $$('[data-filterable]').forEach(function (area) {
    var controls = $('.controls', area);
    if (!controls) { return; }
    controls.hidden = false;
    var pills = $$('.filter', area);
    var items = $$('.item', area);
    var input = $('.search input', area);
    var empty = $('.no-results', area);
    var cat = 'all';
    var apply = function () {
      var q = input ? input.value.trim().toLowerCase() : '';
      var shown = 0;
      items.forEach(function (it) {
        var okCat = cat === 'all' || it.getAttribute('data-category') === cat;
        var hay = it.getAttribute('data-text') || it.textContent.toLowerCase();
        var show = okCat && (!q || hay.indexOf(q) > -1);
        it.hidden = !show;
        if (show) { shown++; }
      });
      if (empty) { empty.hidden = shown > 0; }
    };
    pills.forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.getAttribute('data-filter');
        pills.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        apply();
      });
    });
    if (input) { input.addEventListener('input', apply); }
  });

  /* Posts: contents list, code headers, reading progress */
  var body = $('.post-body');
  if (body) {
    var toc = $('.toc');
    var heads = $$('h2', body);
    if (toc) {
      if (!heads.length) { toc.hidden = true; }
      else {
        var list = $('.toc-list', toc);
        var links = heads.map(function (h, i) {
          if (!h.id) { h.id = 'section-' + (i + 1); }
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = '#' + h.id;
          var num = document.createElement('span');
          num.className = 'toc-num';
          num.textContent = ('0' + (i + 1)).slice(-2);
          a.appendChild(num);
          a.appendChild(document.createTextNode(h.textContent));
          li.appendChild(a);
          list.appendChild(li);
          return a;
        });
        var mark = function () {
          var current = 0;
          heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < 140) { current = i; } });
          links.forEach(function (a, i) { a.classList.toggle('active', i === current); });
        };
        window.addEventListener('scroll', mark, { passive: true });
        mark();
      }
    }

    $$('pre', body).forEach(function (pre) {
      var holder = pre.closest('.highlighter-rouge') || pre;
      var m = (holder.className || '').match(/language-([\w+-]+)/);
      var box = document.createElement('div');
      box.className = 'code';
      holder.parentNode.insertBefore(box, holder);
      var head = document.createElement('div');
      head.className = 'code-head';
      var lang = document.createElement('span');
      lang.className = 'code-lang';
      lang.textContent = m ? m[1] : 'text';
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy';
      btn.textContent = 'Copy';
      btn.addEventListener('click', function () {
        if (!(navigator.clipboard && navigator.clipboard.writeText)) { return; }
        navigator.clipboard.writeText(pre.innerText).then(function () {
          btn.textContent = 'Copied';
          setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
        }, function () {});
      });
      head.appendChild(lang);
      head.appendChild(btn);
      box.appendChild(head);
      box.appendChild(holder);
    });

    var progress = $('.progress span');
    if (progress) {
      var update = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        progress.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
      };
      window.addEventListener('scroll', update, { passive: true });
      window.addEventListener('resize', update);
      update();
    }
  }
})();
