// scripts/ci-status.js
const fs = require('fs');
const path = require('path');

const junitPath = path.join(__dirname, '..', 'test-results', 'junit-results.xml');

function main() {
  if (!fs.existsSync(junitPath)) {
    console.log('FAILURE');
    return;
  }

  const xml = fs.readFileSync(junitPath, 'utf-8');

  const testsMatch = xml.match(/tests="(\d+)"/);
  const failuresMatch = xml.match(/failures="(\d+)"/);

  if (!testsMatch || !failuresMatch) {
    console.log('FAILURE');
    return;
  }

  const total = parseInt(testsMatch[1], 10);
  const failures = parseInt(failuresMatch[1], 10);

  let status = 'FAILURE';

  if (total > 0 && failures === 0) {
    status = 'SUCCESS';
  } else if (total > 0 && failures > 0 && failures < total) {
    status = 'UNSTABLE';
  } else if (total > 0 && failures === total) {
    status = 'FAILURE';
  }

  console.log(status);
}

main();
