# Playwright Test Setup

## EN
Requirements: Node.js 18+, npm

Install:
```bash
npm install
npx playwright install
```

Run tests:
```bash
npx playwright test tests/regression/production/routes.regression.spec.ts
npx playwright test tests/regression/production/metrica.regression.spec.ts
npx playwright test tests/loadtime/perf.lighthouse.spec.ts
npx playwright test tests/regression/production/routes.regression.spec.ts --workers=2
npx playwright test tests/regression/production/routes.regression.spec.ts --headed
```

## RU
Требования: Node.js 18+, npm

Установка:
```bash
npm install
npx playwright install
```

Запуск тестов:
```bash
npx playwright test tests/regression/production/routes.regression.spec.ts
npx playwright test tests/regression/production/metrica.regression.spec.ts
npx playwright test tests/loadtime/perf.lighthouse.spec.ts
npx playwright test tests/regression/production/routes.regression.spec.ts --workers=2
npx playwright test tests/regression/production/routes.regression.spec.ts --headed
```
