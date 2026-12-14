# DESIGN.md — дизайн-система сайта ПИМС

ПИМС — пространство для врачей-косметологов в Санкт-Петербурге: мастер-классы, аренда и покупка косметологических аппаратов. Стиль: светлый, чистый, медицински аккуратный; фирменный красный как акцент, мягкие розово-пудровые фоны секций, крупные плотные заголовки, капсульные кнопки, белые карточки со скруглением 24 и мягкой тенью.

У сайта есть готовая дизайн-система (UI-кит). Её стили уже лежат в проекте («Пользовательские CSS-стили»). Каждый новый блок собирается ТОЛЬКО из компонентов кита.

## Обязательные правила для каждого блока

1. Блок начинается ровно с этой строки (без неё блок в редакторе будет без стилей):
   `<link rel="stylesheet" href="https://static.tildacdn.com/ws/project66893609/custom.css">`
2. Корень блока:
   `<section class="pims-b-ИМЯ pims-section" data-pims-ver="ИМЯ" data-section-name="Название блока">`
   ИМЯ — латиницей через дефис, по смыслу (promo-jan, cover-rent). Атрибут `data-pims-ver` обязателен: он включает базовые стили кита.
3. Только классы кита с приставкой `pims-` (ниже). Не создавай классы `vb-…`, не придумывай свои цвета, шрифты, размеры, тени, градиенты, фоны с шумом.
4. Свои классы для раскладки называй только от имени блока: `pims-b-ИМЯ__card`, `pims-b-ИМЯ__text`. Не придумывай новые «компоненты» с приставкой `pims-` (`pims-cta`, `pims-promo` и т.п.): такие имена зарезервированы за китом. Сброс (`box-sizing`, `font: inherit` у полей, отступы у заголовков) НЕ пиши — он уже есть в ките.
5. Свой `<style>` — только для раскладки, которой нет в ките (например, особая сетка). В нём только классы `pims-b-ИМЯ__…` и только переменные кита: `var(--pims-space-md)`, `var(--pims-color-ink-900)`, `var(--pims-radius-xl)`, `var(--pims-shadow-soft)`. Нельзя: #цвета, rgb(), px-размеры шрифтов, свои font-family, `!important`, `100vh`.
6. Высота блока — по содержимому, не по высоте экрана.
7. Тексты по-русски, спокойно и конкретно; неразрывный пробел после коротких предлогов и перед «₽» (`&nbsp;`). Без восклицательных знаков и капса.
8. Адаптив делает кит сам: телефон до 760, планшет 761–1000, ноутбук 1001–1439, десктоп от 1440. Медиазапросы пиши только для своей раскладки.

9. Делай Vibe-блок (код с предпросмотром), не блок «HTML-код»: в редакторе HTML-код показывается заглушкой, а Vibe-блок — как на сайте.
10. Заголовок с подзаголовком на всю ширину — компонентом `pims-section-head`. Внутри колонки (рядом с картинкой, формой) `pims-section-head` НЕ используй: он раскладывается в 3 колонки и ломается. В колонке — просто `<h2 class="pims-text-h2">` и `<p class="pims-text-lead">` в своей обёртке `pims-b-ИМЯ__text` с `display:grid; gap: var(--pims-space-md)`. Между заголовком и формой/кнопками — отступ `var(--pims-space-2xl)`.
11. Никаких переменных Тильды (`var(--t-text-font)`, `var(--t-headline-font)`) и классов Тильды для вида (`t-btnflex`, `t-btnflex__text`, `t-input-phonemask`): они перебивают кит. Размеры только токенами кита — не `28rem`, не `3.5rem`, не `16px`.
12. Фото — только фото ПИМС из списка ниже. Никаких стоков (Unsplash, Pexels и т.п.) и людей не из ПИМС.
13. Формы — только по образцу из раздела «Форма» ниже: поля `pims-field`, обычное поле телефона без маски Тильды, обязательная галочка согласия, кнопка `pims-btn pims-btn_color_red t-submit` с текстом прямо в кнопке.

## Токены (переменные кита)

- Цвета: `--pims-color-red-500` #FF0500 (акцент, главная кнопка), `--pims-color-red-600` #E00400, `--pims-color-ink-900` #1C1919 (текст, тёмные кнопки), `--pims-color-ink-600` #5F5959 (вторичный текст), `--pims-color-ink-500` #8E8888 (подписи), `--pims-color-ink-200` #ECE8E8 (линии), `--pims-color-ink-50` #F6F6F6 (фон страницы), `--pims-color-white` #FFFFFF (карточки), `--pims-color-pink-100` #FFEAED и `--pims-color-pink-200` #FFD9E0 (мягкие фоны), `--pims-color-lime-300` #DCFF73 (только метка «Новинка»).
- Отступы: `--pims-space-2xs` 4, `xs` 8, `sm` 12, `md` 16, `lg` 20, `xl` 24, `2xl` 32, `4xl` 40, `5xl` 48, `6xl` 96, `7xl` 112.
- Скругления: `--pims-radius-sm` 12, `md` 16, `lg` 20, `xl` 24 (карточки), `2xl` 32, `full` 999 (кнопки, метки).
- Тени: `--pims-shadow-soft` (карточки), `--pims-shadow-lift` (карточка при наведении), `--pims-shadow-pop`.
- Шрифты: заголовки — Vela Sans 600, текст — Onest 400. Подключать не нужно: задаются классами текста.

