import { bindMobileMenu, shell } from './layouts.mjs';

document.getElementById('stage').innerHTML = shell();
bindMobileMenu();

const command = document.getElementById('command');
const output = document.getElementById('command-output');
const index = document.querySelector('.shell-index');
const routes = new Map([...index.querySelectorAll('a')].map(link => [
  link.hash.slice('#case-'.length),
  document.getElementById(link.hash.slice(1)),
]));

function navigateToProject(id) {
  const card = routes.get(id);
  output.textContent = card.querySelector('.shell-caption span').textContent;
  if (location.hash !== '#' + card.id) location.hash = card.id;
  else card.scrollIntoView({ block: 'start' });
  card.focus({ preventScroll: true });
}

document.getElementById('command-form').addEventListener('submit', event => {
  event.preventDefault();
  const route = command.value.trim().toLowerCase().replace(/^\//, '');

  if (routes.has(route)) {
    navigateToProject(route);
  } else if (route === 'projects') {
    output.textContent = 'Проекты';
    index.scrollIntoView({ block: 'center' });
  } else if (!route || route === 'help') {
    output.textContent = ['/projects', ...[...routes.keys()].map(id => '/' + id)].join(', ');
  } else {
    output.textContent = 'Нет такой команды. Попробуйте /help.';
  }
});

command.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  command.value = '';
  output.textContent = '';
  command.blur();
});

document.addEventListener('keydown', event => {
  if (event.key !== '/' || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target.closest('input, textarea, select, [contenteditable]')) return;
  event.preventDefault();
  command.focus();
});

if (location.hash.startsWith('#case-')) {
  routes.get(location.hash.slice('#case-'.length))?.scrollIntoView({ block: 'start', behavior: 'instant' });
}
