## OT.DO web E2E (Playwright)

Инструкция по установке Playwright и запуску тестов в GitHub Actions.

---

## 1. Установка Playwright (Windows)

1. Установить Node.js 20+ и Git, не забыть подвязать SSH
2. Клонировать репозиторий:

        git clone git@github.com:otdo-project/otdo-web-e2e.git
        cd otdo-web-e2e

3. Установить зависимости:

        npm ci

4. Установить браузеры Playwright:

        npx playwright install

---

## 2. Установка Playwright (Ubuntu / Linux)

1. Обновить пакеты и установить базовые утилиты:

        sudo apt update
        sudo apt install -y git curl build-essential

2. Установить Node.js 20+ (через nvm или репозиторий Node.js) и проверить версии:

        node -v
        npm -v

3. Клонировать репозиторий:

        git clone git@github.com:otdo-project/otdo-web-e2e.git
        cd otdo-web-e2e

4. Установить зависимости:

        npm ci

5. Установить браузеры Playwright с зависимостями:

        npx playwright install --with-deps

---

## 3. Запуск тестов в GitHub Actions

1. Открыть репозиторий на GitHub.
2. Перейти во вкладку **Actions**.
3. В списке слева выбрать нужный workflow  
   (smoke, regression, нужное окружение и т.п.).
4. Нажать кнопку **Run workflow**.
5. Выбрать ветку (обычно `main` или свою feature-ветку).
6. Нажать **Run workflow** ещё раз и дождаться завершения.

---

## 4. Открытие отчёта из artifacts

1. Во вкладке **Actions** открыть нужный запуск workflow.
2. Внизу в блоке **Artifacts** скачать архив с отчётом.
3. Распаковать архив на свою машину.
4. Запустить отчёт:
   - Windows — дважды кликнуть по `.bat` файлу.
   - Ubuntu / Linux:

            chmod +x *.sh
            ./имя_скрипта.sh
