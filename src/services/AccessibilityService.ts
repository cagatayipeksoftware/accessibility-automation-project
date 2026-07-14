import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

import {
  buildReport,
  formatPlainTextReport,
  writeReportArtifacts,
  type AccessibilityReport,
} from '../utils/ReportBuilder';

type AttachableWorld = {
  attach: (data: string, mediaType?: string) => Promise<void> | void;
};

export class AccessibilityService {
  async scan(page: Page, scanName: string): Promise<AccessibilityReport> {
    const axeResults = await new AxeBuilder({ page }).analyze();
    const report = buildReport(scanName, axeResults.violations);

    const totalFindings = report.summary.critical + report.summary.serious
      + report.summary.moderate + report.summary.minor;
    const severeCount = report.summary.critical + report.summary.serious;

    expect(totalFindings).toBe(axeResults.violations.length);
    expect(report.recommendations.length).toBeGreaterThanOrEqual(Math.min(3, severeCount));

    return report;
  }

  async scanAndAttach(world: AttachableWorld, page: Page, scanName: string): Promise<AccessibilityReport> {
    const report = await this.scan(page, scanName);
    const plainTextReport = formatPlainTextReport(report);

    await world.attach(plainTextReport, 'text/plain');
    await world.attach(JSON.stringify(report, null, 2), 'application/json');

    if (report.recommendations.length > 0) {
      await world.attach(report.recommendations.join('\n\n'), 'text/plain');
    }

    writeReportArtifacts(report);
    return report;
  }
}
