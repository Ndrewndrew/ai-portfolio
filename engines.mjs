export const steps = ['Generate', 'Execute', 'Observe', 'Repair'];

const traces = {
  source: [
    ['Черновик готов', 'Модель подготовила материал по карточке источника.'],
    ['Не прошла сверка', 'В черновике указан срок 10 дней. В тестовом источнике — 7.'],
    ['Найдено расхождение', 'Проверка сохранила спорный фрагмент и ссылку на источник.'],
    ['Исправлено, проверка пройдена', 'Пересобрали один фрагмент и повторили проверку. Материал снова можно поставить в календарь.']
  ],
  queue: [
    ['Создан план выпуска', 'У задания есть идентификатор материала и номер версии плана.'],
    ['Прогон остановился', 'Тестовый провайдер не ответил. Стадия подготовки уже сохранена.'],
    ['Найдена устаревшая запись', 'В очереди есть более новый план, а старый продолжает возвращаться.'],
    ['Очередь продолжила работу', 'Устаревший запуск пропущен. Прогон возобновлён с последней сохранённой стадии.']
  ],
  budget: [
    ['Собраны источники', 'Система начала проверку нового материала.'],
    ['Проверка снова упала', 'У источника отсутствует обязательный фрагмент. Допустимое число повторов исчерпано.'],
    ['Автоповтор остановлен', 'Сохранена причина блокировки. Подготовленные материалы остаются в очереди.'],
    ['Передано человеку', 'Публикация этого материала заблокирована. В отчёт добавлена причина и следующий шаг.']
  ]
};

export function replay(scenario) {
  return traces[scenario] ?? traces.source;
}

const stop = new Set(['как', 'что', 'кто', 'для', 'при', 'если', 'это', 'или', 'где', 'после', 'когда', 'нужно']);
const suffix = /(?:иями|ами|ями|ому|ыми|ими|ого|ему|ения|ению|ание|ами|ях|ах|ов|ей|ую|ые|ой|ая|ия|ам|ям|ом|ям|е|а|и|ы|у)$/u;

function embed(text) {
  const tokens = text.toLowerCase().replaceAll('ё', 'е').match(/[\p{L}\p{N}]{3,}/gu) ?? [];
  const values = new Map();
  for (const token of tokens) {
    if (stop.has(token)) continue;
    const reduced = token.replace(suffix, '');
    const key = reduced.length >= 3 ? reduced : token;
    values.set(key, (values.get(key) ?? 0) + 1);
  }
  return values;
}

function cosine(a, b) {
  const norm = vector => Math.hypot(...vector.values());
  const scale = norm(a) * norm(b);
  if (!scale) return 0;
  let dot = 0;
  for (const [word, weight] of a) dot += weight * (b.get(word) ?? 0);
  return dot / scale;
}

