import { projects } from './content.mjs';
import { bindMobileMenu, foot, masthead, tags } from './layouts.mjs';
import { caseStudies } from './case-studies.mjs';
import { bindFlow, flowMarkup } from './case-flow.mjs';

const projectId = new URLSearchParams(location.search).get('p');
const project = projects.find(item => item.id === projectId) ?? projects[0];
const study = caseStudies[project.id];
const ai = project.id === 'ai';
const arrow = '<span aria-hidden="true">↗</span>';

document.title = project.title + ' | @ndrewx';
document.getElementById('project-root').innerHTML = `${masthead(false)}
<main class="page project-detail">
  <a class="project-back" href="./"><span aria-hidden="true">←</span> Проекты</a>
  <header class="detail-title">
    <p class="case-type-label">${study.lead}</p>
    <h1>${project.title}</h1>
    <p class="case-role">${project.role}</p>
    <div class="case-meta">${tags(project)}${project.site ? `<a href="${project.site[0]}" target="_blank" rel="noopener">${project.site[1]} ${arrow}</a>` : (ai ? `<a href="#interactive-lab">Все AI-демо <span aria-hidden="true">↓</span></a>` : '')}</div>
  </header>
  ${ai ? flowMarkup(study) : galleryMarkup(study.screens)}
  <section class="case-section" aria-labelledby="solutions-heading">
    <h2 id="solutions-heading">Что сделал</h2>
    <div class="case-notes">${study.notes.map(([title, detail]) => `<article><h3>${title}</h3><p>${detail}</p></article>`).join('')}</div>
  </section>
  ${ai ? galleryMarkup(study.screens, 'До и после проверки') : flowMarkup(study)}
  ${ai ? `<section class="case-section" id="interactive-lab" aria-labelledby="lab-heading">
    <div class="case-section-head"><h2 id="lab-heading">Интерактивы</h2><a href="./lab/">Открыть на отдельной странице ${arrow}</a></div>
    <div class="lab-outer"><iframe src="./lab/?embed=1#financial-portal" title="Интерактивы AI-автоматизации" loading="lazy"></iframe></div>
  </section>` : ''}
</main>${foot}`;

function galleryMarkup(screens, heading = 'Как выглядит проект') {
  const first = screens[0];
  return `<section class="case-section case-gallery" aria-labelledby="gallery-heading">
    <div class="case-section-head"><h2 id="gallery-heading">${heading}</h2><a id="open-screen" href="${first.file}" target="_blank" rel="noopener">Увеличить ${arrow}</a></div>
    ${screens.length > 1 ? `<div class="case-options" role="group" aria-label="Скриншоты">
      ${screens.map((screen, index) => `<button type="button" aria-pressed="${index === 0}" data-screen="${index}">${screen.label}</button>`).join('')}
    </div>` : ''}
    <figure>
      <div class="case-screen" style="--screen-width:${first.width}; --screen-height:${first.height}">
        ${screens.map((screen, index) => `<img src="${screen.file}" alt="${screen.caption}" width="${screen.width}" height="${screen.height}" decoding="async" ${index ? 'loading="lazy" hidden' : ''}>`).join('')}
      </div>
      <figcaption id="screen-caption">${first.caption}</figcaption>
    </figure>
  </section>`;
}

bindMobileMenu();
bindFlow(study);

const screenButtons = [...document.querySelectorAll('[data-screen]')];
const images = [...document.querySelectorAll('.case-screen img')];
for (const button of screenButtons) {
  button.addEventListener('click', () => {
    const index = Number(button.dataset.screen);
    for (const [position, image] of images.entries()) {
      image.hidden = position !== index;
      screenButtons[position].setAttribute('aria-pressed', String(position === index));
    }
    const selected = study.screens[index];
    document.getElementById('screen-caption').textContent = selected.caption;
    document.getElementById('open-screen').href = selected.file;
  });
}
