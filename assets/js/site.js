(function () {
  var root = document.documentElement;

  /* Dark / light toggle */
  var toggle = document.querySelector('.theme-toggle');
  function effective() {
    var t = root.getAttribute('data-theme');
    if (t) { return t; }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function paintToggle() {
    if (toggle) { toggle.textContent = effective() === 'dark' ? 'Light mode' : 'Dark mode'; }
  }
  if (toggle) {
    toggle.hidden = false;
    paintToggle();
    toggle.addEventListener('click', function () {
      var next = effective() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintToggle();
    });
  }

  /* Service desk queue on the home page */
  var queue = document.querySelector('[data-queue]');
  if (queue) {
    var labels = ['Open', 'In progress', 'Resolved'];
    var actions = ['Start work', 'Resolve', 'Reopen'];
    var tickets = [].slice.call(queue.querySelectorAll('.ticket'));
    var count = queue.querySelector('.queue-count');
    var bar = queue.querySelector('.queue-bar span');
    var done = queue.querySelector('.queue-done');
    var hint = queue.querySelector('.queue-hint');

    var render = function () {
      var resolved = 0;
      tickets.forEach(function (t) {
        var s = Number(t.getAttribute('data-state'));
        if (s === 2) { resolved++; }
        var chip = t.querySelector('.chip');
        chip.textContent = labels[s];
        chip.setAttribute('data-state', s);
        var btn = t.querySelector('.mini');
        btn.textContent = actions[s];
        btn.setAttribute('aria-label', actions[s] + ': ' + t.querySelector('.ticket-title').textContent);
        t.querySelector('.ticket-fix').hidden = (s !== 2);
      });
      count.textContent = resolved + ' of ' + tickets.length + ' resolved';
      bar.style.width = (resolved / tickets.length * 100) + '%';
      done.hidden = (resolved !== tickets.length);
      if (hint) { hint.hidden = (resolved === tickets.length); }
    };

    tickets.forEach(function (t) {
      t.setAttribute('data-state', 0);
      var btn = t.querySelector('.mini');
      btn.hidden = false;
      btn.addEventListener('click', function () {
        t.setAttribute('data-state', (Number(t.getAttribute('data-state')) + 1) % 3);
        render();
      });
    });
    render();
  }

  /* Category filters on the Writing page */
  var filters = document.querySelector('.filters');
  if (filters) {
    filters.hidden = false;
    var buttons = [].slice.call(filters.querySelectorAll('.filter'));
    var posts = [].slice.call(document.querySelectorAll('.post-card'));
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        buttons.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        posts.forEach(function (p) {
          p.hidden = !(f === 'all' || p.getAttribute('data-category') === f);
        });
      });
    });
  }

  /* Copy buttons on code blocks */
  [].slice.call(document.querySelectorAll('.page-body pre')).forEach(function (pre) {
    var wrap = document.createElement('div');
    wrap.className = 'code-block';
    pre.parentNode.insertBefore(wrap, pre);
    wrap.appendChild(pre);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    btn.textContent = 'Copy';
    btn.addEventListener('click', function () {
      var text = pre.innerText;
      var ok = function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(ok, function () {});
      }
    });
    wrap.appendChild(btn);
  });

  /* Reading progress on posts */
  var progress = document.querySelector('.progress span');
  if (progress) {
    var update = function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }
})();
