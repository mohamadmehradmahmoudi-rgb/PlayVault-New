module.exports = {
  testDir: '.',
  testMatch: ['playvault-public-smoke.spec.cjs'],
  fullyParallel: false,
  reporter: 'line',
  use: {
    browserName: 'chromium',
    headless: true
  }
};
