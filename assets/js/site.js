const backToTop = document.querySelector('[data-back-to-top]');

if (backToTop) {
  const updateVisibility = () => {
    backToTop.classList.toggle('is-visible', window.scrollY > 480);
  };

  window.addEventListener('scroll', updateVisibility, { passive: true });
  updateVisibility();

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
