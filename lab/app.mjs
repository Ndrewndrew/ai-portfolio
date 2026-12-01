import { editorialCases, editorialRun, evidenceSearch, intakeCases, branchNames, routeRequest, callEvidence, orderCases, orderEvent, compareOrders } from './engines.mjs';

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const formatDecimal = new Intl.NumberFormat('ru', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const node = (tag, text, className) => {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  return element;
};
function readout(element, title, detail, state = '') {
  element.dataset.state = state;
  element.replaceChildren(node('strong', title), node('p', detail));
}

const links = $$('[data-case]');
const panels = new Map(links.map(link => [link.dataset.case, $(link.hash)]));
const audio = $('#audio');
let currentCase;

function openCase(key) {
  key = panels.has(key) ? key : key === 'demos' ? currentCase ?? 'financial-portal' : 'financial-portal';
  if (key === currentCase) return;
  if (currentCase === 'speech') audio.pause();
  for (const link of links) {
    const active = link.dataset.case === key;
    panels.get(link.dataset.case).hidden = !active;
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  currentCase = key;
  if (key === 'speech') void fetchCalls();
}

for (const [index, link] of links.entries()) {
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    openCase(link.dataset.case);
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
  });
  link.addEventListener('keydown', event => {
    const direction = { ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1 }[event.key];
    if (!direction && !['Home','End'].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1
      : (index + direction + links.length) % links.length;
    links[next].focus();
    links[next].click();
  });
}
window.addEventListener('popstate', () => openCase(location.hash.slice(1)));
window.addEventListener('hashchange', () => openCase(location.hash.slice(1)));

const scenario = $('#finance-scenario');
const draft = $('#draft-days');
const autoRepair = $('#allow-repair');
const stageButtons = $$('[data-step]');
const financeButton = $('#finance-run');
const verdict = $('#finance-verdict');
let activeTrace;
let frame;
let runTimer;

function showFrame(index) {
  const event = activeTrace.events[index];
  frame = index;
  for (const button of stageButtons) {
    if (+button.dataset.step === index) button.setAttribute('aria-current','step');
    else button.removeAttribute('aria-current');
  }
  readout($('#trace-result'), event.title, event.detail, event.state);
  const last = index === 3;
  const before = $('#finance-before');
  const after = $('#finance-after');
  const changedNumber = last && scenario.value === 'source' && activeTrace.before !== activeTrace.after && /[0-9]/.test(activeTrace.after);
  if (changedNumber) {
    for (const [element, value, tag] of [[before, activeTrace.before, 'del'], [after, activeTrace.after, 'ins']]) {
      const match = /^(.*?)([0-9]+)(.*)$/.exec(value);
      element.replaceChildren(match[1], node(tag,match[2]),match[3]);
    }
  } else {
    before.textContent = activeTrace.before;
    after.textContent = last ? activeTrace.after : 'Проверка идёт…';
  }
  after.classList.toggle('changes', last && activeTrace.before !== activeTrace.after);
  verdict.textContent = last ? activeTrace.result : event.stage;
  verdict.dataset.state = last ? event.state : '';
  if (last) {
    clearInterval(runTimer);
    financeButton.textContent = 'Повторить';
  }
}

function resetTrace() {
  clearInterval(runTimer);
  const entry = editorialCases[scenario.value];
  $('#draft-field').classList.toggle('ghost-label', scenario.value !== 'source');
  draft.disabled = scenario.value !== 'source';
  const days = scenario.value === 'source' && draft.validity.valid && draft.valueAsNumber > 0 ? draft.valueAsNumber : entry.draft;
  activeTrace = editorialRun(scenario.value, days, autoRepair.checked);
  for (const button of stageButtons) button.removeAttribute('aria-current');
  $('#finance-before').textContent = activeTrace.before;
  $('#finance-after').textContent = 'Пока ожидает проверки';
  $('#finance-after').classList.remove('changes');
  verdict.dataset.state = '';
  verdict.textContent = 'Готов к запуску';
  readout($('#trace-result'), 'Прогон готов', 'Запустите прогон или выберите этап.');
  financeButton.textContent = 'Запустить';
}
for (const control of [scenario,draft,autoRepair]) control.addEventListener('input', resetTrace);
financeButton.addEventListener('click', () => {
  if (!draft.disabled && !draft.reportValidity()) return;
  resetTrace();
  showFrame(0);
  financeButton.textContent = 'Сначала';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) showFrame(3);
  else runTimer = setInterval(() => showFrame(frame + 1), 535);
});
stageButtons.forEach((button,index) => button.addEventListener('click', () => {
  if (!draft.disabled && !draft.reportValidity()) return;
  clearInterval(runTimer);
  financeButton.textContent = 'Запустить';
  showFrame(index);
}));
resetTrace();

