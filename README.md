# Прикладной ИИ

[Открыть портфолио](https://ndrewndrew.github.io/ai-portfolio/)

Financecalc — рабочий проект. Интерактивный разбор показывает его логику на тестовых данных. Остальные четыре примера можно запустить в браузере без ключей API и регистрации.

| Демо | Что можно проверить |
| --- | --- |
| [Financecalc](https://ndrewndrew.github.io/ai-portfolio/#financecalc) | Расхождение с источником, восстановление очереди, остановка после исчерпания попыток |
| [Поиск по регламентам](https://ndrewndrew.github.io/ai-portfolio/#rag) | Поиск по векторам, выдача с источником, отказ при слабом совпадении |
| [Заявки на закупку](https://ndrewndrew.github.io/ai-portfolio/#n8n) | Проверка полей, дубль, порог согласования |
| [Разбор звонка](https://ndrewndrew.github.io/ai-portfolio/#speech) | Тема звонка, обещание, срок и реплика-источник |
| [Сверка заказов](https://ndrewndrew.github.io/ai-portfolio/#erp) | Сопоставление строк Odoo и 1С, предпросмотр задачи CRM, повтор события |

## Локальный запуск

```sh
python3 -m http.server 8000
```

Откройте [локальную страницу](http://127.0.0.1:8000/). Сборка не требуется.

Для запуска поиска через LangChain установите зависимости в отдельное окружение.

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r demos/requirements.txt
python demos/rag_langchain.py 'Что делать при браке упаковки?'
```

Для n8n импортируйте [сценарий](demos/zakupki.n8n.json), запустите его вручную и проверьте результаты последнего узла. [Сборка в Make](https://ndrewndrew.github.io/ai-portfolio/demos/make.html) воспроизводит те же правила.

Данные демо вымышлены. Разбор звонка получает готовую расшифровку. Обмен с Odoo, 1С и CRM представлен локальными адаптерами. Шрифты Golos Text распространяются по [SIL Open Font License](demos/OFL-Golos-Text.txt).
