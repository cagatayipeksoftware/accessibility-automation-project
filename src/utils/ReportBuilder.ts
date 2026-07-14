import fs from 'node:fs';
import path from 'node:path';

export type Severity = 'critical' | 'serious' | 'moderate' | 'minor';

export type AffectedElement = {
  cssSelector: string;
  htmlSnippet: string;
};

export type AccessibilityFinding = {
  ruleId: string;
  impact: Severity;
  description: string;
  help: string;
  helpUrl: string;
  affectedElements: AffectedElement[];
};

export type GroupedFindings = Record<Severity, AccessibilityFinding[]>;

export type AccessibilityReport = {
  page: string;
  summary: Record<Severity, number>;
  findings: GroupedFindings;
  recommendations: string[];
};

const severityOrder: Severity[] = ['critical', 'serious', 'moderate', 'minor'];
const reportDir = path.join(process.cwd(), 'test-results', 'accessibility-reports');

type AxeNode = {
  target?: any;
  html?: string;
};

type AxeViolation = {
  id: string;
  impact?: string | null;
  description?: string;
  help: string;
  helpUrl?: string;
  nodes: AxeNode[];
};

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getReportPaths(page: string) {
  const safePage = page.replace(/[^a-zA-Z0-9._-]+/g, '-');
  return {
    jsonPath: path.join(reportDir, `${safePage}.json`),
    markdownPath: path.join(reportDir, `${safePage}.md`),
    htmlPath: path.join(reportDir, `${safePage}.html`),
  };
}

export function groupViolations(violations: AxeViolation[]): GroupedFindings {
  const grouped: GroupedFindings = { critical: [], serious: [], moderate: [], minor: [] };

  for (const violation of violations) {
    const impact = severityOrder.includes((violation.impact ?? 'minor') as Severity)
      ? (violation.impact as Severity)
      : 'minor';

    const affectedElements: AffectedElement[] = violation.nodes.map((node) => ({
      cssSelector: node.target?.join(' > ') ?? 'unknown selector',
      htmlSnippet: node.html ?? 'n/a',
    }));

    grouped[impact].push({
      ruleId: violation.id,
      impact,
      description: violation.description ?? violation.help,
      help: violation.help,
      helpUrl: violation.helpUrl ?? 'n/a',
      affectedElements,
    });
  }

  return grouped;
}

export function buildRecommendations(grouped: GroupedFindings): string[] {
  const severe = [...grouped.critical, ...grouped.serious];
  return severe.slice(0, 3).map((finding, index) => {
    const selector = finding.affectedElements[0]?.cssSelector ?? 'unknown element';
    return [
      `${index + 1}. [${finding.impact.toUpperCase()}] ${finding.help}`,
      `   Rule ID: ${finding.ruleId}`,
      `   Description: ${finding.description}`,
      `   Element: ${selector}`,
      `   Fix: ${getRemediationGuidance(finding.ruleId)}`,
      `   Reference: ${finding.helpUrl}`,
    ].join('\n');
  });
}

function getRemediationGuidance(ruleId: string): string {
  const guidance: Record<string, string> = {
    'image-alt': 'Provide descriptive alternative text for informative images, e.g. <img src="phone.png" alt="Samsung Galaxy smartphone">',
    'link-name': 'Ensure every link has visible text or an accessible label, e.g. <a href="/cart">Shopping Cart</a> or aria-label="Shopping Cart"',
    'label': 'Associate every input with a <label> element, e.g. <label for="username">Username</label><input id="username">',
    'color-contrast': 'Increase foreground/background contrast to meet WCAG minimum ratio thresholds.',
    'button-name': 'Provide an accessible name for buttons using visible text or aria-label.',
  };
  return guidance[ruleId] ?? 'Review the axe rule documentation and apply the recommended WCAG fix.';
}

