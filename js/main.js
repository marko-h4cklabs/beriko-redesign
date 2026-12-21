/* BERIKO – site scripts */
(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Sticky nav + mobile menu ---------- */
  const nav = $('.nav');
  if (nav) {
    const onScroll = () => nav.classList.toggle('scrolled', scrollY > 8);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();
    $('.burger', nav)?.addEventListener('click', () => nav.classList.toggle('open'));
    $$('.menu a', nav).forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));
  }

  /* ---------- Hero slider ---------- */
  const hero = $('.hero');
  if (hero) {
    const slides = $$('.slide', hero), dotsEl = $('.dots', hero), count = $('.count', hero);
    const DELAY = 6000; let i = 0, t;
    slides.forEach((_, n) => {
      const b = document.createElement('button');
      b.setAttribute('aria-label', 'Slika ' + (n + 1)); b.innerHTML = '<i></i>';
      b.onclick = () => go(n); dotsEl.appendChild(b);
    });
    const dots = [...dotsEl.children];
    const pad = n => String(n).padStart(2, '0');
    function go(n) {
      slides[i].classList.remove('active'); dots[i].classList.remove('on');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('active'); void dots[i].offsetWidth; dots[i].classList.add('on');
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(slides.length);
      clearTimeout(t); t = setTimeout(() => go(i + 1), DELAY);
    }
    $('.prev', hero)?.addEventListener('click', () => go(i - 1));
    $('.next', hero)?.addEventListener('click', () => go(i + 1));
    let sx = 0;
    hero.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    hero.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 45) go(i + (d < 0 ? 1 : -1)); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) clearTimeout(t); else go(i); });
    go(0);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  $$('.rv-in').forEach(el => io.observe(el));

  /* ---------- FAQ accordion ---------- */
  $$('.acc').forEach(a => $('button', a).addEventListener('click', () => {
    const open = a.classList.contains('open');
    $$('.acc').forEach(x => { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', 'false'); });
    if (!open) { a.classList.add('open'); $('button', a).setAttribute('aria-expanded', 'true'); }
  }));

  /* ---------- "Besplatna ponuda" modal ---------- */
  const modal = $('#ponuda');
  if (modal) {
    const open = e => { e.preventDefault(); if (window.gtag_report_conversion) window.gtag_report_conversion(); modal.classList.add('open'); document.body.style.overflow = 'hidden'; };
    const close = () => { modal.classList.remove('open'); document.body.style.overflow = ''; };
    $$('[data-ponuda]').forEach(b => b.addEventListener('click', open));
    $('.x', modal).addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- Lightbox (any [data-lb] group) ---------- */
  const lb = $('.lb');
  if (lb) {
    const img = $('img', lb), k = $('.k', lb); let list = [], idx = 0;
    const show = n => { idx = (n + list.length) % list.length; img.src = list[idx].href; img.alt = list[idx].querySelector('img')?.alt || ''; k.textContent = (idx + 1) + ' / ' + list.length; };
    $$('[data-lb] a').forEach(a => a.addEventListener('click', e => {
      e.preventDefault(); list = $$('a', a.closest('[data-lb]')); show(list.indexOf(a));
      lb.classList.add('open'); document.body.style.overflow = 'hidden';
    }));
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; };
    $('.c', lb).onclick = close; $('.p', lb).onclick = () => show(idx - 1); $('.n', lb).onclick = () => show(idx + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1);
    });
    let sx = 0;
    lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
    lb.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 45) show(idx + (d < 0 ? 1 : -1)); });
  }

  /* ---------- Copy IBAN ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', () => {
    navigator.clipboard?.writeText(b.dataset.copy).then(() => { const o = b.textContent; b.textContent = 'Kopirano ✓'; setTimeout(() => b.textContent = o, 1600); });
  }));

  /* ---------- Quote form → same backend as the original site ---------- */
  const form = $('#upit');
  if (form) {
    const SUPABASE_URL = 'https://qsgubzyzausmguhzvgju.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzZ3Vienl6YXVzbWd1aHp2Z2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTYxMTYwNTcsImV4cCI6MjA3MTY5MjA1N30.xVFomSzJhb8gJq2aYYDhyLlIrRtqdas4NkJfOn-QzXI';
    const err = $('.err', form), btn = $('button[type=submit]', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      err.classList.remove('show');
      const fd = Object.fromEntries(new FormData(form));
      const body = {
        firstName: fd.firstName, lastName: fd.lastName, email: fd.email, phone: fd.phone,
        selectedService: form.dataset.service, mjestoPrebivalidta: fd.mjestoPrebivalidta,
        width: fd.width, length: fd.length, height: fd.height, gateWidth: fd.gateWidth, gateHeight: fd.gateHeight,
        roofType: fd.roofType || '', roofColor: fd.roofColor || '', wallColor: fd.wallColor || '', gateColor: fd.gateColor || '',
        pvcDoor: fd.pvcDoor || '', pvcWindow: fd.pvcWindow || '', message: fd.message || ''
      };
      btn.disabled = true; btn.classList.add('loading');
      try {
        const r = await fetch(SUPABASE_URL + '/functions/v1/send-contact-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + SUPABASE_ANON_KEY, 'apikey': SUPABASE_ANON_KEY },
          body: JSON.stringify(body)
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        location.href = 'hvala.html';
      } catch (x) {
        console.error('Contact form error:', x);
        err.classList.add('show');
        btn.disabled = false; btn.classList.remove('loading');
      }
    });
  }

  /* year */
  $$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
})();
