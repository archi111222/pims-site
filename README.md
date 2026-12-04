# ПИМС — сайт

Сайт ПИМС: Главная, Мастер-классы, Аренда, Контакты. https://archi111222.github.io/pims-site/

## Устройство репозитория

- **Корень** — собранный сайт (GitHub Pages, ветка `main`): 4 страницы, `media/`, `fonts/`. Руками не правится.
- `source/` — исходники и сборка, см. `source/README.md`.
- `CLAUDE.md` — правила работы для Claude (читается автоматически в начале сеанса).
- `directives/` — пошаговые инструкции: сборка и выкладка, проверка, перевод блока на компоненты.
- `execution/` — скрипты: локальный сервер, замеры, эталон и сравнение с ним, проверка сайта.
- `ds/` — дизайн-система: опись, журнал решений, адаптив.
- `proverka/` — служебная страница проверки ширин.
- `.tmp/` — замеры и снимки, не в git.

## Работа на своём компьютере

```
git clone https://github.com/archi111222/pims-site.git
cd pims-site
pip install playwright pillow
python -m playwright install chromium
python execution/serve.py        # сайт на http://localhost:8765/
```

Дальше — Claude Code в этой папке: он сам прочитает `CLAUDE.md`.
