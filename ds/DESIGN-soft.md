# DESIGN.md — стиль сайта ПИМС (мягкий вариант)

ПИМС — пространство для врачей-косметологов в Санкт-Петербурге: мастер-классы, аренда и покупка косметологических аппаратов. Стиль: светлый, чистый, медицински аккуратный. Фирменный красный — только акцент. Фон страницы светло-серый, карточки белые со скруглением 24 и мягкой тенью, фоны секций — пудрово-розовые. Заголовки крупные и плотные (Vela Sans 600, сжатый трекинг), текст — Onest. Кнопки, метки, вкладки — капсулы.

Раскладку и стили блока пиши сам, как обычно. Но ВСЕ значения — цвета, шрифты, отступы, скругления, тени — бери из переменных сайта ниже. Свои цвета и шрифты не придумывай.

## Обязательно в каждом блоке

1. Первая строка блока (подключает стили сайта, без неё в редакторе ничего не видно):
   `<link rel="stylesheet" href="https://static.tildacdn.com/ws/project66893609/custom.css">`
2. Корень: `<section class="pims-b-ИМЯ" data-pims-ver="ИМЯ" data-section-name="Название">`, ИМЯ латиницей через дефис. Свои классы — `pims-b-ИМЯ__…` (например `pims-b-quiz__answer`).
3. Цвета только так: `var(--pims-color-…)` из списка. Никаких #hex и rgb() в своих стилях.
4. Шрифты только так: заголовки `font-family: var(--pims-font-head)`, текст `var(--pims-font-text)`. Не используй `var(--t-text-font)` и `var(--t-headline-font)`.
5. Отступы — `var(--pims-space-…)`, скругления — `var(--pims-radius-…)`, тени — `var(--pims-shadow-…)`.
6. Блок по высоте содержимого, без `100vh`. Без `!important`.
7. Vibe-блок, не «HTML-код».
8. Тексты по-русски, спокойно и конкретно, без восклицательных знаков; неразрывный пробел после коротких предлогов и перед «₽».

## Переменные

Цвета:
- `--pims-color-red-500` #FF0500 — акцент: главная кнопка, выделенное слово, активный элемент, полоса прогресса.
- `--pims-color-red-600` #E00400 — акцент при наведении.
- `--pims-color-ink-900` #1C1919 — основной текст, тёмные кнопки.
- `--pims-color-ink-600` #5F5959 — вторичный текст.
- `--pims-color-ink-500` #8E8888 — подписи, неактивное.
- `--pims-color-ink-200` #ECE8E8 — линии, рамки.
- `--pims-color-ink-100` #F1EEEE — серые подложки, дорожки.
- `--pims-color-ink-50` #F6F6F6 — фон страницы и секций.
- `--pims-color-white` #FFFFFF — карточки, поля.
- `--pims-color-pink-100` #FFEAED — мягкий розовый фон (плашки, выбранный ответ).
- `--pims-color-pink-200` #FFD9E0 — розовый при наведении.
- `--pims-color-lime-300` #DCFF73 — только метка «Новинка».

Отступы: `--pims-space-2xs` 4 · `xs` 8 · `sm` 12 · `md` 16 · `lg` 20 · `xl` 24 · `2xl` 32 · `4xl` 40 · `5xl` 48 · `6xl` 96 · `7xl` 112. Внешний отступ секции сверху/снизу — `6xl` на компьютере, `5xl` на телефоне.

Скругления: `--pims-radius-sm` 12 (поля, мелкое) · `md` 16 · `lg` 20 · `xl` 24 (карточки, плашки) · `2xl` 32 · `full` 999 (кнопки, метки, капсулы).

Тени: `--pims-shadow-soft` — карточка, `--pims-shadow-lift` — карточка при наведении, `--pims-shadow-pop` — мелкие всплывающие элементы.

Шрифты: `--pims-font-head` (Vela Sans), `--pims-font-text` (Onest).

## Размеры текста (сверяйся, сколько места нужно)

- Заголовок обложки: Vela Sans 600, 68–88px на компьютере, 56–60 на ноутбуке и планшете, 29–37 на телефоне; межстрочный 0.98, трекинг −0.05em. Нужна вся ширина контейнера — в колонку рядом с фото его не ставь.
- Заголовок секции: Vela Sans 600, 48–56px на компьютере, 40 на планшете, 24–30 на телефоне; межстрочный 1, трекинг −0.045em.
- Заголовок карточки, вопроса: Vela Sans 600, 24px (21–24 на телефоне), межстрочный 1.12, трекинг −0.02em.
- Подзаголовок: Onest 400, 18px (16 на телефоне), межстрочный 1.55, цвет ink-600.
- Текст: Onest 400, 16px, межстрочный 1.55. Текст в карточке: 14px, 1.45. Подписи: 13px.
- Акцентное слово в заголовке: класс `pims-text-accent` (красный градиент), одно-два слова.