let knowledge;
let knowledgeRequest;
let lastQuestion;
let searchCounter = 0;
const rankThreshold = $('#rag-threshold');
const ragQuery = $('#rag-query');
const ragOutput = $('#rag-result');
const threshold = () => Number(rankThreshold.value) / 100;

function renderLookup(question) {
  const list = $('#rag-sources');
  const matches = evidenceSearch(question, knowledge, threshold());
  list.replaceChildren();
  if (!matches.length) {
    readout(ragOutput, 'В базе нет ответа', 'При таком пороге ни один фрагмент не подходит.', 'warn');
    list.append(node('p', 'Нет совпадений выше порога', 'case-note'));
    return;
  }
  const buttons = matches.map(hit => {
    const button = node('button','');
    button.type = 'button';
    button.title = hit.id + ' ' + hit.title;
    button.style.setProperty('--score', hit.rank.toFixed(3));
    button.append(node('span',hit.id + ' · ' + hit.title),node('span',formatDecimal.format(hit.rank)));
    return button;
  });
  function focusEvidence(index) {
    const hit = matches[index];
    readout(ragOutput, hit.title, hit.quote, 'done');
    ragOutput.append(node('small', 'Источник ' + hit.id, 'source-ref'));
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(i===index)));
  }
  buttons.forEach((button,index) => {
    button.addEventListener('click',() => focusEvidence(index));
    list.append(button);
  });
  focusEvidence(0);
}
async function searchDocs() {
  const question = ragQuery.value.trim();
  if (!question) {
    readout(ragOutput,'Укажите вопрос','Можно начать с готового примера.','warn');
    return;
  }
  lastQuestion = question;
  const request = ++searchCounter;
  if (!knowledge) {
    readout(ragOutput,'Загружаю регламенты','');
    try {
      knowledgeRequest ??= fetch(new URL('../demos/knowledge.json',import.meta.url)).then(response => {
        if (!response.ok) throw new Error('Не удалось открыть файл');
        return response.json();
      });
      knowledge = await knowledgeRequest;
    } catch {
      knowledgeRequest = null;
      if (request === searchCounter) readout(ragOutput,'Не удалось загрузить базу','Повторите поиск.','warn');
      return;
    }
  }
  if (request === searchCounter) renderLookup(question);
}
$('#rag-form').addEventListener('submit',event => {event.preventDefault(); void searchDocs();});
$$('[data-query]').forEach(button => button.addEventListener('click',() => {
  ragQuery.value = button.dataset.query;
  void searchDocs();
}));
rankThreshold.addEventListener('input',() => {
  $('#rag-value').textContent = formatDecimal.format(threshold());
  if (knowledge && lastQuestion) renderLookup(lastQuestion);
});

const intakePreset = $('#intake-case');
const attachment = $('#intake-attachment');
const amount = $('#intake-amount');
const book = new Map();
const intakeResult = $('#intake-result');
const branches = $$('#intake-flow [data-branch]');
function resetFlow() {
  readout(intakeResult, 'Заявка готова к проверке', 'Порог согласования — 100 000 ₽.');
  branches.forEach(element => element.removeAttribute('data-active'));
}
intakePreset.addEventListener('change',() => {
  const preset = intakeCases[intakePreset.value];
  amount.value = preset.amount;
  attachment.checked = preset.attachment;
  resetFlow();
});
$('#intake-form').addEventListener('submit',event => {
  event.preventDefault();
  const result = routeRequest({...intakeCases[intakePreset.value], amount:amount.valueAsNumber, attachment:attachment.checked},book);
  const good = ['purchases','approval'].includes(result.branch);
  readout(intakeResult,branchNames[result.branch],result.explanation,good?'done':'warn');
  branches.forEach(element => element.toggleAttribute('data-active',element.dataset.branch === (result.branch === 'conflict' ? 'duplicate' : result.branch)));
  $('#intake-count').textContent = 'Проведено: ' + book.size;
});
$('#intake-reset').addEventListener('click',() => {
  book.clear();
  resetFlow();
  $('#intake-count').textContent = 'Проведено: 0';
});

let callData;
let callRequest;
let sample;
let deferredSeek;
let clipRequest = 0;
let clipURL;
const callSelect = $('#call-select');
const play = $('#play-audio');
const playback = $('#seek');
const transcript = $('#call-transcript');
const bars = $('#wave-bars');
const clock = $('#audio-clock');
const inspector = $('#call-result');
const analyze = $('#analyze-call');
let lineControls = [];
let barElements = [];
let currentLine = -1;
const time = seconds => `${String(Math.floor(seconds / 60)).padStart(2,'0')}:${String(Math.floor(seconds % 60)).padStart(2,'0')}`;

