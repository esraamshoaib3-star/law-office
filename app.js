/* ===== فورم طلب الاستشارة: تحقق وتأكيد على الشاشة، مفيش إرسال ولا تخزين ===== */
(function () {
  var form = document.getElementById('reqForm');
  var done = document.getElementById('done');
  var doneText = document.getElementById('doneText');
  var again = document.getElementById('againBtn');
  if (!form || !done) return;

  var rules = {
    name: function (v) {
      if (!v) return 'اكتب الاسم';
      if (v.length < 3) return 'الاسم قصير جداً';
      return '';
    },
    phone: function (v) {
      if (!v) return 'اكتب رقم الموبايل';
      if (!/^01[0125][0-9]{8}$/.test(v)) return 'رقم الموبايل لازم 11 رقم ويبدأ بـ 01';
      return '';
    },
    type: function (v) { return v ? '' : 'اختار نوع الموضوع'; },
    desc: function (v) {
      if (!v) return 'اكتب ملخص الموضوع';
      if (v.length < 15) return 'اكتب سطرين على الأقل عن الموضوع';
      return '';
    }
  };

  function fieldOf(name) { return form.querySelector('[name="' + name + '"]'); }

  function setError(name, msg) {
    var input = fieldOf(name);
    if (!input) return;
    var wrap = input.closest('.field');
    var err = wrap.querySelector('.err');
    if (msg) {
      wrap.classList.add('bad');
      if (err) err.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
    } else {
      wrap.classList.remove('bad');
      if (err) err.textContent = '';
      input.removeAttribute('aria-invalid');
    }
  }

  function check(name) {
    var input = fieldOf(name);
    if (!input) return true;
    var msg = rules[name](String(input.value || '').trim());
    setError(name, msg);
    return !msg;
  }

  Object.keys(rules).forEach(function (name) {
    var input = fieldOf(name);
    if (!input) return;
    input.addEventListener('blur', function () { check(name); });
    input.addEventListener('input', function () {
      if (input.closest('.field').classList.contains('bad')) check(name);
    });
    input.addEventListener('change', function () { check(name); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var firstBad = null;
    Object.keys(rules).forEach(function (name) {
      if (!check(name) && !firstBad) firstBad = fieldOf(name);
    });
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var name = fieldOf('name').value.trim();
    var type = fieldOf('type').value;

    doneText.textContent = 'يا ' + name + '، طلبك في «' + type + '» جاهز. الصفحة دي تجريبية، ' +
      'فالبيانات مش اتبعتت ولا اتخزنت، ومفيش حد استلم الطلب.';
    form.hidden = true;
    done.hidden = false;
    if (form.parentNode) form.parentNode.classList.add('is-done');
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  if (again) {
    again.addEventListener('click', function () {
      form.reset();
      Object.keys(rules).forEach(function (n) { setError(n, ''); });
      done.hidden = true;
      form.hidden = false;
      if (form.parentNode) form.parentNode.classList.remove('is-done');
      var nameEl = fieldOf('name');
      if (nameEl) nameEl.focus({ preventScroll: true });
    });
  }
})();

/* ===== ظهور هادي للسكشنز ===== */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var targets = document.querySelectorAll('.section > .wrap, .hero-in');
  targets.forEach(function (el) { el.classList.add('reveal'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  targets.forEach(function (el) { io.observe(el); });
})();
