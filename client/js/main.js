document.addEventListener('DOMContentLoaded', () => {
  const activePage = document.body.dataset.page;
  document.querySelectorAll('nav a').forEach((link) => {
    if (link.dataset.page === activePage) {
      link.classList.add('active');
    }
  });

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.querySelector('.nav-links');
  menuToggle?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
  });
});
