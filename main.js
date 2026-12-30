const find = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const menu = find('#menu');
const toggle = find('.toggle');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
const modal = find('dialog');
find('.download').addEventListener('click', event => {
  if (modal.showModal) {
    event.preventDefault();
    modal.showModal();
  }
});
find('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
  const {left, right, top, bottom} = modal.getBoundingClientRect();
  if (event.target === modal && (event.clientX < left || event.clientX > right ||
      event.clientY < top || event.clientY > bottom)) modal.close();
});

const form = find('iframe[data-tally-src]');
if (form) {
  const embed = () => {
    const script = document.createElement('script');
    script.src = 'https://tally.so/widgets/embed.js';
    script.onerror = () => { form.src = form.dataset.tallySrc; };
    document.head.append(script);
  };
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      embed();
      watcher.disconnect();
    }, {rootMargin:'400px'});
    watcher.observe(form);
  } else embed();
}

function slideshow() {
  const phones = find('.phones');
  let current = firstPhone;
  let timer, index = 0;
  const slides = [firstPhone];
  function schedule() {
    clearTimeout(timer);
    if (document.hidden || reduced.matches) return;
    if (slides.length === 1) {
      for (const id of sequence.slice(1)) {
        const image = new Image(1600, 1131);
        image.alt = '';
        image.fetchPriority = 'low';
        image.src = '/img/hero/' + id + '.webp';
        slides.push(image);
      }
    }
    timer = setTimeout(advance, 5000);
  }
  async function advance() {
    index = (index + 1) % slides.length;
    const next = slides[index];
    try { await next.decode(); }
    catch { schedule(); return; }
    if (document.hidden || reduced.matches) return;
    if (next !== current) {
      const previous = current;
      next.className = 'next';
      phones.append(next);
      next.getBoundingClientRect();
      next.classList.add('show');
      current = next;
      setTimeout(() => previous.remove(), 950);
    }
    schedule();
  }
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', schedule);
  schedule();
}

if (find('.phones')) {
  window.addEventListener('load', slideshow, {once:true});
  // Opening a later step collapses the tall phone picture above it.
  document.querySelectorAll('.steps details').forEach(step => {
    step.addEventListener('toggle', () => {
      if (step.open && step.getBoundingClientRect().top < 0 && matchMedia('(max-width:760px)').matches)
        step.scrollIntoView({block:'start'});
    });
  });
}

// Retain the supplied description and caption when a post picture is unavailable.
document.querySelectorAll('.article-photo img').forEach(image => {
  const fallback = () => image.closest('figure').classList.add('unavailable');
  image.addEventListener('error', fallback);
  if (image.complete && !image.naturalWidth) fallback();
});