export function formatPlainTextReport(report: AccessibilityReport): string {
  const lines: string[] = [
    `Accessibility Report: ${report.page}`,
    `Critical: ${report.summary.critical} | Serious: ${report.summary.serious} | Moderate: ${report.summary.moderate} | Minor: ${report.summary.minor}`,
    '',
  ];

  for (const severity of severityOrder) {
    const findings = report.findings[severity];
    if (findings.length === 0) {
      continue;
    }

    lines.push(`--- ${severity.toUpperCase()} (${findings.length}) ---`);
    for (const finding of findings) {
      lines.push(`Rule ID: ${finding.ruleId}`);
      lines.push(`Impact: ${finding.impact}`);
      lines.push(`Description: ${finding.description}`);
      lines.push(`Help: ${finding.help}`);
      lines.push(`Help URL: ${finding.helpUrl}`);
      for (const [index, element] of finding.affectedElements.entries()) {
        lines.push(`Element ${index + 1} CSS Selector: ${element.cssSelector}`);
        lines.push(`Element ${index + 1} HTML: ${element.htmlSnippet}`);
      }
      lines.push('');
    }
  }

  if (report.recommendations.length > 0) {
    lines.push('--- PRIORITY REMEDIATION ---');
    lines.push(...report.recommendations);
  }

  return lines.join('\n');
}

function renderFinding(finding: AccessibilityFinding): string {
  const elements = finding.affectedElements.map((element, index) => `
    <div class="element">
      <h4>Element ${index + 1}</h4>
      <dl>
        <div><dt>CSS Selector</dt><dd><code>${escapeHtml(element.cssSelector)}</code></dd></div>
        <div><dt>HTML Snippet</dt><dd><pre>${escapeHtml(element.htmlSnippet)}</pre></dd></div>
      </dl>
    </div>`).join('');

  return `
    <article class="finding ${finding.impact}">
      <div class="finding-head">
        <span class="badge">${escapeHtml(finding.impact)}</span>
        <h3>${escapeHtml(finding.help)}</h3>
      </div>
      <dl>
        <div><dt>Rule ID</dt><dd>${escapeHtml(finding.ruleId)}</dd></div>
        <div><dt>Description</dt><dd>${escapeHtml(finding.description)}</dd></div>
        <div><dt>Help URL</dt><dd><a href="${escapeHtml(finding.helpUrl)}" target="_blank" rel="noreferrer">${escapeHtml(finding.helpUrl)}</a></dd></div>
      </dl>
      ${elements}
    </article>`;
}

