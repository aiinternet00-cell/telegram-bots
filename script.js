(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Шапка при прокрутке ---------- */
  const header = document.getElementById('header');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Мобильное меню ---------- */
  const burger = document.getElementById('burger');
  const nav = document.getElementById('nav');
  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* ---------- Появление блоков при прокрутке ---------- */
  // Соседние элементы внутри одного родителя появляются с небольшой задержкой друг за другом
  const reveals = document.querySelectorAll('.reveal');
  const groups = new Map();
  reveals.forEach((el) => {
    const parent = el.parentElement;
    const i = groups.get(parent) || 0;
    el.style.setProperty('--d', `${Math.min(i, 6) * 0.08}s`);
    groups.set(parent, i + 1);
  });

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        // После появления убираем задержку, чтобы hover реагировал мгновенно
        setTimeout(() => entry.target.style.setProperty('--d', '0s'), 1200);
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Подсветка карточек за курсором ---------- */
  document.querySelectorAll('.card, .demo-card, .aud, .step, .price').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- FAQ-аккордеон ---------- */
  const items = document.querySelectorAll('.faq__item');
  items.forEach((item) => {
    const btn = item.querySelector('.faq__q');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      items.forEach((other) => {
        other.classList.remove('is-open');
        other.querySelector('.faq__q').setAttribute('aria-expanded', 'false');
      });
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Анимированная переписка в телефоне ---------- */
  const body = document.getElementById('chatBody');
  const status = document.getElementById('chatStatus');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const script = [
    { bot: 'Здравствуйте! Я помогу записаться в <b>Monna Beauty</b>. Выберите услугу:', options: ['Маникюр', 'Педикюр', 'Брови', 'Стрижка'], pick: 0 },
    { bot: 'Отлично! К какому мастеру?', options: ['Анна', 'Мария', 'Ольга', 'Любой'], pick: 0 },
    { bot: 'Свободное время на завтра:', options: ['11:00', '14:00', '16:30', '18:00'], pick: 1 },
    { bot: '<b>Вы записаны!</b><br>Маникюр · мастер Анна<br>Завтра в 14:00<br><br>Напомню за день до визита.', success: true },
  ];

  const now = () => {
    const d = new Date();
    return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const addMessage = (html, who, extra = '') => {
    const el = document.createElement('div');
    el.className = `msg msg--${who} ${extra}`;
    el.innerHTML = `${html}<span class="msg__time">${now()}</span>`;
    body.appendChild(el);
    return el;
  };

  const showTyping = async (ms) => {
    status.textContent = 'печатает…';
    status.classList.add('is-typing');
    const t = document.createElement('div');
    t.className = 'typing';
    t.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(t);
    await sleep(ms);
    t.remove();
    status.textContent = 'бот';
    status.classList.remove('is-typing');
  };

  const play = async () => {
    for (const step of script) {
      await showTyping(1100);
      addMessage(step.bot, 'bot', step.success ? 'msg--success' : '');
      if (!step.options) continue;

      await sleep(350);
      const kb = document.createElement('div');
      kb.className = 'kb';
      step.options.forEach((o) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.tabIndex = -1;
        b.textContent = o;
        kb.appendChild(b);
      });
      body.appendChild(kb);

      await sleep(1300);
      const picked = kb.children[step.pick];
      picked.classList.add('is-picked');
      await sleep(450);
      kb.remove();
      addMessage(step.options[step.pick], 'user');
      await sleep(500);
    }
    await sleep(4200);
    body.classList.add('is-fading');
    await sleep(600);
    body.innerHTML = '';
    body.classList.remove('is-fading');
    await sleep(500);
  };

  const loop = async () => {
    // eslint-disable-next-line no-constant-condition
    while (true) await play();
  };

  if (reduceMotion) {
    script.forEach((s) => {
      addMessage(s.bot, 'bot', s.success ? 'msg--success' : '');
      if (s.options) addMessage(s.options[s.pick], 'user');
    });
  } else {
    setTimeout(loop, 700);
  }

  document.getElementById('year').textContent = new Date().getFullYear();
})();
