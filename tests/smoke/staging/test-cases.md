# Smoke Test Cases — Staging Environments

> Цель: убедиться, что все три staging-сервиса живы, авторизация работает
> и ключевые UI-элементы доступны. Тесты запускаются первыми перед регрессией.

---

## Окружения

| Сервис | URL |
|--------|-----|
| Основное приложение | https://staging.otdo.net/ |
| Портал перевозчика | https://staging.operations.otdo.net |
| Административная панель | https://staging.admin.otdo.net |

### Авторизационные данные (Operations + Admin)

| Поле | Значение |
|------|----------|
| Email | admin@carrier.com |
| Пароль | v4N8yeW4Ky4SAtg |

---

## staging.otdo.net

### SM-01 — Страница отвечает 2xx

**Шаги:**
1. Открыть `https://staging.otdo.net/`

**Ожидаемый результат:**
- HTTP-статус ответа 200 (2xx)

---

### SM-02 — Title и заголовок страницы корректны

**Шаги:**
1. Открыть `https://staging.otdo.net/`
2. Прочитать `document.title`

**Ожидаемый результат:**
- Title содержит «ot.do», «ОТ.ДО» или «отидо» (регистронезависимо)

---

### SM-03 — Блок вкладок сервисов виден

**Шаги:**
1. Открыть `https://staging.otdo.net/`

**Ожидаемый результат:**
- Элемент `[data-test-id="primary-service-tabs"]` виден на странице

---

### SM-04 — Вкладки LTL / FTL / AIR и кнопка «Найти» видны

**Шаги:**
1. Открыть `https://staging.otdo.net/`

**Ожидаемый результат:**
- `[data-test-id="load-tab-ltl"]` виден
- `[data-test-id="load-tab-ftl"]` виден
- `[data-test-id="load-tab-air"]` виден
- `[data-test-id="search-submit-button"]` виден

---

### SM-05 — Поля «Откуда» / «Куда» и «Параметры» видны

**Шаги:**
1. Открыть `https://staging.otdo.net/`

**Ожидаемый результат:**
- `[data-test-id="destination-input-from"]` виден
- `[data-test-id="destination-input-to"]` виден
- `[data-test-id="parameters-input-trigger"]` виден

---

### SM-06 — Кнопка авторизации в шапке видна

**Шаги:**
1. Открыть `https://staging.otdo.net/`

**Ожидаемый результат:**
- `[data-test-id="header-auth-button"]` виден

---

### SM-07 — Страница /cep отвечает 2xx и содержит форму поиска

**Шаги:**
1. Открыть `https://staging.otdo.net/cep`

**Ожидаемый результат:**
- HTTP-статус 200 (2xx)
- `[data-test-id="search-submit-button"]` виден

---

## staging.operations.otdo.net

### SM-08 — Страница логина отвечает 2xx

**Шаги:**
1. Открыть `https://staging.operations.otdo.net/login`

**Ожидаемый результат:**
- HTTP-статус 200 (2xx)

---

### SM-09 — Форма логина содержит поля Email и Пароль

**Шаги:**
1. Открыть `https://staging.operations.otdo.net/login`

**Ожидаемый результат:**
- Виден `<input type="text">` с лейблом «Email»
- Виден `<input type="password">`
- Виден `<button>Войти</button>`

---

### SM-10 — Авторизация выполняется успешно

**Шаги:**
1. Открыть `https://staging.operations.otdo.net/login`
2. Ввести Email: `admin@carrier.com`
3. Ввести Пароль: `v4N8yeW4Ky4SAtg`
4. Нажать «Войти»

**Ожидаемый результат:**
- URL изменился на `staging.operations.otdo.net/order...`
- Нет сообщения об ошибке

---

### SM-11 — Таблица заказов отображается после логина

**Шаги:**
1. Авторизоваться (SM-10)

**Ожидаемый результат:**
- На странице виден элемент `<table>` с заказами

---

