import { replay, search, routeRequest, intakeCases, calls, analyzeCall, integrationCases, reconcile } from './engines.mjs';

const $ = selector => document.querySelector(selector);
const text = (tag, value, className) => {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
};

const stepButtons = [...document.querySelectorAll('[data-step]')];
const scenario = $('#scenario');
const next = $('#trace-next');
let step = 0;
let traceTimer;

function showStep(position) {
  step = position;
  const [title, body] = replay(scenario.value)[step];
  $('#trace-result').replaceChildren(text('strong', title), text('p', body));
  for (const [index, button] of stepButtons.entries()) {
    if (index === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  next.textContent = step === stepButtons.length - 1 ? 'Сначала' : 'Дальше';
}

function playTrace() {
  clearInterval(traceTimer);
  showStep(0);
  traceTimer = setInterval(() => {
    showStep(step + 1);
    if (step === stepButtons.length - 1) clearInterval(traceTimer);
  }, 720);
}

stepButtons.forEach((button, index) => button.addEventListener('click', () => {
  clearInterval(traceTimer);
  showStep(index);
}));
scenario.addEventListener('change', () => { clearInterval(traceTimer); showStep(0); });
next.addEventListener('click', () => { clearInterval(traceTimer); showStep((step + 1) % stepButtons.length); });
$('[data-example]').addEventListener('click', playTrace);

let documents;
async function lookup() {
  const output = $('#rag-result');
  const question = $('#question').value.trim();
  if (!question) {
    output.replaceChildren(text('p', 'Введите вопрос к базе знаний.'));
    return;
  }
  try {
    documents ??= await fetch(new URL('./demos/knowledge.json', import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Документы недоступны');
      return response.json();
    });
    const matches = search(question, documents);
    if (!matches.length) {
      output.replaceChildren(text('strong', 'В базе нет ответа'), text('p', 'Уточните вопрос или добавьте подходящий регламент.'));
      return;
    }
    const [main, ...others] = matches;
    const source = text('small', 'Источник ' + main.id + ' — ' + main.title, 'meta');
    output.replaceChildren(text('p', main.text), source);
    if (others.length) {
      const details = text('details', '');
      details.append(text('summary', 'Другие совпадения'));
      others.forEach(hit => details.append(text('p', hit.id + ' — ' + hit.title + '. ' + hit.text)));
      output.append(details);
    }
  } catch {
    output.replaceChildren(text('p', 'Не удалось загрузить тестовые регламенты. Повторите поиск.'));
  }
}

$('#rag-form').addEventListener('submit', event => { event.preventDefault(); void lookup(); });
document.querySelectorAll('[data-query]').forEach(button => button.addEventListener('click', () => {
  $('#question').value = button.dataset.query;
  void lookup();
}));

$('#intake-run').addEventListener('click', () => {
  const input = intakeCases[$('#intake-case').value];
  const result = routeRequest(input);
  const completed = result.route === 'Уточнение' ? 2 : result.route === 'Дубль' ? 3 : 4;
  [...$('#intake-pipeline').children].forEach((item, index) => item.classList.toggle('checked', index < completed));
  $('#intake-result').replaceChildren(text('strong', result.route), text('p', result.explanation), text('small', input.id, 'meta'));
});
$('#intake-case').addEventListener('change', () => {
  for (const item of $('#intake-pipeline').children) item.classList.remove('checked');
  $('#intake-result').replaceChildren(text('p', 'Нажмите «Проверить маршрут», чтобы прогнать новую заявку.'));
});

const callCase = $('#call-case');
const transcript = $('#transcript');
const listen = $('#call-listen');

function showTranscript() {
  if ('speechSynthesis' in window) speechSynthesis.cancel();
  transcript.replaceChildren(...calls[callCase.value].map(line => {
    const row = text('li', '');
    row.append(text('time', line.time), text('p', line.speaker + ' · ' + line.text));
    return row;
  }));
  $('#call-result').replaceChildren(text('p', 'Результат появится после разбора.'));
  transcript.querySelectorAll('[data-evidence]').forEach(line => line.removeAttribute('data-evidence'));
}
callCase.addEventListener('change', showTranscript);
showTranscript();

$('#call-run').addEventListener('click', () => {
  const source = calls[callCase.value];
  const result = analyzeCall(source);
  const output = $('#call-result');
  const topic = result.tags.map(tag => tag.label + ' (' + tag.evidence.time + ')').join(', ');
  const action = result.action?.text ?? 'В расшифровке нет обещанного действия.';
  output.replaceChildren(text('strong', topic || 'Тема не определена'), text('p', action));
  if (result.deadline) output.append(text('small', 'Срок по реплике ' + result.action.time + ' — ' + result.deadline, 'meta'));
  for (const [index, row] of [...transcript.children].entries()) {
    const hasEvidence = result.action === source[index] || result.tags.some(tag => tag.evidence === source[index]);
    row.toggleAttribute('data-evidence', hasEvidence);
  }
});

if ('speechSynthesis' in window && 'SpeechSynthesisUtterance' in window) {
  function syncVoice() {
    listen.hidden = !speechSynthesis.getVoices().some(voice => voice.lang.toLowerCase().startsWith('ru'));
  }
  speechSynthesis.addEventListener('voiceschanged', syncVoice);
  syncVoice();
  listen.addEventListener('click', () => {
    speechSynthesis.cancel();
    const voice = speechSynthesis.getVoices().find(entry => entry.lang.toLowerCase().startsWith('ru'));
    if (!voice) return;
    for (const line of calls[callCase.value]) {
      const utterance = new SpeechSynthesisUtterance(line.text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      speechSynthesis.speak(utterance);
    }
  });
}

function updateErpInput() {
  const { odoo, onec } = integrationCases[$('#erp-case').value];
  $('#erp-input').replaceChildren(
    text('p', 'Odoo · ' + odoo.order_line[0].product_uom_qty + ' шт.'),
    text('p', '1С · ' + onec.Строки[0].Количество + ' шт.')
  );
  $('#erp-result').replaceChildren(text('p', 'Задача появится при расхождении.'));
}
updateErpInput();
$('#erp-case').addEventListener('change', updateErpInput);
$('#erp-run').addEventListener('click', () => {
  const result = reconcile(integrationCases[$('#erp-case').value]);
  const output = $('#erp-result');
  output.replaceChildren(text('strong', result.status), text('p', result.operation ? 'Предпросмотр задачи CRM' : 'Задача CRM не создаётся.'));
  if (result.operation) {
    const payload = text('details', '');
    payload.append(text('summary', 'Данные задачи'), text('pre', JSON.stringify(result.operation, null, 2)));
    output.append(payload);
  }
});
document.querySelectorAll('button[disabled]').forEach(button => { button.disabled = false; });
