# AI-портфолио @ndrewx

[Открыть портфолио](https://ndrewndrew.github.io/ai-portfolio/) · [Telegram](https://t.me/ndrewx)

| Кейс | Что можно проверить |
| --- | --- |
| [Financecalc](https://ndrewndrew.github.io/ai-portfolio/#financecalc) | Изменить цифру в черновике, отключить автоповтор, пройти журнал по шагам и сравнить исходный текст с результатом |
| [Регламенты](https://ndrewndrew.github.io/ai-portfolio/#rag) | Задать вопрос, выбрать цитату из результатов и повысить порог сходства |
| [Закупки](https://ndrewndrew.github.io/ai-portfolio/#n8n) | Изменить сумму или вложение, провести заявку повторно и проверить журнал |
| [Звонки](https://ndrewndrew.github.io/ai-portfolio/#speech) | Прослушать синтетический диалог, найти обещанный срок и перейти к реплике |
| [Заказы](https://ndrewndrew.github.io/ai-portfolio/#erp) | Сравнить остатки по двум позициям, увидеть задачу CRM и провести новую ревизию |

Financecalc — рабочий проект. Его прогон и четыре остальных демо используют тестовые данные. Поиск показывает цитаты из локальной базы. Разбор звонка получает готовую расшифровку. Обмен с Odoo, 1С и CRM представлен локальными адаптерами.

## Запуск

```sh
python3 -m http.server 8000
```

Откройте [локальную страницу](http://127.0.0.1:8000/). Сборка не требуется.

Для запуска отдельного примера на LangChain установите зависимости в виртуальном окружении.

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r demos/requirements.txt
python demos/rag_langchain.py 'Что делать при браке упаковки?'
```

[Сценарий n8n](demos/zakupki.n8n.json) запускается вручную и использует журнал в пределах текущего прогона. [Инструкция для Make](https://ndrewndrew.github.io/ai-portfolio/demos/make.html) воспроизводит правила на отдельном тестовом журнале.

Шрифт Golos Text распространяется по [SIL Open Font License](demos/OFL-Golos-Text.txt). Звонки озвучены локально с помощью [Piper](https://github.com/OHF-Voice/piper1-gpl), модели [Denis](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/denis/medium) и [Dmitri](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/dmitri/medium).
