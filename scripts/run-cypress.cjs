// VS Code terminals can inherit this flag, which would start Cypress's Electron binary as Node.
delete process.env.ELECTRON_RUN_AS_NODE;

const cypress = require('cypress');

cypress.run({ browser: 'chrome', runnerUi: true }).then(result => {
  if (result.failures) console.error(result.message);
  if (result.totalFailed !== 0) process.exitCode = 1;
}).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