async function fetchCalls() {
  if (callData || callRequest) return;
  try {
    callRequest = fetch(new URL('../demos/calls/calls.json',import.meta.url)).then(response => {
      if (!response.ok) throw new Error('Недоступен файл аудио');
      return response.json();
    });
    callData = await callRequest;
    setRecording();
    for (const control of [callSelect,playback,analyze]) control.disabled = false;
  } catch {
    callRequest = null;
    readout(inspector,'Записи не загрузились','Перейдите в другой проект и откройте звонки снова.','warn');
  }
}
function setRecording() {
  sample = callData[callSelect.value];
  audio.pause();
  play.disabled = true;
  audio.removeAttribute('src');
  audio.load();
  if (clipURL) URL.revokeObjectURL(clipURL);
  clipURL = undefined;
  const request = ++clipRequest;
  const file = new URL('../demos/calls/' + sample.audio,import.meta.url);
  void fetch(file).then(response => {
    if (!response.ok) throw new Error('Недоступна запись');
    return response.blob();
  }).then(blob => {
    if (request !== clipRequest) return;
    clipURL = URL.createObjectURL(blob);
    audio.src = clipURL;
    play.disabled = false;
  }).catch(() => {
    if (request === clipRequest) readout(inspector,'Запись не загрузилась','Можно открыть другую запись или прочитать расшифровку.','warn');
  });
  playback.max = sample.length;
  playback.value = 0;
  currentLine = -1;
  deferredSeek = undefined;
  barElements = sample.peaks.map(value => {
    const bar = node('i','');
    bar.style.setProperty('--peak',Math.max(.06,value).toFixed(3));
    return bar;
  });
  bars.replaceChildren(...barElements);
  lineControls = sample.lines.map(line => {
    const button = node('button','');
    button.type = 'button';
    const words = node('span','');
    words.append(node('em',line.speaker),document.createTextNode(line.text));
    button.append(node('time',time(line.at)),words);
    button.addEventListener('click',() => jumpTo(line.at));
    return button;
  });
  transcript.replaceChildren(...lineControls.map(button => {
    const row = node('li','');
    row.append(button);
    return row;
  }));
  transcript.scrollTop = 0;
  renderPlayback(0);
  readout(inspector,'Результат разбора','Нажмите «Найти обещание».');
}
function jumpTo(position) {
  if (!sample) return;
  const target = Math.min(sample.length,Math.max(0,position));
  deferredSeek = target;
  applySeek();
  renderPlayback(target);
}
function applySeek() {
  if (deferredSeek === undefined || !audio.seekable.length) return;
  const end = audio.seekable.end(audio.seekable.length-1);
  if (deferredSeek > end + .02) return;
  const target = Math.min(deferredSeek,end);
  deferredSeek = undefined;
  audio.currentTime = target;
}
function renderPlayback(position) {
  if (!sample) return;
  const bounded = Math.min(sample.length,position);
  playback.value = bounded;
  clock.textContent = time(bounded) + ' / ' + time(sample.length);
  const progress = bounded / sample.length;
  barElements.forEach((element,index) => element.toggleAttribute('data-played',index/barElements.length < progress));
  const active = sample.lines.findIndex(line => bounded >= line.at && bounded <= line.end);
  if (currentLine === active) return;
  if (currentLine >= 0) lineControls[currentLine]?.removeAttribute('aria-current');
  currentLine = active;
  if (active < 0) return;
  const button = lineControls[active];
  button.setAttribute('aria-current','true');
  if (!audio.paused) {
    const buttonBounds = button.getBoundingClientRect();
    const region = transcript.getBoundingClientRect();
    if (buttonBounds.bottom > region.bottom || buttonBounds.top < region.top) transcript.scrollTop += buttonBounds.top - region.top - 8;
  }
}
callSelect.addEventListener('change',setRecording);
playback.addEventListener('input',() => jumpTo(Number(playback.value)));
play.addEventListener('click',() => {
  if (!audio.paused) audio.pause();
  else void audio.play().catch(() => readout(inspector,'Не удалось воспроизвести запись','Выберите другую запись или попробуйте ещё раз.','warn'));
});
for (const event of ['loadedmetadata','progress','canplay','canplaythrough']) audio.addEventListener(event, applySeek);
audio.addEventListener('timeupdate',()=>renderPlayback(deferredSeek ?? audio.currentTime));
for (const event of ['play','pause','ended']) audio.addEventListener(event,() => {
  const paused = audio.paused || audio.ended;
  play.setAttribute('aria-label',paused?'Воспроизвести':'Пауза');
  $('#play-audio path').setAttribute('d',paused?'M5 2.5 13 8l-8 5.5z':'M4 3h3v10H4zm5 0h3v10H9z');
});

