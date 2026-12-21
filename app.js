(function () {
  'use strict';

  /* ---------- mobile drawer ---------- */
  var drawer = document.getElementById('drawer');
  var toggles = document.querySelectorAll('.navtoggle');
  function openDrawer(open) {
    if (!drawer) return;
    if (open) {
      drawer.hidden = false;
      requestAnimationFrame(function () { drawer.classList.add('open'); });
      document.documentElement.style.overflow = 'hidden';
    } else {
      drawer.classList.remove('open');
      document.documentElement.style.overflow = '';
      window.setTimeout(function () { if (!drawer.classList.contains('open')) drawer.hidden = true; }, 460);
    }
    toggles.forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  toggles.forEach(function (b) {
    b.addEventListener('click', function () {
      var isOpen = drawer && drawer.classList.contains('open');
      openDrawer(!isOpen);
    });
  });
  if (drawer) {
    drawer.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { openDrawer(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) openDrawer(false);
  });

  /* ---------- scroll reveal ---------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && rvs.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- agenda model (memory only, resets on refresh) ---------- */
  var DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس'];
  var TIMES = ['10:00', '11:30', '13:00', '16:00', '17:30'];
  var EXAMPLES = [
    { d: 0, t: '11:30', label: 'استشارة — أسرة', who: 'مثال' },
    { d: 1, t: '10:00', label: 'استشارة — عقود', who: 'مثال' },
    { d: 2, t: '16:00', label: 'استشارة — شركات', who: 'مثال' },
    { d: 3, t: '13:00', label: 'استشارة — عمل', who: 'مثال' }
  ];
  var state = { area: '', name: '', phone: '', desc: '', day: null, time: '', pay: '', mine: [] };

  function weekStart() {
    var now = new Date();
    var s = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
    return s;
  }
  function dayDate(i) {
    var s = weekStart();
    return new Date(s.getFullYear(), s.getMonth(), s.getDate() + i);
  }
  function rangeLabel() {
    var a = dayDate(0), b = dayDate(4);
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return a.getDate() + ' – ' + b.getDate() + ' ' + months[b.getMonth()] + ' ' + b.getFullYear();
  }
  function isMine(d, t) {
    return state.mine.some(function (x) { return x.d === d && x.t === t; });
  }
  function booked(d, t) {
    return EXAMPLES.some(function (x) { return x.d === d && x.t === t; });
  }

  function renderAgenda() {
    var host = document.getElementById('ag-week');
    if (!host) return;
    var rangeEl = document.getElementById('ag-range');
    if (rangeEl) rangeEl.textContent = rangeLabel();
    var mode = document.getElementById('agenda').getAttribute('data-mode');
    var html = '';
    DAYS.forEach(function (name, d) {
      var dt = dayDate(d);
      var slots = '';
      TIMES.forEach(function (t) {
        if (isMine(d, t)) {
          slots += '<span class="slot new"><b>' + t + '</b>حجزك — ' + (state.area || 'استشارة') + '</span>';
        } else if (booked(d, t)) {
          slots += '<span class="slot booked"><b>' + t + '</b>محجوز — مثال</span>';
        } else if (mode === 'page') {
          slots += '<a class="slot free" href="booking.html"><b>' + t + '</b>متاح</a>';
        } else {
          slots += '<span class="slot free"><b>' + t + '</b>متاح</span>';
        }
      });
      html += '<div class="day"><h3><span class="dn">' + name + '</span><span class="dd">' + dt.getDate() + '</span></h3><div class="slots">' + slots + '</div></div>';
    });
    host.innerHTML = html;
  }
  renderAgenda();

  /* ---------- booking form ---------- */
  var form = document.getElementById('booking');
  if (!form) return;

  var panes = form.querySelectorAll('.pane');
  var stepEls = form.querySelectorAll('#stepper li');
  var current = 1;

  function show(step) {
    current = step;
    panes.forEach(function (p) {
      p.classList.toggle('on', p.getAttribute('data-pane') === String(step));
    });
    stepEls.forEach(function (li) {
      var n = parseInt(li.getAttribute('data-step'), 10);
      li.classList.toggle('on', n === step || (step === 'done'));
    });
    var panel = form;
    var top = panel.getBoundingClientRect().top + window.pageYOffset - 90;
    if (step !== 1) window.scrollTo({ top: top, behavior: 'smooth' });
  }

  function err(id, showIt) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle('show', !!showIt);
  }
  function bad(el, isBad) {
    if (el) el.classList.toggle('bad', !!isBad);
  }
  function digits(v) {
    return (v || '').replace(/[\u0660-\u0669]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x0660 + 48);
    }).replace(/[\u06F0-\u06F9]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x06F0 + 48);
    });
  }

  /* day + time pickers */
  var dayOpts = document.getElementById('day-opts');
  var timeOpts = document.getElementById('time-opts');
  function renderPickers() {
    if (!dayOpts) return;
    dayOpts.innerHTML = DAYS.map(function (name, d) {
      return '<label><input type="radio" name="day" value="' + d + '">' + name + ' ' + dayDate(d).getDate() + '</label>';
    }).join('');
    timeOpts.innerHTML = TIMES.map(function (t) {
      var taken = booked(0, t) && false;
      return '<label><input type="radio" name="time" value="' + t + '">' + t + '</label>';
    }).join('');
    dayOpts.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        state.day = parseInt(inp.value, 10);
        err('err-day', false);
        var d = state.day;
        timeOpts.querySelectorAll('label').forEach(function (lab) {
          var inp2 = lab.querySelector('input');
          var t = inp2.value;
          var unavailable = booked(d, t) || isMine(d, t);
          lab.style.opacity = unavailable ? '.45' : '';
          lab.style.pointerEvents = unavailable ? 'none' : '';
          inp2.disabled = unavailable;
          if (unavailable && inp2.checked) { inp2.checked = false; state.time = ''; }
        });
      });
    });
    timeOpts.querySelectorAll('input').forEach(function (inp) {
      inp.addEventListener('change', function () { state.time = inp.value; err('err-time', false); });
    });
  }
  renderPickers();

  form.querySelectorAll('input[name="area"]').forEach(function (r) {
    r.addEventListener('change', function () { state.area = r.value; err('err-area', false); });
  });
  form.querySelectorAll('input[name="pay"]').forEach(function (r) {
    r.addEventListener('change', function () { state.pay = r.value; err('err-pay', false); });
  });

  form.querySelectorAll('[data-next]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = parseInt(btn.getAttribute('data-next'), 10);
      if (!validate(current)) return;
      if (target === 5) fillReview();
      show(target);
    });
  });
  form.querySelectorAll('[data-back]').forEach(function (btn) {
    btn.addEventListener('click', function () { show(parseInt(btn.getAttribute('data-back'), 10)); });
  });

  function validate(step) {
    var ok = true;
    if (step === 1) {
      if (!state.area) { err('err-area', true); ok = false; }
    } else if (step === 2) {
      var name = document.getElementById('f-name');
      var phone = document.getElementById('f-phone');
      var desc = document.getElementById('f-desc');
      state.name = (name.value || '').trim();
      state.phone = digits((phone.value || '').trim()).replace(/[^\d]/g, '');
      state.desc = (desc.value || '').trim();
      if (state.name.length < 3) { err('err-name', true); bad(name, true); ok = false; }
      else { err('err-name', false); bad(name, false); }
      if (!/^01\d{9}$/.test(state.phone)) { err('err-phone', true); bad(phone, true); ok = false; }
      else { err('err-phone', false); bad(phone, false); }
      if (state.desc.length < 15) { err('err-desc', true); bad(desc, true); ok = false; }
      else { err('err-desc', false); bad(desc, false); }
    } else if (step === 3) {
      if (state.day === null) { err('err-day', true); ok = false; }
      if (!state.time) { err('err-time', true); ok = false; }
    } else if (step === 4) {
      if (!state.pay) { err('err-pay', true); ok = false; }
      var ag = document.getElementById('agree');
      if (!ag.checked) { err('err-agree', true); ok = false; } else { err('err-agree', false); }
    }
    return ok;
  }

  function fillReview() {
    var set = function (id, v) { var el = document.getElementById(id); if (el) el.textContent = v; };
    set('r-area', state.area);
    set('r-name', state.name);
    set('r-phone', state.phone);
    set('r-desc', state.desc);
    set('r-slot', DAYS[state.day] + ' ' + dayDate(state.day).getDate() + ' — ' + state.time);
    set('r-pay', state.pay + ' — 300 ج.م بعد تأكيد الموعد');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate(2) || !validate(3) || !validate(4)) return;
    state.mine.push({ d: state.day, t: state.time });
    renderAgenda();
    var d = document.getElementById('done-text');
    if (d) {
      d.textContent = 'طلبك في «' + state.area + '» يوم ' + DAYS[state.day] + ' ' + dayDate(state.day).getDate() + ' الساعة ' + state.time + ' ظهر في الأجندة أسفل الصفحة. هذه صفحة تجريبية: البيانات لم تُرسل ولم تُحفظ، ولم يستلمها أحد، والموعد يُصفَّر مع تحديث الصفحة.';
    }
    panes.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-pane') === 'done'); });
    stepEls.forEach(function (li) { li.classList.add('on'); });
    var panel = form.getBoundingClientRect().top + window.pageYOffset - 90;
    window.scrollTo({ top: panel, behavior: 'smooth' });
    var ag = document.getElementById('agenda');
    if (ag) {
      window.setTimeout(function () {
        var top = ag.getBoundingClientRect().top + window.pageYOffset - 90;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }, 1400);
    }
  });
})();