## Компоненты

### Контейнер и заголовок секции
```html
<div class="pims-wrap">
  <div class="pims-section-head">
    <h2 class="pims-section-head__title pims-text-h2">Косметологические аппараты <span class="pims-text-accent">в&nbsp;аренду</span></h2>
    <p class="pims-section-head__lead pims-text-lead">Почасово&nbsp;— в&nbsp;пространстве ПИМС. Посуточно&nbsp;— привезём к&nbsp;вам.</p>
  </div>
  <!-- содержимое -->
</div>
```
Акцентом (`pims-text-accent`, красный градиент) — одно-два слова в заголовке, не больше.

### Текст
`pims-text-h1` (обложка), `pims-text-h2` (секция), `pims-text-h3` (карточка), `pims-text-lead`, `pims-text-body`, `pims-text-card`, `pims-text-caption`, `pims-text-eyebrow` (надзаголовок капсом), `pims-text-accent`.

### Кнопки
```html
<a class="pims-btn pims-btn_color_red" href="#">Записаться</a>
<a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#">Подробнее</a>
<a class="pims-btn pims-btn_color_dark" href="#">Запланировать тест-драйв<svg class="pims-icon pims-btn__icon" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a>
```
Цвета: `pims-btn_color_red` (одно главное действие в блоке), `_dark`, `_outline`, `_white` (на тёмном/красном фоне), `_soft`, `_ghost`. Размер: по умолчанию 56, `pims-btn_size_md` — 48. Круглая только с иконкой: `pims-btn_shape_round` + `aria-label`.
Ряд кнопок: `<div class="pims-actions">…</div>`.

### Метка
`<span class="pims-chip pims-chip_color_lime">Новинка</span>` — цвета `lime`, `red`, `dark`, `grey`; размер `pims-chip_size_sm`.

### Ссылка со стрелкой
```html
<a class="pims-link pims-link_strong" href="#">Весь прайс<svg class="pims-chevron pims-chevron_size_sm" aria-hidden="true" viewBox="8.6 5.1 7.8 13.8"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="m9.5 6 6 6-6 6"/></svg></a>
```

### Строка «название — значение» (цены)
```html
<div class="pims-kv"><span class="pims-kv__label">Почасово <small class="pims-kv__note">(за&nbsp;линию)</small></span><b class="pims-kv__value">от&nbsp;18&nbsp;₽</b></div>
```

### Раскладки
- Сетка: `<div class="pims-grid pims-grid_cols_3">…</div>` (`cols_2`, `cols_3`, `cols_4`; на телефоне одна колонка).
- Текст + картинка: `<div class="pims-split"><div class="pims-split__text">…</div><div class="pims-split__media"><img src="…" alt="…"></div></div>`.

### Вкладки-фильтры
```html
<div class="pims-tabs" role="tablist">
  <button class="pims-tabs__tab pims-tabs__tab_selected" type="button">Все</button>
  <button class="pims-tabs__tab" type="button">Январь</button>
</div>
```

### Карточка мастер-класса
```html
<article class="pims-mk-card">
  <div class="pims-mk-card__media"><img class="pims-mk-card__photo" src="…" alt="…"></div>
  <div class="pims-mk-card__body">
    <h3 class="pims-mk-card__title pims-text-h3">Volnewmer: лифтинг без реабилитации</h3>
    <p class="pims-mk-card__text pims-text-card">Теория и&nbsp;практика на&nbsp;моделях, группа до&nbsp;8&nbsp;человек.</p>
    <div class="pims-mk-card__actions">
      <a class="pims-btn pims-btn_size_md pims-btn_color_red" href="#">Записаться</a>
      <a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="https://t.me/marina_pims">Telegram</a>
    </div>
  </div>
</article>
```

### Карточка аппарата
```html
<article class="pims-device-card">
  <div class="pims-device-card__media"><img class="pims-device-card__photo" src="…" alt="Ultraformer III"><span class="pims-device-card__tags"><span class="pims-chip pims-chip_color_lime">Новинка</span></span></div>
  <div class="pims-device-card__body">
    <h3 class="pims-device-card__title pims-text-h3">Ultraformer III</h3>
    <p class="pims-device-card__text pims-text-card">SMAS-лифтинг лица и&nbsp;тела</p>
    <div class="pims-device-card__prices">
      <div class="pims-kv"><span class="pims-kv__label">Почасово</span><b class="pims-kv__value">от&nbsp;18&nbsp;₽</b></div>
    </div>
  </div>
  <div class="pims-device-card__actions">
    <a class="pims-btn pims-btn_size_md pims-btn_color_red" href="#">Арендовать</a>
    <a class="pims-btn pims-btn_size_md pims-btn_color_outline" href="#">Подробнее</a>
  </div>
</article>
```