export function search(question, documents) {
  const query = embed(question);
  return documents.map(document => ({
    ...document,
    score: cosine(query, embed(document.title + ' ' + document.text))
  })).filter(hit => hit.score >= 0.095)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

export const intakeCases = {
  regular: { id: 'REQ-014', amount: 46000, supplier: 'Тест-Снаб', attachment: true, seen: false },
  expensive: { id: 'REQ-015', amount: 132000, supplier: 'Тест-Снаб', attachment: true, seen: false },
  incomplete: { id: 'REQ-016', amount: 82000, supplier: 'Тест-Снаб', attachment: false, seen: false },
  duplicate: { id: 'REQ-014', amount: 46000, supplier: 'Тест-Снаб', attachment: true, seen: true }
};

export function routeRequest({ id, amount, supplier, attachment, seen }) {
  if (typeof id !== 'string' || !id || !Number.isFinite(amount) || amount <= 0 || !supplier || !attachment) {
    return { route: 'Уточнение', explanation: 'У заявки не хватает обязательных полей или вложения.' };
  }
  if (seen) return { route: 'Дубль', explanation: 'Идентификатор уже обработан. Повторную задачу не создаём.' };
  if (amount >= 100000) return { route: 'Согласование', explanation: 'Сумму от 100 000 ₽ проверяет руководитель.' };
  return { route: 'Закупки', explanation: 'Заявка прошла проверку и готова к передаче в очередь закупок.' };
}

export const calls = {
  delivery: [
    { time: '00:02', speaker: 'Клиент', text: 'Здравствуйте. Мы не получили заказ. Доставка уже задерживается.' },
    { time: '00:09', speaker: 'Менеджер', text: 'Вижу заявку. Уточню срок у склада и перезвоню завтра.' },
    { time: '00:18', speaker: 'Клиент', text: 'Спасибо. Жду звонка до обеда.' }
  ],
  quality: [
    { time: '00:03', speaker: 'Клиент', text: 'В поставке брак. На упаковке повреждение, можем прислать фото.' },
    { time: '00:14', speaker: 'Менеджер', text: 'Пришлите номер партии и фото. Передам претензию в отдел качества.' },
    { time: '00:24', speaker: 'Клиент', text: 'Хорошо, подготовлю документы сегодня.' }
  ],
  invoice: [
    { time: '00:05', speaker: 'Клиент', text: 'Нужен новый счёт по нашему заказу. Я отправил реквизиты.' },
    { time: '00:12', speaker: 'Менеджер', text: 'Проверю реквизиты. Отправлю счёт в пятницу.' },
    { time: '00:21', speaker: 'Клиент', text: 'Хорошо, спасибо.' }
  ]
};

export function analyzeCall(transcript) {
  const topics = [
    ['Срок поставки', /доставк|задерж|не получили/i],
    ['Качество', /брак|дефект|повреждени|претензи/i],
    ['Документы', /сч[её]т|реквизит|накладн/i]
  ];
  const tags = topics.flatMap(([label, pattern]) => {
    const evidence = transcript.find(line => line.speaker === 'Клиент' && pattern.test(line.text));
    return evidence ? [{ label, evidence }] : [];
  });
  const action = transcript.find(line => line.speaker === 'Менеджер' && /перезвоню|передам|отправлю/i.test(line.text));
  const deadline = action?.text.match(/завтра|сегодня|в пятницу|до обеда/i)?.[0];
  return { tags, action, deadline };
}

export const integrationCases = {
  equal: { odoo: { name: 'SO-021', order_line: [{ default_code: 'FILM-A', product_uom_qty: 24 }] }, onec: { НомерЗаказа: 'SO-021', Строки: [{ Артикул: 'FILM-A', Количество: 24 }] }, eventId: 'odoo:SO-021:v1', seen: false },
  mismatch: { odoo: { name: 'SO-021', order_line: [{ default_code: 'FILM-A', product_uom_qty: 24 }] }, onec: { НомерЗаказа: 'SO-021', Строки: [{ Артикул: 'FILM-A', Количество: 20 }] }, eventId: 'odoo:SO-021:v2', seen: false },
  replay: { odoo: { name: 'SO-021', order_line: [{ default_code: 'FILM-A', product_uom_qty: 24 }] }, onec: { НомерЗаказа: 'SO-021', Строки: [{ Артикул: 'FILM-A', Количество: 20 }] }, eventId: 'odoo:SO-021:v2', seen: true }
};

export function reconcile({ odoo, onec, eventId, seen }) {
  if (seen) return { status: 'Уже обработано', event_id: eventId, operation: null };
  if (odoo.name !== onec.НомерЗаказа) return { status: 'Разные заказы', event_id: eventId, operation: null };
  const expected = new Map(odoo.order_line.map(row => [row.default_code, row.product_uom_qty]));
  const actual = new Map(onec.Строки.map(row => [row.Артикул, row.Количество]));
  const skus = new Set([...expected.keys(), ...actual.keys()]);
  const discrepancies = [...skus].flatMap(sku => {
    const ordered = expected.get(sku) ?? 0;
    const available = actual.get(sku) ?? 0;
    return ordered !== available ? [{ sku, ordered, available }] : [];
  });
  return {
    status: discrepancies.length ? 'Нужна сверка' : 'Количество совпадает',
    event_id: eventId,
    operation: discrepancies.length
      ? { type: 'crm.task.preview', key: eventId, order: odoo.name, discrepancies }
      : null
  };
}
