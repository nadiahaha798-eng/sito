(() => {
  const d = document, r = d.documentElement;
  r.classList.add('js');
  const hd = d.querySelector('.hd');
  const onScroll = () => hd && hd.classList.toggle('is-solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  // Menu mobile
  const burger = d.querySelector('.burger'), nav = d.getElementById('nav');
  if (burger && nav) {
    const set = open => {
      r.classList.toggle('menu-open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
      d.body.style.overflow = open ? 'hidden' : '';
    };
    burger.addEventListener('click', () => set(!r.classList.contains('menu-open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    d.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  }

  // Comparsa degli elementi: ciò che è già in vista resta visibile, il resto appare scorrendo
  const els = [...d.querySelectorAll('.rv')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
    setTimeout(() => els.forEach(el => el.classList.add('in-view')), 5000); // sicurezza
  } else els.forEach(el => el.classList.add('in-view'));
})();
