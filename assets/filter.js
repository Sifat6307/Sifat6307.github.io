// Works page: show one area at a time. Without JavaScript every work stays visible.
const box = document.querySelector('[data-filter]');
box.hidden = false;
const apply = () => {
  const area = box.querySelector(':checked').value;
  document.querySelectorAll('[data-area]').forEach((a) => { a.hidden = Boolean(area) && a.dataset.area !== area; });
};
box.addEventListener('change', apply);
apply();
