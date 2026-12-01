import {projects,projectHref} from './content.mjs';

export const contact = `<a class="identity" href="https://t.me/ndrewx" aria-label="@ndrewx в Telegram"><svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 4.7 18.8 20c-.3 1.1-.9 1.4-1.8.9l-5-3.7-2.4 2.3c-.3.3-.5.5-1 .5l.4-5.1 9.2-8.3c.4-.3-.1-.5-.6-.2L6.2 13.6 1.3 12c-1.1-.3-1.1-1 .2-1.5l19.3-7.4c.9-.3 1.6.2 1.2 1.6Z"/></svg>@ndrewx</a>`;

export function masthead(home = true) {
  const root = home ? '#projects' : './';
  return `<header class="masthead">
    <div class="page mast-inner">${contact}
    <nav aria-label="Разделы"><a href="${root}" aria-current="${home ? 'page' : 'false'}">Projects</a><a href="https://github.com/Ndrewndrew">GitHub <span aria-hidden="true">↗</span></a></nav>
    <details class="mobile-menu"><summary aria-label="Меню">☰</summary><div><a href="${root}">Projects</a><a href="https://github.com/Ndrewndrew">GitHub</a></div></details>
    </div>
  </header>`;
}
export function bindMobileMenu() {
  const menu = document.querySelector('.mobile-menu');
  for (const link of menu.querySelectorAll('a')) link.addEventListener('click', () => { menu.open = false; });
}

export const foot = `<footer class="page site-foot"><a href="https://t.me/ndrewx">Telegram <span aria-hidden="true">↗</span></a></footer>`;

function sourceImage(path, alt, classes) {
  return `<img class="${classes}" src="${path}" alt="${alt}" width="1024" height="576" loading="lazy" decoding="async">`;
}
function figureContent(project) {
  if (project.image) return sourceImage(project.image,project.imageText,'cover-main');
  if (project.id === 'books') {
    return `<div class="book-cover" aria-hidden="true">
      <div class="book-lines"><b>Порядок<br>чтения</b><span>Тома и издания</span></div>
      <span class="book-spine"><small>Том</small>I</span><span class="book-spine"><small>Том</small>II</span><span class="book-spine"><small>Том</small>III</span>
      <span class="book-index">Серия / Том / Издание</span>
    </div>`;
  }
  return `<div class="shop-cover" aria-hidden="true">
    <div class="shop-graphic"><i></i><i></i><i></i></div>
    <div class="shop-options"><b>Вариант товара</b><span>S <b>M</b> L</span><span>Выбран размер M</span><strong>В корзину</strong></div>
  </div>`;
}

export function preview(project, interactive = false) {
  const alt = project.alternate
    ? sourceImage(project.alternate,'','cover-alt')
    : `<div class="cover-alt cover-notes" aria-hidden="true"><b>${project.title}</b><ol>${project.outcomes.map(x=>`<li>${x}</li>`).join('')}</ol></div>`;
  return `<div class="cover cover-${project.id}${interactive?' cover-switch':''}">${figureContent(project)}${interactive?alt:''}</div>`;
}
export const tags = project => `<ul class="stack" aria-label="Стек">${project.stack.map(name=>`<li>${name}</li>`).join('')}</ul>`;
const arrow = '<span class="arrow" aria-hidden="true">↗</span>';

export function shell() {
  const cards = projects.map(item => `<a class="shell-card" id="case-${item.id}" href="${projectHref(item)}" target="_blank" rel="noopener">
    <div class="shell-caption"><span>${item.title}</span>${arrow}</div>
    ${preview(item,true)}
    <div class="shell-text"><p>${item.desc}</p>${tags(item)}<span class="open-label">Открыть проект ↗</span></div>
    </a>`).join('');
  return `${masthead()}<main class="page" id="projects">
    <section class="shell-intro"><h1>~/projects<span aria-hidden="true">_</span></h1><p>Проекты по разработке и автоматизации.</p></section>
    <div class="shell-prompt"><form id="command-form"><label class="sr" for="command">Быстрый переход к проекту</label><span aria-hidden="true">❯</span><input id="command" placeholder="/help" maxlength="24" autocomplete="off" spellcheck="false"><button type="submit" aria-label="Выполнить команду">↵</button></form>
    <output id="command-output" aria-live="polite"></output></div>
    <nav class="shell-index" aria-label="Указатель проектов">${projects.map(x=>`<a href="#case-${x.id}">/${x.id} <small>${x.short}</small></a>`).join('')}</nav>
    <div class="shell-grid">${cards}</div>
  </main>${foot}`;
}
