/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const junitPath = path.join(__dirname, '..', 'test-results', 'junit-results.xml');

// сколько строк ошибки показывать под каждым упавшим тестом
const MAX_FAILURE_LINES = 6;

function decodeXml(str) {
  if (!str) return '';
  return str
    .replace(/&#10;/g, '\n')
    .replace(/&#13;/g, '\r')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function extractFailureText(testcaseBody) {
  const failureMatch = testcaseBody.match(/<failure\b([^>]*)>([\s\S]*?)<\/failure>/);
  if (!failureMatch) return '';

  const attrs = failureMatch[1] || '';
  const inner = failureMatch[2] || '';

  const msgMatch = attrs.match(/message="([^"]*)"/);
  const messageAttr = msgMatch ? decodeXml(msgMatch[1]) : '';
  const innerText = decodeXml(inner);

  const combined = [messageAttr, innerText].filter(Boolean).join('\n').trim();

  return combined
    .split('\n')
    .map((l) => l.trimEnd())
    .join('\n')
    .trim();
}

function main() {
  if (!fs.existsSync(junitPath)) {
    return;
  }

  const xml = fs.readFileSync(junitPath, 'utf-8');

  const testsMatch = xml.match(/tests="(\d+)"/);
  const failuresMatch = xml.match(/failures="(\d+)"/);

  if (!testsMatch || !failuresMatch) return;

  const total = parseInt(testsMatch[1], 10);
  const failures = parseInt(failuresMatch[1], 10);

  if (!total) return;

  if (failures === 0) {
    console.log(`Все routes-тесты прошли успешно.\nВсего тестов: ${total}`);
    return;
  }

  const failedItems = [];
  const testcaseRegex = /<testcase([^>]*)>([\s\S]*?<\/testcase>)/g;

  let match;
  while ((match = testcaseRegex.exec(xml)) !== null) {
    const attrs = match[1];
    const body = match[2];

    if (!body.includes('<failure')) continue;

    const nameMatch = attrs.match(/name="([^"]+)"/);
    const name = nameMatch ? decodeXml(nameMatch[1]) : 'unknown';

    const failureTextFull = extractFailureText(body);
    const failureLines = failureTextFull
      ? failureTextFull
          .split('\n')
          .map((l) => l.trim())
          .filter((l) => l.length > 0)
          .slice(0, MAX_FAILURE_LINES)
      : [];

    failedItems.push({ name, failureLines });
  }

  const header = `Упавших тестов: ${failures} из ${total}`;
  if (!failedItems.length) {
    console.log(header);
    return;
  }

  const out = [];
  out.push(header);

  for (const item of failedItems) {
    out.push(`- ${item.name}`);
    for (const line of item.failureLines) {
      out.push(`  ${line}`);
    }
  }

  console.log(out.join('\n'));
}

main();