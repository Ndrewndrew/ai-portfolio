export const editorialCases = {
  source: { title: 'Расхождение с источником', draft: 10, source: 7 },
  queue: { title: 'Сбой очереди', draft: 10, source: 7 },
  budget: { title: 'Источник не ответил', draft: 10, source: null }
};

export function editorialRun(mode, draftDays, retry) {
  const { source } = editorialCases[mode];
  const initial = [
    { stage: 'Generate', state: 'done', title: 'Черновик подготовлен', detail: 'Задание получило версию и ссылку на карточку источника.' },
  ];
  if (mode === 'queue') {
    return { before: 'План v3 снова в очереди', after: retry ? 'План v4 продолжен с проверки' : 'План v3 ожидает разбора', result: retry ? 'Очередь восстановлена' : 'Остановлено', events: [
      ...initial,
      { stage: 'Execute', state: 'warn', title: 'Провайдер вернул тайм-аут', detail: 'Сохранённая стадия подготовки осталась доступна.' },
      { stage: 'Observe', state: 'done', title: 'В очереди две версии', detail: 'Выполнять следует план v4. План v3 устарел.' },
      { stage: 'Repair', state: retry ? 'done' : 'warn', title: retry ? 'Возобновлён только план v4' : 'Автовосстановление выключено', detail: retry ? 'Сохранённая стадия пропущена. Выпуск продолжился с проверки.' : 'Текущий прогон ждёт ручной проверки очереди.' }
    ]};
  }
  const before = `Срок обработки заявки — ${draftDays} дн.`;
  const mismatch = source !== draftDays;
  const fixed = source !== null && (retry || !mismatch);
  return { before, after: fixed ? `Срок обработки заявки — ${source} дн.` : 'Публикация заблокирована', result: fixed ? 'Проверка пройдена' : 'Нужна ручная проверка', events: [
    ...initial,
    { stage: 'Execute', state: mismatch ? 'warn' : 'done', title: mismatch ? 'Проверка не пройдена' : 'Срок совпадает', detail: source === null ? 'Карточка источника недоступна.' : `Черновик: ${draftDays} дн. По тестовому источнику: ${source} дн.` },
    { stage: 'Observe', state: 'done', title: mismatch ? 'Причина зафиксирована' : 'Замечаний нет', detail: mismatch ? 'В журнале сохранены спорная строка и состояние источника.' : 'Прогон готов к выпуску.' },
    { stage: 'Repair', state: fixed ? 'done' : 'warn', title: fixed ? (mismatch ? 'Строка исправлена и проверена повторно' : 'Правки не потребовались') : 'Выпуск остановлен', detail: fixed ? 'В календарь передана проверенная версия.' : 'Причина указана в отчёте. Следующий шаг остаётся за редактором.' }
  ]};
}

const stop = new Set(['как','что','кто','для','при','если','это','или','где','после','когда','нужно','надо','есть','который','наш']);
const conceptPairs = [
  ['damage', /брак|дефект|поврежд|порван|продавл|испорт/],
  ['packaging', /короб|упаков|тара|гермет/],
  ['isolate', /изолир|карантин|блокир|останов/],
  ['procurement', /закуп|поставщи|заказат/],
  ['urgent', /сроч|аварийн|горит/],
  ['approval', /соглас|одобр|утверж|лимит/],
  ['intake', /приемк|принима|принять|склад/],
  ['shipment', /поставк|накладн|отгруз/],
  ['variance', /разниц|расхожд|недост|лишн|недовоз/],
  ['outage', /полом|останов|слом|просто|неисправ/],
  ['equipment', /лини|станок|оборудован|конвей/],
  ['returns', /возврат|вернуть|рекламац|претензи/],
  ['invoice', /счет|реквизит|бухгалтер/]
];
const normalize = text => text.toLowerCase().replaceAll('ё','е');
const tokens = text => normalize(text).match(/[\p{L}\p{N}]{3,}/gu)?.filter(word => !stop.has(word)) ?? [];
function vector(words) {
  const weights = new Map();
  for (const word of words) {
    const concepts = conceptPairs.filter(([, pattern]) => pattern.test(word));
    const stem = word.replace(/(?:иями|ами|ями|ому|ыми|ими|ого|ение|ения|ание|ях|ах|ов|ей|ую|ые|ой|ая|ия|ам|ям|ом|е|а|и|ы|у)$/u,'');
    if (stem.length >= 3) weights.set(stem, 1);
    else weights.set(word, 1);
    for (const [concept] of concepts) weights.set(concept, 2.4);
  }
  return weights;
}

function similarity(a, b) {
  const norm = Math.hypot(...a.values()) * Math.hypot(...b.values());
  if (!norm) return 0;
  let dot = 0;
  for (const [feature, weight] of a) dot += weight * (b.get(feature) ?? 0);
  return dot / norm;
}