function evidenceButton(line, label) {
  const control = node('button',label,'link-button quote-link');
  control.type = 'button';
  control.addEventListener('click',() => jumpTo(line.at));
  return control;
}
analyze.addEventListener('click',() => {
  const {topic,commitment,deadline} = callEvidence(sample.lines);
  const line = sample.lines[commitment];
  readout(inspector,topic?.label ?? 'Тема не определена',line?.text ?? 'В расшифровке нет обещанного действия.','done');
  if (line) inspector.append(evidenceButton(line,(deadline ? 'Срок: ' + deadline + ' · ' : 'Реплика · ') + time(line.at)));
  if (topic) {
    const evidence = sample.lines[topic.line];
    inspector.append(evidenceButton(evidence,'Причина звонка · '+time(evidence.at)));
  }
  lineControls.forEach((button,index) => button.toggleAttribute('data-evidence', index === topic?.line || index === commitment));
});

const orderSelect = $('#order-select');
const orderLines = $('#order-lines');
const orderResult = $('#order-result');
const fingerprints = new Map();
const tasks = new Map();
const revisions = new Map();
const inventory = new Map();
const currentOrder = () => inventory.get(orderSelect.value);
const revision = () => revisions.get(orderSelect.value) ?? 1;
Object.entries(orderCases).forEach(([key,order]) => inventory.set(key,structuredClone(order)));

function paintOrder() {
  const order = currentOrder();
  $('#order-event').textContent = orderEvent(order.id,revision());
  const rows = order.items.map((item,index) => {
    const tr = node('tr','');
    const editable = node('td','');
    const input = node('input','');
    input.type = 'number';
    input.min = '0';
    input.max = '999999';
    input.step = '1';
    input.inputMode = 'numeric';
    input.id = 'stock-'+index;
    input.setAttribute('aria-label','Остаток в 1С для ' + item.sku);
    input.value = Number.isFinite(item.stock) ? item.stock : '';
    editable.append(input);
    const difference = node('td','');
    function delta() {
      const quantity = item.stock - item.requested;
      difference.textContent = Number.isFinite(quantity) ? (quantity > 0 ? '+' : '') + quantity : '—';
      difference.toggleAttribute('data-diff',Number.isFinite(quantity) && quantity !== 0);
    }
    delta();
    input.addEventListener('input',() => {
      item.stock = input.validity.valid ? input.valueAsNumber : NaN;
      delta();
    });
    tr.append(node('th',item.sku), node('td',String(item.requested)), editable, difference);
    tr.firstElementChild.scope = 'row';
    tr.firstElementChild.title = item.title;
    return tr;
  });
  orderLines.replaceChildren(...rows);
}
function initialOrder() {
  readout(orderResult,'Задач для этого прогона пока нет','Измените остаток или запустите сверку.');
}
orderSelect.addEventListener('change',() => { paintOrder(); initialOrder(); });
$('#order-revision').addEventListener('click',() => {
  revisions.set(orderSelect.value,revision()+1);
  paintOrder();
  initialOrder();
});
$('#order-run').addEventListener('click',() => {
  const {state,task} = compareOrders(currentOrder(),revision(),fingerprints);
  const messages = {
    review:['Создана задача CRM','Расхождения по строкам сохранены в локальном журнале.'],
    match:['Остатки сошлись','Задача не требуется.'],
    duplicate:['Событие уже обработано','При повторе с той же ревизией задачи не дублируются.'],
    conflict:['Изменение под тем же ID','Откройте новую ревизию, чтобы провести изменившиеся остатки.'],
    invalid:['Проверьте остатки','Для каждой строки нужно целое неотрицательное число.']
  };
  readout(orderResult,...messages[state],['review','match'].includes(state)?'done':'warn');
  if (task) {
    tasks.set(task.external_id,task);
    const detail = node('details','');
    detail.append(node('summary','JSON задачи'),node('pre',JSON.stringify(task,null,2)));
    orderResult.append(detail);
  }
  $('#order-count').textContent = 'Задач CRM: ' + tasks.size;
});
$('#order-reset').addEventListener('click',() => {
  fingerprints.clear();
  tasks.clear();
  $('#order-count').textContent = 'Задач CRM: 0';
  initialOrder();
});
paintOrder();
openCase(location.hash.slice(1));
