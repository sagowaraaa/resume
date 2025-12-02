/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

// Тот же путь, что и в ci-status.js
const junitPath = path.join(__dirname, '..', 'test-results', 'junit-results.xml');

function main() {
  if (!fs.existsSync(junitPath)) {
    
    return;
  }

  const xml = fs.readFileSync(junitPath, 'utf-8');

  const testsMatch = xml.match(/tests="(\d+)"/);
  const failuresMatch = xml.match(/failures="(\d+)"/);

  if (!testsMatch || !failuresMatch) {
    return;
  }

  const total = parseInt(testsMatch[1], 10);
  const failures = parseInt(failuresMatch[1], 10);

  if (!total) {
    return;
  }

  if (failures === 0) {
    console.log(`Все routes-тесты прошли успешно.\nВсего тестов: ${total}`);
    return;
  }

  // Забираем имена всех testCase, у которых есть <failure>
  const failedNames = [];
  const testcaseRegex = /<testcase([^>]*)>([\s\S]*?<\/testcase>)/g;

  let match;
  while ((match = testcaseRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const body = match[2];

    if (!body.includes('<failure')) continue;

    const nameMatch = attrs.match(/name="([^"]+)"/);
    const classnameMatch = attrs.match(/classname="([^"]+)"/);

    const name = nameMatch ? nameMatch[1] : 'unknown';
    const classname = classnameMatch ? classnameMatch[1] : '';

    failedNames.push(classname ? `${classname} > ${name}` : name);
  }

  const header = `Упавших тестов: ${failures} из ${total}`;

  if (!failedNames.length) {
    console.log(header);
    return;
  }

  const body = failedNames.map((n) => `- ${n}`).join('\n');
  console.log(`${header}\n${body}`);
}

main();
