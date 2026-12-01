export function flowMarkup(study) {
  const [first] = Object.keys(study.options);
  const initial = study.trace(first);
  return `<section class="case-section case-flow" aria-labelledby="flow-heading">
    <header class="flow-header"><h2 id="flow-heading">${study.heading}</h2><p>${study.prompt}</p></header>
    <div class="flow-controls"><div class="case-options flow-options" role="group" aria-label="Сценарий">
      ${Object.entries(study.options).map(([id, label]) => `<button type="button" aria-pressed="${id === first}" data-flow-option="${id}">${label}</button>`).join('')}
    </div><button type="button" class="flow-run">Запустить <span aria-hidden="true">▶</span></button></div>
    <div class="flow-body">
      <section class="flow-node flow-input"><h3>На входе</h3><p></p><span class="flow-wire" aria-hidden="true"></span></section>
      <section class="flow-process"><h3>Шаги процесса</h3>
        <ol>${initial.steps.map((_, index) => `<li><button type="button" data-step="${index}"><span class="flow-dot" aria-hidden="true"></span><span class="flow-step-id"></span><span class="flow-step-text"></span></button></li>`).join('')}</ol>
      </section>
      <section class="flow-node flow-output"><h3>На выходе</h3><strong></strong><p></p><span class="flow-wire" aria-hidden="true"></span></section>
    </div>
    <p class="sr" id="flow-announcement" role="status"></p>
  </section>`;
}

export function bindFlow(study) {
  const flow = document.querySelector('.case-flow');
  const input = flow.querySelector('.flow-input p');
  const output = flow.querySelector('.flow-output');
  const title = output.querySelector('strong');
  const detail = output.querySelector('p');
  const announcement = flow.querySelector('#flow-announcement');
  const options = [...flow.querySelectorAll('[data-flow-option]')];
  const steps = [...flow.querySelectorAll('[data-step]')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let scenario = study.trace(options[0].dataset.flowOption);
  let timer;
  const stateNames = { waiting: 'Ожидает', done: 'Выполнено', warn: 'Замечание' };

  function display(last, current = -1, running = false) {
    for (const [index, button] of steps.entries()) {
      button.dataset.state = index > last ? 'waiting' : scenario.steps[index].state;
      const { label, text } = scenario.steps[index];
      button.setAttribute('aria-label', [label, text, stateNames[button.dataset.state]].join('. '));
      button.dataset.active = String(index === current);
      if (index === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }

    const complete = last >= steps.length - 1;
    output.dataset.state = complete ? scenario.result.state : 'waiting';
    title.textContent = complete ? scenario.result.title : running ? 'Прогон идёт' : 'Шаг ' + (current + 1) + ' из ' + steps.length;
    detail.textContent = complete ? scenario.result.text : running ? 'Результат появится после последнего шага.' : scenario.steps[current].text;
  }

  function loadScenario(next) {
    clearTimeout(timer);
    delete flow.dataset.phase;
    scenario = next;
    input.textContent = next.input;
    for (const [index, step] of next.steps.entries()) {
      steps[index].querySelector('.flow-step-id').textContent = step.label;
      steps[index].querySelector('.flow-step-text').textContent = step.text;
    }
    display(steps.length - 1);
  }

  function play(index) {
    display(index, index, true);
    if (index === steps.length - 1) {
      flow.dataset.phase = 'finished';
      announcement.textContent = scenario.result.title + '. ' + scenario.result.text;
    } else {
      timer = setTimeout(() => play(index + 1), 620);
    }
  }

  loadScenario(scenario);
  for (const button of options) {
    button.addEventListener('click', () => {
      for (const option of options) option.setAttribute('aria-pressed', String(option === button));
      loadScenario(study.trace(button.dataset.flowOption));
      announcement.textContent = scenario.result.title + '. ' + scenario.result.text;
    });
  }

  for (const [index, step] of steps.entries()) {
    step.addEventListener('click', () => {
      clearTimeout(timer);
      delete flow.dataset.phase;
      display(index, index);
      announcement.textContent = scenario.steps[index].text;
    });
  }

  flow.querySelector('.flow-run').addEventListener('click', () => {
    clearTimeout(timer);
    flow.dataset.phase = 'running';
    announcement.textContent = '';
    play(motion.matches ? steps.length - 1 : 0);
  });
}