Готовые классы текста, если удобно: `pims-text-h1`, `pims-text-h2`, `pims-text-h3`, `pims-text-lead`, `pims-text-body`, `pims-text-card`, `pims-text-caption`, `pims-text-eyebrow`.

## Готовые детали сайта (бери их, не рисуй свои)

Кнопки — капсулы, текст Onest 500:
```html
<a class="pims-btn pims-btn_color_red" href="#">Записаться</a>
<button class="pims-btn pims-btn_size_md pims-btn_color_outline" type="button">Назад</button>
<button class="pims-btn pims-btn_size_md pims-btn_color_dark" type="button">Далее</button>
```
Цвета: `_red` (одно главное действие), `_dark`, `_outline`, `_white` (на тёмном или красном фоне). Размер: по умолчанию 56, `pims-btn_size_md` — 48. Никаких дополнительных классов Тильды на кнопке (`t-btnflex` и т.п.), текст прямо в кнопке.

Метка: `<span class="pims-chip pims-chip_color_lime">Новинка</span>`.

Ссылка со стрелкой:
```html
<a class="pims-link pims-link_strong" href="#">Весь прайс<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a>
```

Поле формы и согласие:
```html
<label class="pims-field"><span class="pims-field__label">Телефон</span><input class="pims-field__input" name="Телефон" type="tel" inputmode="tel" placeholder="+7" required></label>
<label class="pims-field pims-field_type_check"><input class="pims-field__check" type="checkbox" name="Согласие" required><span class="pims-field__text">Соглашаюсь с&nbsp;политикой конфиденциальности и&nbsp;даю согласие на&nbsp;обработку персональных&nbsp;данных</span></label>
```
Форма: `<form class="… t-form js-form-proccess" role="form" action="" method="POST" data-vibeblock-form="true" data-formactiontype="2" data-inputbox=".pims-field" novalidate>`, кнопка отправки `<button class="pims-btn pims-btn_color_red t-submit" type="submit">…</button>`. Маску телефона Тильды не используй.

## Как обычно выглядят наши блоки

- Секция на фоне ink-50; содержимое в контейнере шириной до 1624px с боковыми полями `5xl` (48) на компьютере, `2xl` на планшете, `md` на телефоне.
- Карточки: белые, скругление `xl`, тень `soft`, внутренний отступ `xl`–`2xl`; при наведении поднимаются на 2px и тень `lift`.
- Плашки-призывы: розовый фон pink-100, скругление `xl`, крупный заголовок слева, кнопка справа (на телефоне — под текстом, на всю ширину).
- Выбранный вариант (ответ квиза, вкладка): тёмный фон ink-900 и белый текст, либо рамка red-500 и фон pink-100.

## Фото ПИМС (только эти, никаких стоков)

- Мастер-классы: https://static.tildacdn.com/tila3030-3038-4737-b832-323965323839/mkc2-inmode.jpg · https://static.tildacdn.com/tila6662-6462-4135-b034-393034323261/mkc2-vol.jpg · https://static.tildacdn.com/tila3939-3132-4436-b664-636635663263/mkc2-smas.jpg · https://static.tildacdn.com/tila3262-3131-4161-a531-316331633235/mkc2-inj.jpg · https://static.tildacdn.com/tila6438-6531-4130-b539-626439333638/mkc2-thr.jpg
- Лекция, группа: https://static.tildacdn.com/tila3832-3038-4337-b632-656333356265/way-learn.jpg · https://static.tildacdn.com/tila3635-6262-4537-a565-376535303533/gl-group2.jpg
- Процедура: https://static.tildacdn.com/tila3338-6634-4364-b937-613331663437/way-earn.jpg · https://static.tildacdn.com/tila6434-6336-4634-a432-653430336330/mk-model.jpg
- Аппараты (студия, 4:3): https://static.tildacdn.com/tila6539-3731-4539-b030-633934633063/cat-inm2.jpg · https://static.tildacdn.com/tila3435-6439-4566-b230-656665353532/cat-uf3.jpg · https://static.tildacdn.com/tila6536-3731-4361-b930-393637316631/cat-vol.jpg · https://static.tildacdn.com/tila3430-6531-4765-b331-346639313032/cat-bee.jpg

## Контакты
Telegram менеджера: https://t.me/marina_pims. Пространство ПИМС на Кременчугской, Санкт-Петербург.
