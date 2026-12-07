(() => {
  const root = document.documentElement;
  root.classList.remove('no-js');
  requestAnimationFrame(() => setTimeout(() => root.classList.add('is-loaded'), 60));

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const header = $('.header');
  const nav = $('#nav');
  const burger = $('#burger');

  // Live KST clock in the top bar
  const clock = $('#clock');
  const fmt = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tickClock = () => { clock.textContent = fmt.format(new Date()); };
  tickClock();
  setInterval(tickClock, 1000);

  // Compact header after scrolling
  const onScroll = () => header.classList.toggle('is-compact', window.scrollY > 80);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // Crosshair cursor with coordinate readout
  const cursor = $('.cursor');
  if (cursor && matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const cx = $('.cursor__x', cursor), cy = $('.cursor__y', cursor), label = $('.cursor__label', cursor);
    const pad = (n) => String(Math.round(n)).padStart(4, '0');
    window.addEventListener('pointermove', (e) => {
      cursor.classList.add('is-on');
      cx.style.transform = `translateY(${e.clientY}px)`;
      cy.style.transform = `translateX(${e.clientX}px)`;
      label.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 12}px)`;
      label.textContent = `X ${pad(e.pageX)} · Y ${pad(e.pageY)}`;
    }, { passive: true });
    document.addEventListener('pointerleave', () => cursor.classList.remove('is-on'));
  }

  // Hero parallax: framed photo tilts toward the pointer, blurred backdrop drifts the other way
  const hero = $('#hero');
  const frame = $('#heroFrame');
  const blur = $('.hero__blur div', hero);
  if (matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      frame.style.setProperty('--ry', `${x * 5}deg`);
      frame.style.setProperty('--rx', `${y * -4}deg`);
      blur.style.setProperty('--bx', `${x * -30}px`);
      blur.style.setProperty('--by', `${y * -20}px`);
    });
    hero.addEventListener('pointerleave', () => {
      ['--rx', '--ry'].forEach((v) => frame.style.setProperty(v, '0deg'));
      ['--bx', '--by'].forEach((v) => blur.style.setProperty(v, '0px'));
    });
  }

  // Reveal on scroll (staggered among siblings)
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const sibs = [...e.target.parentElement.children].filter((el) => el.classList.contains('reveal'));
      e.target.style.transitionDelay = `${Math.min(sibs.indexOf(e.target), 5) * 90}ms`;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  // Gantt bars grow when visible
  const gantt = $('#gantt');
  new IntersectionObserver(([e], obs) => {
    if (e.isIntersecting) { gantt.classList.add('is-in'); obs.disconnect(); }
  }, { threshold: 0.35 }).observe(gantt);

  // Count-up numbers
  const countUp = (el) => {
    const target = +el.dataset.count, start = performance.now(), dur = 1800;
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4))).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => cio.observe(el));

  // Current section in nav
  const links = $$('a[href^="#"]', nav);
  const sio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('section[id]').forEach((s) => sio.observe(s));

  // Business accordion (one open at a time)
  const rows = $$('.row');
  rows.forEach((row) => $('.row__head', row).addEventListener('click', () => {
    const open = !row.classList.contains('is-open');
    rows.forEach((r) => {
      const on = r === row && open;
      r.classList.toggle('is-open', on);
      $('.row__head', r).setAttribute('aria-expanded', String(on));
    });
  }));

  // Project strip: arrows, drag-to-scroll, progress, filter
  const strip = $('#strip');
  const bar = $('#stripBar');
  const updateBar = () => {
    const max = strip.scrollWidth - strip.clientWidth;
    const view = strip.clientWidth / strip.scrollWidth;
    bar.style.width = `${Math.max(view, max > 0 ? view + (1 - view) * (strip.scrollLeft / max) : 1) * 100}%`;
  };
  strip.addEventListener('scroll', updateBar, { passive: true });
  window.addEventListener('resize', updateBar);
  updateBar();
  $$('.arrow').forEach((b) => b.addEventListener('click', () => {
    const card = $('.card:not(.is-hidden)', strip);
    strip.scrollBy({ left: (card ? card.offsetWidth + 22 : 400) * +b.dataset.dir, behavior: 'smooth' });
  }));
  let drag = null;
  strip.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    drag = { x: e.clientX, left: strip.scrollLeft, moved: false };
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) { drag.moved = true; strip.classList.add('is-drag'); }
    strip.scrollLeft = drag.left - dx;
  });
  window.addEventListener('pointerup', () => { drag = null; strip.classList.remove('is-drag'); });

  $$('.filters button').forEach((btn) => btn.addEventListener('click', () => {
    $$('.filters button').forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    $$('.card', strip).forEach((c) => c.classList.toggle('is-hidden', f !== 'all' && c.dataset.cat !== f));
    strip.scrollTo({ left: 0 });
    updateBar();
  }));

  // Work-order form: validate, stamp, then open the mail client (no backend yet)
  const form = $('#form');
  const msg = $('#formMsg');
  const stamp = $('.stamp', form);
  const now = new Date();
  $('#orderNo').textContent = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach((f) => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
      f.closest('.field, .agree').classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      msg.className = 'form__msg mono err';
      msg.textContent = '※ 필수 항목을 기입하고 개인정보 수집에 동의해 주세요.';
      return;
    }
    const d = new FormData(form);
    const body = `성함/회사명: ${d.get('name')}\n연락처: ${d.get('phone')}\n공사 분야: ${d.get('type')}\n\n${d.get('message')}`;
    stamp.innerHTML = '접수<br>완료';
    stamp.classList.add('is-done');
    msg.className = 'form__msg mono';
    msg.textContent = '메일 앱이 열립니다. 전송을 완료해 주세요.';
    window.location.href = `mailto:info@example.com?subject=${encodeURIComponent(`[작업 의뢰] ${d.get('type')}`)}&body=${encodeURIComponent(body)}`;
    form.reset();
  });

  // #top points at the sticky header, which is always "in view", so scroll explicitly
  $$('a[href="#top"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    history.replaceState(null, '', location.pathname + location.search);
  }));

  $('#year').textContent = new Date().getFullYear();
})();