### SM-12 — Таблица содержит колонки «Статус» и «Тип загрузки»

**Шаги:**
1. Авторизоваться (SM-10)

**Ожидаемый результат:**
- Первая строка таблицы содержит текст «Статус»
- Первая строка таблицы содержит текст «Тип загрузки»

---

### SM-13 — Навигация «Транзакции» и «Клиенты» присутствует

**Шаги:**
1. Авторизоваться (SM-10)

**Ожидаемый результат:**
- Виден link «Транзакции»
- Виден link «Клиенты»

---

## staging.admin.otdo.net

### SM-14 — Страница логина отвечает 2xx

**Шаги:**
1. Открыть `https://staging.admin.otdo.net/login`

**Ожидаемый результат:**
- HTTP-статус 200 (2xx)

---

### SM-15 — Форма логина содержит поля почты и пароля

**Шаги:**
1. Открыть `https://staging.admin.otdo.net/login`

**Ожидаемый результат:**
- Виден `<input>` с placeholder «Введите почту»
- Виден `<input>` с placeholder «Введите пароль»
- Виден `<button>Войти в систему</button>`

---

### SM-16 — Авторизация выполняется успешно

**Шаги:**
1. Открыть `https://staging.admin.otdo.net/login`
2. Ввести почту: `admin@carrier.com`
3. Ввести пароль: `v4N8yeW4Ky4SAtg`
4. Нажать «Войти в систему»

**Ожидаемый результат:**
- URL изменился на `staging.admin.otdo.net/dashboard`

---

### SM-17 — Дашборд содержит навигацию по разделам

**Шаги:**
1. Авторизоваться (SM-16)

**Ожидаемый результат:**
- Виден link «Главная»
- Виден link «Заказы»

---

### SM-18 — Страница /order доступна и содержит таблицу заказов

**Шаги:**
1. Авторизоваться (SM-16)
2. Перейти на `https://staging.admin.otdo.net/order`

**Ожидаемый результат:**
- На странице виден элемент `<table>`

---

### SM-19 — Таблица заказов содержит колонки «Статус» и «Тип заказа»

**Шаги:**
1. Авторизоваться (SM-16)
2. Перейти на `https://staging.admin.otdo.net/order`

**Ожидаемый результат:**
- Заголовок таблицы содержит «Статус»
- Заголовок таблицы содержит «Тип заказа»

---

### SM-20 — В таблице есть хотя бы одна строка со статусом «Ожидает»

**Шаги:**
1. Авторизоваться (SM-16)
2. Перейти на `https://staging.admin.otdo.net/order`

**Ожидаемый результат:**
- Хотя бы одна строка таблицы содержит текст «Ожидает»

---

## Матрица покрытия

| ID | Окружение | Категория |
|----|-----------|-----------|
| SM-01 | staging.otdo.net | Доступность |
| SM-02 | staging.otdo.net | Контент |
| SM-03 | staging.otdo.net | UI |
| SM-04 | staging.otdo.net | UI |
| SM-05 | staging.otdo.net | UI |
| SM-06 | staging.otdo.net | UI |
| SM-07 | staging.otdo.net | Доступность + UI |
| SM-08 | staging.operations.otdo.net | Доступность |
| SM-09 | staging.operations.otdo.net | Авторизация |
| SM-10 | staging.operations.otdo.net | Авторизация |
| SM-11 | staging.operations.otdo.net | UI |
| SM-12 | staging.operations.otdo.net | UI |
| SM-13 | staging.operations.otdo.net | UI |
| SM-14 | staging.admin.otdo.net | Доступность |
| SM-15 | staging.admin.otdo.net | Авторизация |
| SM-16 | staging.admin.otdo.net | Авторизация |
| SM-17 | staging.admin.otdo.net | UI |
| SM-18 | staging.admin.otdo.net | UI |
| SM-19 | staging.admin.otdo.net | UI |
| SM-20 | staging.admin.otdo.net | UI + Данные |
