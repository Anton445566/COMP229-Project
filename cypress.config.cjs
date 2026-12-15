const { defineConfig } = require('cypress');

module.exports = defineConfig({
  video: true,
  trashAssetsBeforeRuns: false,
  screenshotsFolder: 'submission/Part 2 Evidence/cypress/screenshots',
  videosFolder: 'submission/Part 2 Evidence/cypress/videos',
  viewportWidth: 1100,
  viewportHeight: 780,
  e2e: {
    baseUrl: 'http://127.0.0.1:5173',
    supportFile: false
  }
});
