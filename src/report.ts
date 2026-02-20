import { SpecialistResult, DebateCritique } from './types';

export function generateHtmlReport(
  oeeData: any,
  specialists: SpecialistResult[],
  synthesis: any,
  critiques: Array<{ specialist: string; critique: DebateCritique }>
): string {
  const now = new Date().toLocaleString('de-DE', { timeZone: 'Europe/Berlin' });

  const slides = [
    titleSlide(now),
    kpiSlide(oeeData),
    specialistsSlide(specialists),
    availabilitySlide(oeeData, specialists),
    correlationsSlide(synthesis),
    debateSlide(critiques),
    actionSlide(synthesis),
    riskSlide(synthesis),
  ];

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>OEE Optimierung - ${now}</title>
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; background: #0a0a0f; color: #e2e8f0; }
  .slide { min-height: 100vh; padding: 3rem; display: flex; flex-direction: column; border-bottom: 1px solid #1e293b; }
  h1 { font-size: 2.5rem; background: linear-gradient(135deg, #a78bfa, #60a5fa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
  h2 { font-size: 1.8rem; color: #a78bfa; margin-bottom: 1.5rem; }
  h3 { font-size: 1.2rem; color: #60a5fa; margin: 1rem 0 0.5rem; }
  .card { background: #111827; border: 1px solid #1e293b; border-radius: 8px; padding: 1.5rem; margin: 0.5rem 0; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; }
  .kpi { text-align: center; }
  .kpi-value { font-size: 2.5rem; font-weight: 700; }
  .kpi-label { font-size: 0.85rem; color: #94a3b8; margin-top: 0.25rem; }
  .green { color: #34d399; }
  .amber { color: #fbbf24; }
  .red { color: #f87171; }
  .badge { display: inline-block; font-size: 0.7rem; font-weight: 700; padding: 2px 8px; border-radius: 4px; text-transform: uppercase; }
  .badge-sofort { background: #f8717122; color: #f87171; border: 1px solid #f8717133; }
  .badge-heute { background: #fbbf2422; color: #fbbf24; border: 1px solid #fbbf2433; }
  .badge-woche { background: #60a5fa22; color: #60a5fa; border: 1px solid #60a5fa33; }
  .badge-hoch { background: #f8717122; color: #f87171; }
  .badge-mittel { background: #fbbf2422; color: #fbbf24; }
  .badge-niedrig { background: #34d39922; color: #34d399; }
  table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
  th, td { padding: 0.5rem 0.75rem; text-align: left; border-bottom: 1px solid #1e293b; font-size: 0.9rem; }
  th { color: #94a3b8; font-weight: 600; }
  ul { padding-left: 1.5rem; }
  li { margin: 0.3rem 0; }
  .subtitle { color: #94a3b8; font-size: 1rem; margin-top: 0.5rem; }
  .summary { background: #1e293b; border-left: 3px solid #a78bfa; padding: 1rem 1.5rem; border-radius: 0 8px 8px 0; margin: 1rem 0; line-height: 1.6; }
</style>
</head>
<body>
${slides.join('\n')}
</body>
</html>`;
}

function titleSlide(now: string): string {
  return `<div class="slide" style="justify-content: center; align-items: center; text-align: center;">
  <h1>OEE Optimierung</h1>
  <p class="subtitle">Multi-Agenten Deep Analysis mit 4 Spezialisten</p>
  <p style="color: #64748b; margin-top: 1rem; font-size: 0.85rem;">${now} | OpenShopFloor</p>
</div>`;
}

function kpiSlide(oeeData: any): string {
  const overview = oeeData.oeeOverview || {};
  const oee = overview.overall_oee || overview.oee || '—';
  const v = overview.availability || '—';
  const l = overview.performance || '—';
  const q = overview.quality || '—';
  const colorFor = (val: any) => {
    if (typeof val !== 'number') return '';
    return val >= 85 ? 'green' : val >= 70 ? 'amber' : 'red';
  };
  return `<div class="slide">
  <h2>KPI Übersicht</h2>
  <div class="grid">
    <div class="card kpi"><div class="kpi-value ${colorFor(oee)}">${typeof oee === 'number' ? oee.toFixed(1) + '%' : oee}</div><div class="kpi-label">Gesamt-OEE</div></div>
    <div class="card kpi"><div class="kpi-value ${colorFor(v)}">${typeof v === 'number' ? v.toFixed(1) + '%' : v}</div><div class="kpi-label">Verfügbarkeit</div></div>
    <div class="card kpi"><div class="kpi-value ${colorFor(l)}">${typeof l === 'number' ? l.toFixed(1) + '%' : l}</div><div class="kpi-label">Leistung</div></div>
    <div class="card kpi"><div class="kpi-value ${colorFor(q)}">${typeof q === 'number' ? q.toFixed(1) + '%' : q}</div><div class="kpi-label">Qualität</div></div>
  </div>
  <h3>Bottom-5 Maschinen</h3>
  <table>
    <tr><th>Maschine</th><th>OEE</th><th>V</th><th>L</th><th>Q</th></tr>
    ${(oeeData.machines || [])
      .filter((m: any) => m.oee != null)
      .sort((a: any, b: any) => (a.oee || 100) - (b.oee || 100))
      .slice(0, 5)
      .map((m: any) => `<tr><td>${m.machine_id || m.name}</td><td class="${colorFor(m.oee)}">${m.oee?.toFixed?.(1) || m.oee}%</td><td>${m.availability?.toFixed?.(1) || '—'}%</td><td>${m.performance?.toFixed?.(1) || '—'}%</td><td>${m.quality?.toFixed?.(1) || '—'}%</td></tr>`)
      .join('\n')}
  </table>
</div>`;
}

function specialistsSlide(specialists: SpecialistResult[]): string {
  return `<div class="slide">
  <h2>Spezialisten-Berichte</h2>
  <div class="grid">
    ${specialists.map(s => `<div class="card">
      <h3>${s.displayName}</h3>
      <p style="color: ${s.status === 'success' ? '#34d399' : '#f87171'}; font-size: 0.8rem; margin-bottom: 0.5rem;">
        ${s.status === 'success' ? '✅' : '❌'} ${s.status} (${(s.durationMs / 1000).toFixed(1)}s)
      </p>
      ${s.report ? `
        <p style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 0.75rem;">${esc(String(s.report.zahlenDatenFakten || '').substring(0, 300))}</p>
        <p style="font-size: 0.8rem; color: #94a3b8;">
          ${s.report.kritischeFindings?.length || 0} Findings |
          ${s.report.empfehlungen?.length || 0} Empfehlungen
        </p>
      ` : `<p class="red">${esc(s.error || 'Fehler')}</p>`}
    </div>`).join('\n')}
  </div>
</div>`;
}

function availabilitySlide(oeeData: any, specialists: SpecialistResult[]): string {
  const vSpec = specialists.find(s => s.name === 'verfuegbarkeits-analyst');
  const findings = vSpec?.report?.kritischeFindings || [];
  return `<div class="slide">
  <h2>Verfügbarkeits-Analyse</h2>
  ${vSpec?.report ? `<div class="summary">${esc(String(vSpec.report.zahlenDatenFakten))}</div>` : ''}
  ${findings.length > 0 ? `
  <h3>Kritische Findings</h3>
  <table>
    <tr><th>Finding</th><th>Severity</th><th>System</th><th>Impact</th></tr>
    ${findings.slice(0, 8).map((f: any) => `<tr>
      <td>${esc(f.finding)}</td>
      <td><span class="badge badge-${f.severity}">${f.severity}</span></td>
      <td>${esc(f.betroffenesSystem || '')}</td>
      <td>${esc(f.dpiImpact || '')}</td>
    </tr>`).join('\n')}
  </table>` : ''}
</div>`;
}

function correlationsSlide(synthesis: any): string {
  const correlations = Array.isArray(synthesis?.crossDomainCorrelations) ? synthesis.crossDomainCorrelations : [];
  return `<div class="slide">
  <h2>Cross-Domain Korrelationen</h2>
  ${synthesis?.executiveSummary ? `<div class="summary">${esc(synthesis.executiveSummary)}</div>` : ''}
  <ul style="margin-top: 1rem;">
    ${correlations.map((c: any) => `<li style="margin: 0.5rem 0;">${esc(typeof c === 'string' ? c : c.correlation || JSON.stringify(c))}</li>`).join('\n')}
  </ul>
</div>`;
}

function debateSlide(critiques: Array<{ specialist: string; critique: DebateCritique }>): string {
  if (critiques.length === 0) return '';
  return `<div class="slide">
  <h2>Experten-Debatte</h2>
  <div class="grid">
    ${critiques.map(c => `<div class="card">
      <h3>${esc(c.specialist)}</h3>
      <p style="font-size: 0.85rem; line-height: 1.5; margin-bottom: 0.5rem;">${esc(c.critique.overallAssessment)}</p>
      ${c.critique.critiques.length > 0 ? `
        <h3 style="font-size: 0.9rem;">Einwände</h3>
        <ul style="font-size: 0.85rem;">
          ${c.critique.critiques.slice(0, 3).map(cr => `<li><span class="badge badge-${cr.importance}">${cr.importance}</span> ${esc(cr.concern)}</li>`).join('\n')}
        </ul>
      ` : ''}
    </div>`).join('\n')}
  </div>
</div>`;
}

function actionSlide(synthesis: any): string {
  const actions = Array.isArray(synthesis?.actionPlan) ? synthesis.actionPlan : [];
  const priorityBadge = (p: string) => {
    if (p === 'sofort') return 'badge-sofort';
    if (p === 'heute') return 'badge-heute';
    return 'badge-woche';
  };
  return `<div class="slide">
  <h2>Action Plan</h2>
  <table>
    <tr><th>Priorität</th><th>Maßnahme</th><th>Verantwortlich</th><th>Erwartete Wirkung</th></tr>
    ${actions.map((a: any) => `<tr>
      <td><span class="badge ${priorityBadge(a.priority || a.priorität || '')}">${a.priority || a.priorität || '—'}</span></td>
      <td>${esc(a.action || a.maßnahme || '')}</td>
      <td>${esc(a.responsible || a.verantwortlich || '')}</td>
      <td>${esc(a.expectedImpact || a.erwarteteWirkung || '')}</td>
    </tr>`).join('\n')}
  </table>
</div>`;
}

function riskSlide(synthesis: any): string {
  const risks = Array.isArray(synthesis?.risks) ? synthesis.risks : [];
  if (risks.length === 0) return '';
  return `<div class="slide">
  <h2>Risiko-Bewertung</h2>
  <div class="grid">
    ${risks.map((r: any) => `<div class="card">
      <p style="font-weight: 600; margin-bottom: 0.5rem;">${esc(typeof r === 'string' ? r : r.risk || '')}</p>
      ${typeof r === 'object' ? `
        <p style="font-size: 0.85rem; color: #94a3b8;">
          Wahrscheinlichkeit: <span class="badge badge-${r.probability}">${r.probability || '—'}</span>
          Impact: <span class="badge badge-${r.impact}">${r.impact || '—'}</span>
        </p>
        ${r.mitigation ? `<p style="font-size: 0.85rem; margin-top: 0.5rem;">Gegenmaßnahme: ${esc(r.mitigation)}</p>` : ''}
      ` : ''}
    </div>`).join('\n')}
  </div>
</div>`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
