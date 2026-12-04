(() => {
  document.documentElement.classList.remove('no-js');
  const header = document.querySelector('.header');
  const nav = document.getElementById('nav');
  const burger = document.getElementById('burger');
  const totop = document.getElementById('totop');

  // Header background + back-to-top button on scroll
  const onScroll = () => {
    const y = window.scrollY;
    header.classList.toggle('is-solid', y > 40);
    totop.classList.toggle('is-show', y > 600);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  // Reveal on scroll (staggered within each parent)
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const siblings = [...e.target.parentElement.children].filter((el) => el.classList.contains('reveal'));
        e.target.style.transitionDelay = `${Math.min(siblings.indexOf(e.target), 5) * 90}ms`;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // Count-up numbers
  const counters = document.querySelectorAll('[data-count]');
  const countUp = (el) => {
    const target = +el.dataset.count;
    const start = performance.now();
    const dur = 1800;
    const tick = (now) => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))).toLocaleString('ko-KR');
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
  }, { threshold: 0.6 });
  counters.forEach((el) => cio.observe(el));

  // Active nav link by section
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const sio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-current', a.getAttribute('href') === `#${e.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('section[id]').forEach((s) => sio.observe(s));

  // Project filter
  const filterBtns = document.querySelectorAll('.filters button');
  const items = document.querySelectorAll('.pj__item');
  filterBtns.forEach((btn) => btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
    const f = btn.dataset.filter;
    items.forEach((it) => {
      it.classList.toggle('is-hidden', f !== 'all' && it.dataset.cat !== f);
      it.classList.add('is-in');
    });
  }));

  // Contact form: validate, then open the user's mail client (no backend yet)
  const form = document.getElementById('form');
  const msg = document.getElementById('formMsg');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll('[required]').forEach((f) => {
      const bad = f.type === 'checkbox' ? !f.checked : !f.value.trim();
      f.classList.toggle('is-invalid', bad);
      if (bad) ok = false;
    });
    if (!ok) {
      msg.className = 'form__msg err';
      msg.textContent = '필수 항목을 입력하고 개인정보 수집에 동의해 주세요.';
      return;
    }
    const d = new FormData(form);
    const body = `성함/회사명: ${d.get('name')}\n연락처: ${d.get('phone')}\n문의 분야: ${d.get('type')}\n\n${d.get('message')}`;
    window.location.href = `mailto:info@example.com?subject=${encodeURIComponent(`[홈페이지 문의] ${d.get('type')}`)}&body=${encodeURIComponent(body)}`;
    msg.className = 'form__msg ok';
    msg.textContent = '메일 앱이 열립니다. 전송을 완료해 주세요. 감사합니다!';
    form.reset();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