export function evidenceSearch(question, documents, cutoff) {
  const q = vector(tokens(question));
  const asksPerson = /^\s*кто(?:\s|$)/iu.test(question);
  const actor = /согласует|подтверждает|принимает решение|отвечает|ответственный/iu;
  return documents.map(document => {
    const rank = similarity(q, vector(tokens(document.title + ' ' + document.text)));
    const excerpts = document.text.match(/[^.!?]+[.!?]?/g) ?? [document.text];
    const quote = excerpts.map(fragment => ({ fragment: fragment.trim(), rank: similarity(q, vector(tokens(fragment))) + (asksPerson && actor.test(fragment) ? .72 : 0) }))
      .sort((a,b) => b.rank - a.rank)[0].fragment;
    return { ...document, quote, rank };
  }).filter(hit => hit.rank >= cutoff).sort((a,b) => b.rank - a.rank).slice(0,3);
}

export const intakeCases = {
  regular: { id: 'REQ-014', amount: 46000, supplier: 'Тест-Снаб', attachment: true },
  expensive: { id: 'REQ-015', amount: 132000, supplier: 'Тест-Снаб', attachment: true },
  incomplete: { id: 'REQ-016', amount: 82000, supplier: 'Тест-Снаб', attachment: false }
};
export const branchNames = {
  clarify: 'На уточнение',
  duplicate: 'Дубль',
  conflict: 'Конфликт версий',
  approval: 'На согласование',
  purchases: 'В закупки'
};

export function routeRequest({ id, amount, supplier, attachment }, processed) {
  if (typeof id !== 'string' || !id.trim() || !Number.isSafeInteger(amount) || amount <= 0 || typeof supplier !== 'string' || !supplier.trim() || attachment !== true) {
    return { branch: 'clarify', explanation: 'Нужны номер заявки, поставщик, положительная сумма и вложение.' };
  }
  const key = id.trim().toUpperCase();
  const signature = JSON.stringify([amount,supplier.trim()]);
  if (processed.has(key)) {
    return processed.get(key) === signature
      ? { branch: 'duplicate', explanation: 'Такой номер и содержимое уже в журнале. Повторная задача не создана.' }
      : { branch: 'conflict', explanation: 'Содержимое поменялось при том же номере. Требуется отдельная ревизия.' };
  }
  processed.set(key, signature);
  return amount >= 100000
    ? { branch: 'approval', explanation: 'Сумму от 100 000 ₽ проверяет руководитель.' }
    : { branch: 'purchases', explanation: 'Проверки пройдены. Заявка попала в очередь закупок.' };
}

export function callEvidence(lines) {
  const categories = [
    ['Срок поставки', /опазд|не пришл|задерж|разгрузк/i],
    ['Качество', /коробк|брак|порван|продавл|претензи/i],
    ['Документы', /сч[её]т|реквизит/i]
  ];
  const topic = categories.map(([label, pattern]) => {
    const line = lines.findIndex(item => item.speaker === 'Клиент' && pattern.test(item.text));
    return { label,line };
  }).find(item => item.line >= 0);
  const commitment = lines.findIndex(item => item.speaker === 'Менеджер' && /перезвоню|передам|отправлю/i.test(item.text));
  const deadline = commitment >= 0 ? lines[commitment].text.match(/сегодня до четырёх|сегодня|завтра|в пятницу|до обеда/i)?.[0] : undefined;
  return { topic, commitment, deadline };
}

export const orderCases = {
  shortage: { id: 'SO-021', items: [{ sku: 'FILM-A', title: 'Плёнка', requested: 24, stock: 20 },{sku: 'TAPE-B', title: 'Лента',requested: 12,stock: 12}] },
  match: { id: 'SO-022', items: [{ sku: 'FILM-A', title: 'Плёнка', requested: 24, stock: 24 },{sku: 'TAPE-B', title: 'Лента',requested: 12,stock: 12}] },
  mixed: { id: 'SO-023', items: [{ sku: 'FILM-A', title: 'Плёнка', requested: 24, stock: 18 },{sku: 'TAPE-B', title: 'Лента',requested: 12,stock: 15}] }
};

export const orderEvent = (id, version) => `odoo:${id}:r${version}`;

export function compareOrders(order, version, processed) {
  const {id, items} = order;
  if (items.some(({requested,stock}) => [requested,stock].some(n => !Number.isSafeInteger(n) || n < 0))) {
    return { state: 'invalid', task: null };
  }
  const event = orderEvent(id, version);
  const signature = JSON.stringify(items.map(({sku,requested,stock}) => [sku,requested,stock]));
  if (processed.has(event)) return { state: processed.get(event) === signature ? 'duplicate' : 'conflict', task: null };
  processed.set(event, signature);
  const discrepancies = items.filter(item => item.stock !== item.requested).map(({sku,requested,stock}) => ({sku,requested,stock,delta:stock-requested}));
  return { state: discrepancies.length ? 'review' : 'match', task: discrepancies.length ? { external_id:event, subject:`Сверить заказ ${id}`, discrepancies } : null };
}
