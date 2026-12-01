export const projects = [
  {
    id: 'ai', title: 'AI-автоматизация', short: 'ИИ',
    stack: ['LLM', 'RAG', 'n8n'],
    desc: 'Редакционный конвейер с проверкой источников, восстановлением после сбоев и отчётами в Telegram.',
    role: 'Спроектировал и настроил полный цикл для финансового портала. Темы превращаются в черновики, проходят редактуру и проверку источников, а готовые материалы попадают в календарь.',
    image: 'assets/ai-before.jpg', alternate: 'assets/ai-after.jpg',
    imageText: 'Интерфейс проверки материала финансового портала'
  },
  {
    id: 'media', title: 'Медиакаталог', short: 'Медиа',
    stack: ['Next.js', 'React', 'Convex'],
    desc: 'Поиск, каталог, личный кабинет и CMS для медиаплатформы.',
    role: 'Разрабатывал и сопровождал медиаплатформу. Перенёс каталог на Next.js и переработал выдачу данных для публичных страниц.',
    image: 'assets/media.png',
    imageText: 'Страница каталога медиаплатформы'
  },
  {
    id: 'books', title: 'Все тома', short: 'Книги',
    stack: ['Astro', 'SQLite', 'Pagefind', 'Orama'],
    desc: 'Книжный портал с порядками чтения, страницами серий и поиском по каталогу.',
    role: 'Разработал и сопровождал книжный портал. Связал авторов, серии и книги в каталоге и собрал страницы, с которых можно начать читать нужный цикл.',
    site: ['https://vsetoma.ru/', 'vsetoma.ru'],
    image: 'assets/cases/books-home.webp', alternate: 'assets/cases/books-series.webp',
    imageText: 'Главная страница книжного портала «Все тома»'
  },
  {
    id: 'events', title: 'ChangeLeaders', short: 'Сообщества',
    stack: ['WordPress', 'PHP', 'REST API', 'Timepad', 'Google Sheets'],
    desc: 'Сайт сообществ, экспертов и тренингов. От интерфейсов до поиска и интеграций.',
    role: 'Вёл сайт сообществ целиком. Отвечал за дизайн, общие компоненты, редакционные инструменты, поиск, расписание и связи с внешними сервисами.',
    site: ['https://communities.changeleaders.ru/', 'communities.changeleaders.ru'],
    image: 'assets/cases/events-home.webp', alternate: 'assets/cases/events-glossary.webp',
    imageText: 'Витрина сообществ ChangeLeaders'
  },
  {
    id: 'shop', title: 'XX Brand', short: 'Магазин',
    stack: ['WordPress', 'WooCommerce', 'PHP'],
    desc: 'Интернет-магазин женской одежды. Каталог, подбор размера и оформление заказа.',
    role: 'Дорабатывал и сопровождал магазин на WooCommerce. Работал с карточками, вариациями товаров, корзиной, оплатой и почтовыми уведомлениями.',
    site: ['https://xx-brand.ru/', 'xx-brand.ru'],
    image: 'assets/cases/shop-catalog.webp', alternate: 'assets/cases/shop-product.webp',
    imageText: 'Каталог одежды XX Brand'
  }
];

export const projectHref = project => './project.html?p=' + project.id;
