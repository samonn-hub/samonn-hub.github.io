(function () {
  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return [].slice.call((c || document).querySelectorAll(s)); }
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Live clock in Singapore time */
  var clock = $('[data-clock]');
  if (clock) {
    var tick = function () {
      try {
        var parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Singapore', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
        var p = {};
        parts.forEach(function (x) { p[x.type] = x.value; });
        clock.textContent = p.weekday + ' ' + p.day + ' ' + p.month + ', ' + p.hour + ':' + p.minute;
      } catch (e) {}
    };
    tick();
    setInterval(tick, 30000);
  }

  /* Typewriter intro on the home page */
  var typed = $('[data-type]');
  if (typed && !reduce) {
    var full = typed.getAttribute('data-type');
    var i = 0;
    typed.textContent = '';
    typed.classList.add('is-typing');
    var step = function () {
      i++;
      typed.textContent = full.slice(0, i);
      if (i < full.length) { setTimeout(step, 28); } else { typed.classList.remove('is-typing'); }
    };
    setTimeout(step, 500);
  }

  /* Avatars: eyes follow the pointer, blink now and then, smile on hover or tap */
  var avatars = $$('.avatar');
  var pupilsOf = avatars.map(function (a) { return $$('.pupil', a); });
  if (!reduce) {
    window.addEventListener('pointermove', function (e) {
      avatars.forEach(function (a, n) {
        var r = a.getBoundingClientRect();
        if (!r.width) { return; }
        var dx = e.clientX - (r.left + r.width / 2);
        var dy = e.clientY - (r.top + r.height * 0.46);
        var d = Math.sqrt(dx * dx + dy * dy) || 1;
        var k = Math.min(1, d / 220);
        var x = dx / d * 5 * k, y = dy / d * 3.5 * k;
        pupilsOf[n].forEach(function (p) { p.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px)'; });
      });
    }, { passive: true });
    var blink = function () {
      avatars.forEach(function (a) { a.classList.add('is-blinking'); });
      setTimeout(function () { avatars.forEach(function (a) { a.classList.remove('is-blinking'); }); }, 140);
      setTimeout(blink, 2600 + Math.random() * 3200);
    };
    setTimeout(blink, 2200);
  }
  avatars.forEach(function (a) {
    var host = a.closest('.avatar-btn') || a;
    host.addEventListener('pointerenter', function () { a.classList.add('is-happy'); });
    host.addEventListener('pointerleave', function () { a.classList.remove('is-happy'); });
  });

  /* Home avatar: click to change the speech bubble */
  var bubble = $('[data-bubble]');
  var avBtn = $('.avatar-btn');
  if (bubble && avBtn) {
    var lines = ['welcome!', 'hi, I\u2019m Sam', 'thanks for stopping by', 'let\u2019s build something useful', 'have a look around'];
    var n = 0;
    avBtn.addEventListener('click', function () {
      n = (n + 1) % lines.length;
      bubble.textContent = lines[n];
      var a = $('.avatar', avBtn);
      a.classList.add('is-happy');
      setTimeout(function () { a.classList.remove('is-happy'); }, 1200);
    });
  }

  /* Home tiles: drag them around the avatar */
  var stage = $('.stage');
  if (stage) {
    $$('.tile').forEach(function (t) {
      var sx, sy, ox, oy, pid, down = false, moved = false;
      t.addEventListener('pointerdown', function (e) {
        if (e.button !== undefined && e.button !== 0) { return; }
        var sr = stage.getBoundingClientRect(), tr = t.getBoundingClientRect();
        down = true; moved = false; pid = e.pointerId;
        sx = e.clientX; sy = e.clientY;
        ox = tr.left + tr.width / 2 - sr.left; oy = tr.top + tr.height / 2 - sr.top;
        try { t.setPointerCapture(pid); } catch (err) {}
      });
      t.addEventListener('pointermove', function (e) {
        if (!down) { return; }
        var dx = e.clientX - sx, dy = e.clientY - sy;
        if (!moved && Math.abs(dx) + Math.abs(dy) < 6) { return; }
        moved = true;
        t.classList.add('is-dragging');
        var sr = stage.getBoundingClientRect();
        var x = Math.min(sr.width - 36, Math.max(36, ox + dx));
        var y = Math.min(sr.height - 46, Math.max(46, oy + dy));
        t.style.left = (x / sr.width * 100).toFixed(2) + '%';
        t.style.top = (y / sr.height * 100).toFixed(2) + '%';
      });
      var end = function () {
        if (!down) { return; }
        down = false;
        t.classList.remove('is-dragging');
        try { t.releasePointerCapture(pid); } catch (err) {}
        if (moved) { t._moved = true; setTimeout(function () { t._moved = false; }, 0); }
      };
      t.addEventListener('pointerup', end);
      t.addEventListener('pointercancel', end);
      t.addEventListener('click', function (e) { if (t._moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    });
  }

  /* Background click: a small burst of falling digits */
  if (!reduce) {
    var cv = document.createElement('canvas');
    cv.className = 'fx';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    var cx = cv.getContext('2d');
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var fit = function () {
      cv.width = Math.round(window.innerWidth * dpr);
      cv.height = Math.round(window.innerHeight * dpr);
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();
    window.addEventListener('resize', fit);
    var drops = [], raf = 0;
    var glyphs = '0123456789';
    var pick = function () { return glyphs.charAt(Math.floor(Math.random() * glyphs.length)); };
    var frame = function () {
      cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      cx.font = '500 15px "JetBrains Mono", ui-monospace, Menlo, monospace';
      cx.textAlign = 'center';
      for (var i = drops.length - 1; i >= 0; i--) {
        var d = drops[i];
        d.age++;
        d.y += d.v;
        if (d.age % 5 === 0) { d.trail.unshift(pick()); d.trail.length = Math.min(d.trail.length, 7); }
        var fade = 1 - d.age / d.life;
        if (fade <= 0) { drops.splice(i, 1); continue; }
        for (var k = 0; k < d.trail.length; k++) {
          var a = fade * (k === 0 ? 1 : 0.55 / k);
          cx.fillStyle = k === 0 ? 'rgba(46, 38, 160,' + a.toFixed(3) + ')' : 'rgba(79, 70, 229,' + a.toFixed(3) + ')';
          cx.fillText(d.trail[k], d.x, d.y - k * 17);
        }
      }
      raf = drops.length ? requestAnimationFrame(frame) : 0;
      if (!drops.length) { cx.clearRect(0, 0, window.innerWidth, window.innerHeight); }
    };
    document.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('a, button, input, textarea, label, dialog, .pill, .chat, .sheet, .window, .tile, .skills')) { return; }
      var n = 9;
      for (var i = -n; i <= n; i++) {
        var dist = Math.abs(i) / n;
        drops.push({ x: e.clientX + i * 17, y: e.clientY - 6 + (Math.random() * 18 - 9), v: 2.2 + Math.random() * 2.6, age: 0, life: Math.round(34 + Math.random() * 20 - dist * 16), trail: [pick()] });
      }
      if (!raf) { raf = requestAnimationFrame(frame); }
    });
  }

  /* Email address built in the browser so scrapers reading the page source don't see it */
  $$('.obf-email').forEach(function (el) {
    var addr = el.getAttribute('data-user') + '@' + el.getAttribute('data-domain');
    var label = el.getAttribute('data-label') || addr;
    var a = document.createElement('a');
    a.href = 'mailto:' + addr;
    a.textContent = label;
    el.textContent = '';
    el.appendChild(a);
  });

  /* Works: project windows */
  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var dlg = document.getElementById(btn.getAttribute('data-open'));
      if (dlg && dlg.showModal) { dlg.showModal(); }
    });
  });
  $$('dialog.window').forEach(function (dlg) {
    var tabs = $$('.tab', dlg);
    var panels = $$('.panel', dlg);
    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x, j) { x.setAttribute('aria-selected', j === idx ? 'true' : 'false'); });
        panels.forEach(function (p, j) { p.hidden = (j !== idx); });
      });
    });
    $('.win-close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) { dlg.close(); } });
  });

  /* Contact chat: send opens the visitor's email app with the message ready */
  var chat = $('[data-chat]');
  if (chat) {
    var form = $('[data-chat-form]', chat);
    var box = $('textarea', form);
    var msgs = $('.msgs', chat);
    var add = function (text, me) {
      var p = document.createElement('p');
      p.className = 'msg' + (me ? ' me' : '');
      p.textContent = text;
      msgs.appendChild(p);
      msgs.scrollTop = msgs.scrollHeight;
    };
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var text = box.value.trim();
      if (!text) { return; }
      add(text, true);
      box.value = '';
      setTimeout(function () { add('Thanks! Opening your email app so you can send it.', false); }, 450);
      var addr = chat.getAttribute('data-u') + '@' + chat.getAttribute('data-d');
      setTimeout(function () {
        window.location.href = 'mailto:' + addr + '?subject=' + encodeURIComponent('Hello from samonn.com') + '&body=' + encodeURIComponent(text);
      }, 1100);
    });
  }

  /* Posts: code blocks with a language label and Copy button, plus reading progress */
  var body = $('.post-body');
  if (body) {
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
    var bar = $('.progress span');
    if (bar) {
      var upd = function () {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
      };
      window.addEventListener('scroll', upd, { passive: true });
      upd();
    }
  }
})();
