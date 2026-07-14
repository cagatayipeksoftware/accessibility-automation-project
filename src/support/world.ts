import { World, setWorldConstructor } from '@cucumber/cucumber';
import type { Browser, BrowserContext, Page } from 'playwright';

import type { AccessibilityReport } from '../utils/ReportBuilder';

export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  currentScanName = '';
  scanResult?: AccessibilityReport;
  testUsername = '';
  testPassword = 'Password123!';
  dialogPromise?: Promise<any>;
  lastDialogMessage = '';
}

setWorldConstructor(CustomWorld);
