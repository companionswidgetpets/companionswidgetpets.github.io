/* The menu on a phone (TopBar.astro) is a plain <details>. A tap anywhere else puts it away,
   and so does Escape, which hands the focus back to its button. */

const menu = document.querySelector('[data-menu]');
document.addEventListener('click', (e) => {
  if (menu.open && !menu.contains(e.target)) menu.open = false;
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
