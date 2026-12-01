import {projects} from './content.mjs';
import {bindMobileMenu,foot,masthead,preview,tags} from './layouts.mjs';

const params=new URLSearchParams(location.search);
const project=projects.find(item=>item.id===params.get('p'))??projects[0];
const ai=project.id==='ai';
document.title=project.title+' | @ndrewx';
document.getElementById('project-root').innerHTML=`${masthead(false)}
<main class="page project-detail">
  <a class="project-back" href="./"><span aria-hidden="true">←</span> Проекты</a>
  <div class="detail-title"><h1>${project.title}</h1>${tags(project)}<p>${project.role}</p></div>
  ${ai?`<div class="lab-outer"><iframe src="./lab/?embed=1#financial-portal" title="Интерактивы AI-автоматизации"></iframe></div>
  <a class="inline-link" href="./lab/">Открыть демо на отдельной странице <span aria-hidden="true">↗</span></a>`:
  `<div class="detail-content">${preview(project)}<div><h2>Что сделал</h2><ul>${project.outcomes.map(outcome=>`<li>${outcome}</li>`).join('')}</ul></div></div>`}
</main>${foot}`;
bindMobileMenu();
