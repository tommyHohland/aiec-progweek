const menu = document.querySelector('#menu');
const toggle = document.querySelector('.menu-toggle');

function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}

menu.classList.add('collapsible');
toggle.hidden = false;
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', (event) => {
  if (!toggle.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener('focusin', (event) => {
  if (!menu.contains(event.target) && event.target !== toggle) setMenu(false);
});
matchMedia('(max-width: 880px)').addEventListener('change', () => setMenu(false));

// Без JavaScript все условия остаются на странице, а ссылки ведут к ним напрямую.
const list = document.querySelector('.task-list');
const tabs = Array.from(list.querySelectorAll('a'));
const panels = tabs.map((tab) => document.querySelector(tab.hash));
const stacked = matchMedia('(max-width: 760px)');

function selectTask(index) {
  tabs.forEach((tab, i) => {
    const active = i === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[i].hidden = !active;
  });
}

function syncHash() {
  const index = tabs.findIndex((tab) => tab.hash === location.hash);
  if (index >= 0) {
    selectTask(index);
    document.querySelector('#tasks').scrollIntoView({ behavior: 'instant' });
  }
}

function updateOrientation() {
  list.setAttribute('aria-orientation', stacked.matches ? 'horizontal' : 'vertical');
}

list.setAttribute('role', 'tablist');
updateOrientation();
stacked.addEventListener('change', updateOrientation);
tabs.forEach((tab, index) => {
  const panel = panels[index];
  tab.id = 'tab-' + panel.id;
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
  tab.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectTask(index);
    history.replaceState(null, '', tab.hash);
  });
  tab.addEventListener('keydown', (event) => {
    const next = stacked.matches ? 'ArrowRight' : 'ArrowDown';
    const previous = stacked.matches ? 'ArrowLeft' : 'ArrowUp';
    const keys = {
      [next]: (index + 1) % tabs.length,
      [previous]: (index + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
      ' ': index
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    const target = tabs[keys[event.key]];
    target.focus();
    target.click();
  });
});
selectTask(0);
syncHash();
window.addEventListener('hashchange', syncHash);
