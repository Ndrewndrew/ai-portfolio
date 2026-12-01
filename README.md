# Портфолио @ndrewx

[Открыть каталог проектов](https://ndrewndrew.github.io/ai-portfolio/) · [AI-автоматизация](https://ndrewndrew.github.io/ai-portfolio/project.html?p=ai) · [Telegram](https://t.me/ndrewx)

| Кейс | Что можно проверить |
| --- | --- |
| [Финансовый портал](https://ndrewndrew.github.io/ai-portfolio/lab/#financial-portal) | Изменить цифру в черновике, отключить автоповтор и пройти проверку по шагам |
| [Регламенты](https://ndrewndrew.github.io/ai-portfolio/lab/#rag) | Задать вопрос, выбрать цитату из результатов и повысить порог сходства |
| [Закупки](https://ndrewndrew.github.io/ai-portfolio/lab/#n8n) | Изменить сумму или вложение, провести заявку повторно и проверить журнал |
| [Звонки](https://ndrewndrew.github.io/ai-portfolio/lab/#speech) | Прослушать синтетический диалог, найти обещанный срок и перейти к реплике |
| [Заказы](https://ndrewndrew.github.io/ai-portfolio/lab/#erp) | Сравнить остатки по двум позициям, увидеть задачу CRM и провести новую ревизию |

Поиск показывает цитаты из локальной базы. Разбор звонка использует готовую расшифровку. Обмен с Odoo, 1С и CRM воспроизводят локальные адаптеры.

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

Лицензии шрифтов [JetBrains Mono](assets/OFL-JetBrains-Mono.txt) и [Golos Text](demos/OFL-Golos-Text.txt). Звонки озвучены в [Piper](https://github.com/OHF-Voice/piper1-gpl), голоса [Denis](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/denis/medium) и [Dmitri](https://huggingface.co/rhasspy/piper-voices/tree/main/ru/ru_RU/dmitri/medium).