### Частые вопросы
```html
<div class="pims-faq__list">
  <details class="pims-faq__item">
    <summary class="pims-faq__q">Почасово или&nbsp;посуточно&nbsp;— что выбрать?<span class="pims-faq__icon" aria-hidden="true"></span></summary>
    <div class="pims-faq__a pims-text-body"><p>Почасово&nbsp;— чтобы попробовать аппарат. Посуточно&nbsp;— если за&nbsp;день 5–10 пациентов.</p></div>
  </details>
</div>
```

### Форма (заявка, звонок)
```html
<form class="pims-b-ИМЯ__form t-form js-form-proccess" role="form" action="" method="POST" data-vibeblock-form="true" data-formactiontype="2" data-inputbox=".pims-field" novalidate>
  <label class="pims-field"><span class="pims-field__label">Имя</span><input class="pims-field__input" name="Имя" autocomplete="name" required></label>
  <label class="pims-field"><span class="pims-field__label">Телефон</span><input class="pims-field__input" name="Телефон" type="tel" autocomplete="tel" inputmode="tel" placeholder="+7" required></label>
  <label class="pims-field pims-field_type_check"><input class="pims-field__check" type="checkbox" name="Согласие" required><span class="pims-field__text">Соглашаюсь с&nbsp;политикой конфиденциальности и&nbsp;даю согласие на&nbsp;обработку персональных&nbsp;данных</span></label>
  <button class="pims-btn pims-btn_color_red t-submit" type="submit">Жду звонка</button>
</form>
```
Обёртке формы задай `display:grid; gap: var(--pims-space-md)`. Свои стили полям не пиши: `pims-field` уже оформлен.

## Фото ПИМС (только эти)
- Мастер-классы, процесс: https://static.tildacdn.com/tila3030-3038-4737-b832-323965323839/mkc2-inmode.jpg · https://static.tildacdn.com/tila6662-6462-4135-b034-393034323261/mkc2-vol.jpg · https://static.tildacdn.com/tila3939-3132-4436-b664-636635663263/mkc2-smas.jpg · https://static.tildacdn.com/tila3262-3131-4161-a531-316331633235/mkc2-inj.jpg · https://static.tildacdn.com/tila6438-6531-4130-b539-626439333638/mkc2-thr.jpg · https://static.tildacdn.com/tila3331-3232-4135-b936-373564366433/mkc2-hand.jpg
- Лекция, группа: https://static.tildacdn.com/tila3832-3038-4337-b632-656333356265/way-learn.jpg · https://static.tildacdn.com/tila3635-6262-4537-a565-376535303533/gl-group2.jpg · https://static.tildacdn.com/tila3833-3436-4037-a132-353234336135/bt-theory.jpg · https://static.tildacdn.com/tila3166-6364-4464-a633-353936323366/bt-practice2.jpg
- Процедура: https://static.tildacdn.com/tila3338-6634-4364-b937-613331663437/way-earn.jpg · https://static.tildacdn.com/tila6434-6336-4634-a432-653430336330/mk-model.jpg
- Аппараты (студия, 4:3): InMode https://static.tildacdn.com/tila6539-3731-4539-b030-633934633063/cat-inm2.jpg · Ultraformer III https://static.tildacdn.com/tila3435-6439-4566-b230-656665353532/cat-uf3.jpg · Volnewmer https://static.tildacdn.com/tila6536-3731-4361-b930-393637316631/cat-vol.jpg · BeeLift https://static.tildacdn.com/tila3430-6531-4765-b331-346639313032/cat-bee.jpg · Heleo 4 https://static.tildacdn.com/tila6432-6163-4931-b135-613537306232/cat-heleo.jpg

Фото в блоке: `<img>` с `object-fit: cover` и скруглением `var(--pims-radius-xl)`; высоту задаёт раскладка (`aspect-ratio: 4 / 3` или растяжение на высоту колонки), не фиксированные rem.

## Контакты для кнопок
- Telegram менеджера: https://t.me/marina_pims
- Адрес: пространство ПИМС на Кременчугской, Санкт-Петербург.

## Как выглядят все компоненты
Живая витрина кита: https://resolve-gleaming-mouse.tilda.ws/ui-kit — шапка, меню, подвал, ленты, окна, карточки отзыва и спикера и остальное. Если нужен компонент, которого нет в этом файле, возьми его разметку оттуда, а не придумывай свой.
