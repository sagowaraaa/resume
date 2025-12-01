/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const REPORT_PATH = path.join(process.cwd(), 'ltl-report.json');

function collectFailedTests(resultJson) {
  const failed = [];
  let total = 0;

  function walkSuite(suite, parents) {
    const pathTitles = suite.title ? [...parents, suite.title] : parents;

    if (suite.specs) {
      for (const spec of suite.specs) {
        const fullTitle = [...pathTitles, spec.title]
          .filter(Boolean)
          .join(' > ');

        if (spec.tests) {
          for (const t of spec.tests) {
            total += 1;
            if (t.status === 'failed') {
              failed.push({
                title: spec.title,
                fullTitle,
                file: suite.file,
              });
            }
          }
        }
      }
    }

    if (suite.suites) {
      for (const child of suite.suites) {
        walkSuite(child, pathTitles);
      }
    }
  }

  if (resultJson && Array.isArray(resultJson.suites)) {
    resultJson.suites.forEach((s) => walkSuite(s, []));
  }

  return { failed, total };
}

function main() {
  if (!fs.existsSync(REPORT_PATH)) {
    console.log('JSON-репорт ltl-report.json не найден.');
    return;
  }

  let raw;
  try {
    raw = fs.readFileSync(REPORT_PATH, 'utf-8');
  } catch (e) {
    console.log('Не удалось прочитать ltl-report.json.');
    return;
  }

  let report;
  try {
    report = JSON.parse(raw);
  } catch (e) {
    console.log('Не удалось распарсить ltl-report.json как JSON.');
    return;
  }

  const { failed, total } = collectFailedTests(report);

  if (!total) {
    console.log('JSON-репорт не содержит тестов.');
    return;
  }

  if (failed.length === 0) {
    console.log(`Все LTL-тесты прошли успешно.\nВсего тестов: ${total}`);
    return;
  }

  const lines = failed.map((t) => `- ${t.fullTitle}`);
  const header = `Упавших тестов: ${failed.length} из ${total}`;
  const body = lines.join('\n');

  console.log(`${header}\n${body}`);
}

main();
