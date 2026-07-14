import { After, AfterAll, Before, BeforeAll, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, type Browser } from 'playwright';
import { generateCombinedDashboard } from '../utils/ReportBuilder';

setDefaultTimeout(30000);

export interface CucumberScenarioResult {
  name: string;
  type: 'UI' | 'Accessibility' | 'Other';
  status: any;
  error?: string;
}

export const scenarioResults: CucumberScenarioResult[] = [];

let browser: Browser | null = null;

BeforeAll(async () => {
  const headlessMode = process.env.HEADED !== 'true';
  browser = await chromium.launch({ headless: headlessMode });
});

Before(async function () {
  if (!browser) {
    throw new Error('Browser is not initialized');
  }

  this.browser = browser;
  this.context = await browser.newContext();
  this.page = await this.context.newPage();
  this.currentScanName = '';
  this.scanResult = undefined;
  this.testUsername = '';
  this.testPassword = 'Password123!';
});

After(async function (scenario) {
  const tags = scenario.pickle.tags.map((t) => t.name);
  const type = tags.includes('@ui') ? 'UI' : tags.includes('@accessibility') ? 'Accessibility' : 'Other';

  scenarioResults.push({
    name: scenario.pickle.name,
    type,
    status: scenario.result?.status ?? Status.UNKNOWN,
    error: scenario.result?.message,
  });

  if (scenario.result?.status === Status.FAILED && this.page) {
    const screenshot = await this.page.screenshot({ fullPage: true });
    await this.attach(screenshot, 'image/png');
  }

  if (this.context) {
    await this.context.close();
  }
});

AfterAll(async () => {
  if (browser) {
    await browser.close();
    browser = null;
  }

  generateCombinedDashboard(scenarioResults);
});
