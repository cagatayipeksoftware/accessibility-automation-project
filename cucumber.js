module.exports = {
  default: {
    requireModule: ['tsx/cjs'],
    require: [
      'src/support/world.ts',
      'src/hooks/hooks.ts',
      'src/steps/**/*.ts',
    ],
    paths: ['features/**/*.feature'],
    format: [
      'progress',
      'json:test-results/cucumber-report.json',
      'html:test-results/cucumber-report.html',
    ],
    publishQuiet: true,
  },
};