function renderPageHtml(report: AccessibilityReport): string {
  const summary = report.summary;
  const sections = severityOrder.map((severity) => `
    <section class="section">
      <h2>${severity.charAt(0).toUpperCase()}${severity.slice(1)} (${summary[severity]})</h2>
      <div class="grid">
        ${report.findings[severity].length > 0
          ? report.findings[severity].map(renderFinding).join('')
          : '<p class="empty">No findings in this category.</p>'}
      </div>
    </section>`).join('');

  const recommendations = report.recommendations.length > 0
    ? `<ol class="recommendations">${report.recommendations.map((item) => `<li><pre>${escapeHtml(item)}</pre></li>`).join('')}</ol>`
    : '<p class="empty">No critical or serious findings require prioritized remediation.</p>';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(report.page)} - Accessibility Report</title>
  <style>
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; background: #f6f7fb; color: #15202b; }
    .wrap { max-width: 1200px; margin: 0 auto; padding: 32px 20px 56px; }
    .hero { background: #fff; border: 1px solid #d7dde7; border-radius: 16px; padding: 24px; }
    h1 { margin: 0 0 8px; }
    .summary { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-top: 20px; }
    .stat { background: #f8fafc; border: 1px solid #d7dde7; border-radius: 12px; padding: 16px; }
    .stat strong { display: block; font-size: 28px; margin-top: 6px; }
    .section { margin-top: 24px; }
    .grid { display: grid; gap: 14px; }
    .finding { background: #fff; border: 1px solid #d7dde7; border-left: 6px solid #536576; border-radius: 12px; padding: 16px; }
    .finding.critical { border-left-color: #c71f37; }
    .finding.serious { border-left-color: #c45b00; }
    .finding.moderate { border-left-color: #9c6a00; }
    .finding.minor { border-left-color: #536576; }
    .badge { display: inline-block; padding: 4px 8px; border-radius: 999px; background: #edf2f7; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .finding-head { display: flex; gap: 10px; align-items: start; }
    .finding-head h3 { margin: 0; font-size: 18px; }
    dl { display: grid; gap: 8px; margin: 12px 0 0; }
    dl > div { display: grid; grid-template-columns: 120px 1fr; gap: 8px; }
    dt { font-weight: 700; color: #5a6572; }
    dd { margin: 0; word-break: break-word; }
    .element { margin-top: 12px; padding-top: 12px; border-top: 1px solid #e5e7eb; }
    pre, code { background: #f1f5f9; border-radius: 6px; padding: 4px 6px; white-space: pre-wrap; word-break: break-word; }
    .recommendations pre { margin: 0; background: transparent; padding: 0; }
    .empty { color: #5a6572; }
    a { color: #1d4ed8; }
  </style>
</head>
<body>
  <main class="wrap">
    <header class="hero">
      <h1>${escapeHtml(report.page)}</h1>
      <p>WCAG accessibility scan powered by axe-core</p>
      <div class="summary">
        <div class="stat"><span>Critical</span><strong>${summary.critical}</strong></div>
        <div class="stat"><span>Serious</span><strong>${summary.serious}</strong></div>
        <div class="stat"><span>Moderate</span><strong>${summary.moderate}</strong></div>
        <div class="stat"><span>Minor</span><strong>${summary.minor}</strong></div>
      </div>
    </header>
    <section class="section"><h2>Priority Remediation</h2>${recommendations}</section>
    ${sections}
  </main>
</body>
</html>`;
}

interface ReportIndexEntry {
  page: string;
  summary: Record<Severity, number>;
  jsonPath: string;
  markdownPath: string;
  htmlPath: string;
}

export function writeReportArtifacts(report: AccessibilityReport): void {
  fs.mkdirSync(reportDir, { recursive: true });
  const paths = getReportPaths(report.page);

  fs.writeFileSync(paths.jsonPath, JSON.stringify(report, null, 2));
  fs.writeFileSync(paths.markdownPath, formatPlainTextReport(report));
  fs.writeFileSync(paths.htmlPath, renderPageHtml(report));

  const indexPath = path.join(reportDir, 'index.json');
  const existing = fs.existsSync(indexPath)
    ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) as ReportIndexEntry[]
    : [];
  const updated = existing.filter((entry) => entry.page !== report.page);
  updated.push({
    page: report.page,
    summary: report.summary,
    jsonPath: path.relative(process.cwd(), paths.jsonPath),
    markdownPath: path.relative(process.cwd(), paths.markdownPath),
    htmlPath: path.relative(process.cwd(), paths.htmlPath),
  });
  updated.sort((a, b) => a.page.localeCompare(b.page));
  fs.writeFileSync(indexPath, JSON.stringify(updated, null, 2));

  const indexHtmlPath = path.join(reportDir, 'index.html');
  fs.writeFileSync(indexHtmlPath, renderIndexHtml(updated));
}

export function buildReport(page: string, violations: AxeViolation[]): AccessibilityReport {
  const findings = groupViolations(violations);
  const recommendations = buildRecommendations(findings);

  return {
    page,
    summary: {
      critical: findings.critical.length,
      serious: findings.serious.length,
      moderate: findings.moderate.length,
      minor: findings.minor.length,
    },
    findings,
    recommendations,
  };
}

function renderIndexHtml(entries: ReportIndexEntry[]): string {
  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;

  for (const entry of entries) {
    totalCritical += entry.summary.critical || 0;
    totalSerious += entry.summary.serious || 0;
    totalModerate += entry.summary.moderate || 0;
    totalMinor += entry.summary.minor || 0;
  }

  const rows = entries.map((entry) => {
    const htmlFilename = path.basename(entry.htmlPath);
    const jsonFilename = path.basename(entry.jsonPath);
    const mdFilename = path.basename(entry.markdownPath);

    const sum = entry.summary;
    const totalViolations = sum.critical + sum.serious + sum.moderate + sum.minor;

    return `
      <tr class="page-row">
        <td>
          <div class="page-info">
            <span class="page-title">${escapeHtml(entry.page)}</span>
            <span class="total-badge ${totalViolations > 0 ? 'has-violations' : 'clean'}">
              ${totalViolations} violations
            </span>
          </div>
        </td>
        <td><span class="count-badge critical ${sum.critical > 0 ? 'active' : ''}">${sum.critical}</span></td>
        <td><span class="count-badge serious ${sum.serious > 0 ? 'active' : ''}">${sum.serious}</span></td>
        <td><span class="count-badge moderate ${sum.moderate > 0 ? 'active' : ''}">${sum.moderate}</span></td>
        <td><span class="count-badge minor ${sum.minor > 0 ? 'active' : ''}">${sum.minor}</span></td>
        <td>
          <div class="action-buttons">
            <a href="${htmlFilename}" class="btn btn-primary">View Report</a>
            <a href="${jsonFilename}" target="_blank" class="btn btn-secondary">JSON</a>
            <a href="${mdFilename}" target="_blank" class="btn btn-secondary">MD</a>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Accessibility Test Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-main: #f8fafc;
      --bg-card: #ffffff;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --border-color: #e2e8f0;
      
      --critical-color: #ef4444;
      --serious-color: #f97316;
      --moderate-color: #eab308;
      --minor-color: #64748b;
      
      --critical-bg: #fee2e2;
      --serious-bg: #ffedd5;
      --moderate-bg: #fef9c3;
      --minor-bg: #f1f5f9;
      
      --primary: #4f46e5;
      --primary-hover: #4338ca;
    }

    body {
      margin: 0;
      font-family: 'Inter', sans-serif;
      background-color: var(--bg-main);
      color: var(--text-main);
      -webkit-font-smoothing: antialiased;
    }

    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 24px;
    }

    header {
      margin-bottom: 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .title-area h1 {
      margin: 0 0 6px 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .title-area p {
      margin: 0;
      color: var(--text-muted);
      font-size: 14px;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
    }

    .stat-card .label {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      margin-bottom: 8px;
      display: block;
    }

    .stat-card .value {
      font-size: 36px;
      font-weight: 700;
      line-height: 1;
      display: flex;
      align-items: baseline;
      gap: 8px;
    }

    .stat-card.critical .value { color: var(--critical-color); }
    .stat-card.serious .value { color: var(--serious-color); }
    .stat-card.moderate .value { color: var(--moderate-color); }
    .stat-card.minor .value { color: var(--minor-color); }

    .card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      background: var(--bg-main);
      padding: 16px 24px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-color);
    }

    td {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border-color);
      vertical-align: middle;
    }

    .page-row {
      transition: background-color 0.15s ease;
    }

    .page-row:hover {
      background-color: #f8fafc;
    }

    .page-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .page-title {
      font-weight: 600;
      font-size: 16px;
      color: var(--text-main);
    }

    .total-badge {
      font-size: 11px;
      font-weight: 500;
      padding: 2px 6px;
      border-radius: 4px;
      width: fit-content;
    }

    .total-badge.clean {
      background-color: #d1fae5;
      color: #065f46;
    }

    .total-badge.has-violations {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .count-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--minor-bg);
    }

    .count-badge.active.critical { background: var(--critical-bg); color: var(--critical-color); }
    .count-badge.active.serious { background: var(--serious-bg); color: var(--serious-color); }
    .count-badge.active.moderate { background: var(--moderate-bg); color: var(--moderate-color); }
    .count-badge.active.minor { background: var(--minor-bg); color: var(--minor-color); }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      text-decoration: none;
      transition: all 0.15s ease;
      cursor: pointer;
    }

    .btn-primary {
      background-color: var(--primary);
      color: white;
    }

    .btn-primary:hover {
      background-color: var(--primary-hover);
    }

    .btn-secondary {
      background-color: #ffffff;
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #f1f5f9;
      border-color: #cbd5e1;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr 1fr;
      }
      .action-buttons {
        flex-direction: column;
      }
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <header>
      <div class="title-area">
        <h1>Accessibility Test Dashboard</h1>
        <p>Aggregate automated accessibility scans from Playwright & Axe-core</p>
      </div>
    </header>

    <div class="stats-grid">
      <div class="stat-card critical">
        <span class="label">Critical</span>
        <div class="value">${totalCritical}</div>
      </div>
      <div class="stat-card serious">
        <span class="label">Serious</span>
        <div class="value">${totalSerious}</div>
      </div>
      <div class="stat-card moderate">
        <span class="label">Moderate</span>
        <div class="value">${totalModerate}</div>
      </div>
      <div class="stat-card minor">
        <span class="label">Minor</span>
        <div class="value">${totalMinor}</div>
      </div>
    </div>

    <div class="card">
      <div class="table-container">
        <table>
          <thead>
            <tr>
              <th>Scanned Page / Context</th>
              <th>Critical</th>
              <th>Serious</th>
              <th>Moderate</th>
              <th>Minor</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export function generateCombinedDashboard(scenarioResults: Array<{
  name: string;
  type: 'UI' | 'Accessibility' | 'Other';
  status: any;
  error?: string;
}>): void {
  fs.mkdirSync(reportDir, { recursive: true });
  
  const indexPath = path.join(reportDir, 'index.json');
  const a11yEntries = fs.existsSync(indexPath)
    ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) as ReportIndexEntry[]
    : [];

  const indexHtmlPath = path.join(reportDir, 'index.html');
  fs.writeFileSync(indexHtmlPath, renderCombinedDashboardHtml(scenarioResults, a11yEntries));
}

function renderCombinedDashboardHtml(
  scenarioResults: Array<{ name: string; type: 'UI' | 'Accessibility' | 'Other'; status: any; error?: string }>,
  a11yEntries: ReportIndexEntry[]
): string {
  const uiScenarios = scenarioResults.filter((s) => s.type === 'UI');

  // Collect top 3 distinct critical/serious recommendations
  const globalRecommendations: string[] = [];
  const seenRules = new Set<string>();
  
  for (const entry of a11yEntries) {
    const jsonPath = path.join(reportDir, path.basename(entry.jsonPath));
    if (fs.existsSync(jsonPath)) {
      try {
        const report = JSON.parse(fs.readFileSync(jsonPath, 'utf8')) as AccessibilityReport;
        if (report.recommendations) {
          for (const rec of report.recommendations) {
            const ruleMatch = rec.match(/Rule ID:\s*([^\n]+)/);
            const ruleId = ruleMatch ? ruleMatch[1].trim() : rec;
            if (!seenRules.has(ruleId) && globalRecommendations.length < 3) {
              seenRules.add(ruleId);
              globalRecommendations.push(rec);
            }
          }
        }
      } catch (err) {
        // ignore errors
      }
    }
  }

  const globalRecommendationsHtml = globalRecommendations.length > 0
    ? `
      <div class="stats-block" style="margin-top: 24px;">
        <h3 style="color: var(--critical-color); margin: 0 0 16px 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">
          Priority Remediation Recommendations (Top 3 Severe Issues)
        </h3>
        <div style="display: flex; flex-direction: column; gap: 16px;">
          ${globalRecommendations.map((rec) => `
            <div style="background: var(--bg-main); border-left: 4px solid var(--critical-color); padding: 16px; border-radius: 8px; border: 1px solid var(--border-color); border-left-width: 4px;">
              <pre style="margin: 0; white-space: pre-wrap; font-family: inherit; font-size: 13px; color: var(--text-main); line-height: 1.5;">${escapeHtml(rec)}</pre>
            </div>
          `).join('')}
        </div>
      </div>
    `
    : '';

  const uiTotal = uiScenarios.length;
  const uiPassed = uiScenarios.filter((s) => s.status === 'PASSED').length;
  const uiFailed = uiScenarios.filter((s) => s.status === 'FAILED').length;

  let totalCritical = 0;
  let totalSerious = 0;
  let totalModerate = 0;
  let totalMinor = 0;
  for (const entry of a11yEntries) {
    totalCritical += entry.summary.critical || 0;
    totalSerious += entry.summary.serious || 0;
    totalModerate += entry.summary.moderate || 0;
    totalMinor += entry.summary.minor || 0;
  }

  const uiRows = uiScenarios.map((s) => {
    const isSuccess = s.status === 'PASSED';
    const statusClass = isSuccess ? 'status-passed' : 'status-failed';
    const errorBlock = s.error ? `<div class="error-log"><pre><code>${escapeHtml(s.error)}</code></pre></div>` : '';
    
    return `
      <tr class="page-row">
        <td>
          <div class="scenario-info">
            <span class="scenario-title">${escapeHtml(s.name)}</span>
            ${errorBlock}
          </div>
        </td>
        <td>
          <span class="status-badge ${statusClass}">${s.status}</span>
        </td>
      </tr>
    `;
  }).join('');

  const a11yRows = a11yEntries.map((entry) => {
    const htmlFilename = path.basename(entry.htmlPath);
    const jsonFilename = path.basename(entry.jsonPath);
    const mdFilename = path.basename(entry.markdownPath);

    const sum = entry.summary;
    const totalViolations = sum.critical + sum.serious + sum.moderate + sum.minor;

    return `
      <tr class="page-row">
        <td>
          <div class="page-info">
            <span class="page-title">${escapeHtml(entry.page)}</span>
            <span class="total-badge ${totalViolations > 0 ? 'has-violations' : 'clean'}">
              ${totalViolations} violations
            </span>
          </div>
        </td>
        <td><span class="count-badge critical ${sum.critical > 0 ? 'active' : ''}">${sum.critical}</span></td>
        <td><span class="count-badge serious ${sum.serious > 0 ? 'active' : ''}">${sum.serious}</span></td>
        <td><span class="count-badge moderate ${sum.moderate > 0 ? 'active' : ''}">${sum.moderate}</span></td>
        <td><span class="count-badge minor ${sum.minor > 0 ? 'active' : ''}">${sum.minor}</span></td>
        <td>
          <div class="action-buttons">
            <a href="${htmlFilename}" class="btn btn-primary">View Report</a>
            <a href="${jsonFilename}" target="_blank" class="btn btn-secondary">JSON</a>
            <a href="${mdFilename}" target="_blank" class="btn btn-secondary">MD</a>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Demoblaze Test Automation Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-main: #f8fafc;
      --bg-card: #ffffff;
      --text-main: #0f172a;
      --text-muted: #64748b;
      --border-color: #e2e8f0;
      
      --critical-color: #ef4444;
      --serious-color: #f97316;
      --moderate-color: #eab308;
      --minor-color: #64748b;
      
      --critical-bg: #fee2e2;
      --serious-bg: #ffedd5;
      --moderate-bg: #fef9c3;
      --minor-bg: #f1f5f9;
      
      --primary: #4f46e5;
      --primary-hover: #4338ca;
      
      --passed-color: #10b981;
      --passed-bg: #d1fae5;
      --failed-color: #ef4444;
      --failed-bg: #fee2e2;
    }

    body {
      margin: 0;
      font-family: 'Inter', sans-serif;
      background-color: var(--bg-main);
      color: var(--text-main);
      -webkit-font-smoothing: antialiased;
    }

    .dashboard {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 24px;
    }

    header {
      margin-bottom: 32px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      border-bottom: 1px solid var(--border-color);
      padding-bottom: 24px;
    }

    .title-area h1 {
      margin: 0 0 6px 0;
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    .title-area p {
      margin: 0;
      color: var(--text-muted);
      font-size: 14px;
    }

    .tabs-navigation {
      display: flex;
      gap: 12px;
      margin-bottom: 32px;
    }

    .tab-btn {
      padding: 10px 20px;
      font-size: 14px;
      font-weight: 600;
      border-radius: 8px;
      border: 1px solid var(--border-color);
      background: var(--bg-card);
      color: var(--text-muted);
      cursor: pointer;
      transition: all 0.15s ease;
    }

    .tab-btn.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    .tab-content {
      display: none;
    }

    .tab-content.active {
      display: block;
    }

    .stats-summary-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
    }

    .stats-block {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
    }

    .stats-block h3 {
      margin: 0 0 16px 0;
      font-size: 16px;
      font-weight: 700;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stats-inner-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(100px, 1fr));
      gap: 12px;
    }

    .mini-card {
      background: var(--bg-main);
      border: 1px solid var(--border-color);
      border-radius: 12px;
      padding: 12px;
      text-align: center;
    }

    .mini-card span {
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      display: block;
      margin-bottom: 4px;
    }

    .mini-card strong {
      font-size: 24px;
      font-weight: 700;
      display: block;
    }

    .mini-card.passed strong { color: var(--passed-color); }
    .mini-card.failed strong { color: var(--failed-color); }
    .mini-card.critical strong { color: var(--critical-color); }
    .mini-card.serious strong { color: var(--serious-color); }
    .mini-card.moderate strong { color: var(--moderate-color); }
    .mini-card.minor strong { color: var(--minor-color); }

    .card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      margin-bottom: 40px;
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      background: var(--bg-main);
      padding: 16px 24px;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      border-bottom: 1px solid var(--border-color);
    }

    td {
      padding: 20px 24px;
      border-bottom: 1px solid var(--border-color);
      vertical-align: middle;
    }

    .page-row {
      transition: background-color 0.15s ease;
    }

    .page-row:hover {
      background-color: #f8fafc;
    }

    .scenario-info {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .scenario-title {
      font-weight: 600;
      font-size: 15px;
    }

    .status-badge {
      display: inline-flex;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
    }

    .status-badge.status-passed {
      background-color: var(--passed-bg);
      color: var(--passed-color);
    }

    .status-badge.status-failed {
      background-color: var(--failed-bg);
      color: var(--failed-color);
    }

    .error-log {
      margin-top: 8px;
      background: #f1f5f9;
      border-left: 4px solid var(--failed-color);
      border-radius: 4px;
      padding: 12px;
      overflow-x: auto;
    }

    .error-log pre {
      margin: 0;
      font-size: 12px;
      color: #991b1b;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .page-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .page-title {
      font-weight: 600;
      font-size: 15px;
    }

    .total-badge {
      font-size: 11px;
      font-weight: 500;
      padding: 2px 6px;
      border-radius: 4px;
      width: fit-content;
    }

    .total-badge.clean {
      background-color: #d1fae5;
      color: #065f46;
    }

    .total-badge.has-violations {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .count-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      font-size: 14px;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--minor-bg);
    }

    .count-badge.active.critical { background: var(--critical-bg); color: var(--critical-color); }
    .count-badge.active.serious { background: var(--serious-bg); color: var(--serious-color); }
    .count-badge.active.moderate { background: var(--moderate-bg); color: var(--moderate-color); }
    .count-badge.active.minor { background: var(--minor-bg); color: var(--minor-color); }

    .action-buttons {
      display: flex;
      gap: 8px;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      border-radius: 8px;
      text-decoration: none;
      transition: all 0.15s ease;
      cursor: pointer;
    }

    .btn-primary {
      background-color: var(--primary);
      color: white;
    }

    .btn-primary:hover {
      background-color: var(--primary-hover);
    }

    .btn-secondary {
      background-color: #ffffff;
      color: var(--text-main);
      border: 1px solid var(--border-color);
    }

    .btn-secondary:hover {
      background-color: #f1f5f9;
      border-color: #cbd5e1;
    }

    @media (max-width: 768px) {
      .stats-summary-grid {
        grid-template-columns: 1fr;
      }
      .action-buttons {
        flex-direction: column;
      }
    }
  </style>
</head>
<body>
  <div class="dashboard">
    <header>
      <div class="title-area">
        <h1>Test Automation Dashboard</h1>
        <p>Execution results for E2E UI and Accessibility scans on demoblaze.com</p>
      </div>
    </header>

    <div class="stats-summary-grid">
      <!-- UI Scenarios Summary -->
      <div class="stats-block">
        <h3>UI Scenarios Execution</h3>
        <div class="stats-inner-grid">
          <div class="mini-card">
            <span>Total</span>
            <strong>${uiTotal}</strong>
          </div>
          <div class="mini-card passed">
            <span>Passed</span>
            <strong>${uiPassed}</strong>
          </div>
          <div class="mini-card failed">
            <span>Failed</span>
            <strong>${uiFailed}</strong>
          </div>
        </div>
      </div>

      <!-- Accessibility Summary -->
      <div class="stats-block">
        <h3>Accessibility Violations</h3>
        <div class="stats-inner-grid">
          <div class="mini-card critical">
            <span>Critical</span>
            <strong>${totalCritical}</strong>
          </div>
          <div class="mini-card serious">
            <span>Serious</span>
            <strong>${totalSerious}</strong>
          </div>
          <div class="mini-card moderate">
            <span>Moderate</span>
            <strong>${totalModerate}</strong>
          </div>
          <div class="mini-card minor">
            <span>Minor</span>
            <strong>${totalMinor}</strong>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabs Navigation -->
    <div class="tabs-navigation">
      <button class="tab-btn active" onclick="switchTab('ui-tab')">UI Tests (${uiTotal})</button>
      <button class="tab-btn" onclick="switchTab('a11y-tab')">Accessibility Scans (${a11yEntries.length})</button>
    </div>

    <!-- UI Tests Tab Content -->
    <div id="ui-tab" class="tab-content active">
      <div class="card">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>UI Scenario</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${uiRows}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Accessibility Tab Content -->
    <div id="a11y-tab" class="tab-content">
      <div class="card">
        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>Scanned View</th>
                <th>Critical</th>
                <th>Serious</th>
                <th>Moderate</th>
                <th>Minor</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${a11yRows}
            </tbody>
          </table>
        </div>
      </div>
      ${globalRecommendationsHtml}
    </div>
  </div>

  <script>
    function switchTab(tabId) {
      // Hide all contents
      document.querySelectorAll('.tab-content').forEach(function(content) {
        content.classList.remove('active');
      });
      // Deactivate all buttons
      document.querySelectorAll('.tab-btn').forEach(function(btn) {
        btn.classList.remove('active');
      });
      
      // Activate selected tab & content
      document.getElementById(tabId).classList.add('active');
      event.currentTarget.classList.add('active');
    }
  </script>
</body>
</html>`;
}
