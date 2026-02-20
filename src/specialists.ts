import { SpecialistDef, SpecialistResult, SpecialistReport, OeeData } from './types';
import { SPECIALIST_PROMPT, FOLLOWUP_PROMPT } from './prompts';

declare const ctx: {
  llm: { chat(prompt: string): string; chatJson(prompt: string): any };
  log(msg: string): void;
};

// ════════════════════════════════════════════
// Specialist Definitions
// ════════════════════════════════════════════

export const OEE_SPECIALISTS: SpecialistDef[] = [
  {
    name: 'verfuegbarkeits-analyst',
    domain: 'Verfügbarkeit',
    displayName: 'Verfügbarkeits-Analyst',
    buildContext: (data: OeeData) => {
      const lines: string[] = ['## OEE-Übersicht'];
      if (data.oeeOverview) {
        lines.push(compactJson(data.oeeOverview));
      }

      lines.push('\n## Maschinen mit Verfügbarkeit < 85%');
      const lowAvail = data.machines
        .filter((m: any) => m.availability != null && m.availability < 85)
        .sort((a: any, b: any) => (a.availability || 100) - (b.availability || 100));
      if (lowAvail.length === 0) lines.push('Keine Maschinen unter 85%');
      else {
        for (const m of lowAvail.slice(0, 10)) {
          lines.push(`- ${m.machine_id || m.name}: V=${m.availability}% L=${m.performance}% Q=${m.quality}% OEE=${m.oee}%`);
          const detail = data.machineDetails[m.machine_id || m.name];
          if (detail) lines.push(`  Detail: ${compactJson(detail).substring(0, 300)}`);
        }
      }

      lines.push('\n## Stillstände');
      if (data.maintenanceData?.downtimes) {
        lines.push(compactJson(data.maintenanceData.downtimes).substring(0, 500));
      }

      lines.push('\n## Schichtplan');
      if (data.orders?.shiftSchedule) {
        lines.push(compactJson(data.orders.shiftSchedule).substring(0, 300));
      }

      return lines.join('\n');
    },
  },
  {
    name: 'leistungs-analyst',
    domain: 'Leistung',
    displayName: 'Leistungs-Analyst',
    buildContext: (data: OeeData) => {
      const lines: string[] = ['## OEE-Übersicht'];
      if (data.oeeOverview) lines.push(compactJson(data.oeeOverview));

      lines.push('\n## Maschinen mit Leistung < 90%');
      const lowPerf = data.machines
        .filter((m: any) => m.performance != null && m.performance < 90)
        .sort((a: any, b: any) => (a.performance || 100) - (b.performance || 100));
      if (lowPerf.length === 0) lines.push('Keine Maschinen unter 90%');
      else {
        for (const m of lowPerf.slice(0, 10)) {
          lines.push(`- ${m.machine_id || m.name}: V=${m.availability}% L=${m.performance}% Q=${m.quality}% OEE=${m.oee}%`);
          const detail = data.machineDetails[m.machine_id || m.name];
          if (detail) lines.push(`  Detail: ${compactJson(detail).substring(0, 300)}`);
        }
      }

      lines.push('\n## Prozessparameter');
      if (data.processData?.params) {
        lines.push(compactJson(data.processData.params).substring(0, 500));
      }

      lines.push('\n## Fertigungsaufträge');
      if (data.orders?.productionOrders) {
        lines.push(compactJson(data.orders.productionOrders).substring(0, 400));
      }

      return lines.join('\n');
    },
  },
  {
    name: 'qualitaets-analyst',
    domain: 'Qualität',
    displayName: 'Qualitäts-Analyst',
    buildContext: (data: OeeData) => {
      const lines: string[] = ['## OEE-Übersicht'];
      if (data.oeeOverview) lines.push(compactJson(data.oeeOverview));

      lines.push('\n## Maschinen mit Qualität < 95%');
      const lowQual = data.machines
        .filter((m: any) => m.quality != null && m.quality < 95)
        .sort((a: any, b: any) => (a.quality || 100) - (b.quality || 100));
      if (lowQual.length === 0) lines.push('Keine Maschinen unter 95%');
      else {
        for (const m of lowQual.slice(0, 10)) {
          lines.push(`- ${m.machine_id || m.name}: V=${m.availability}% L=${m.performance}% Q=${m.quality}% OEE=${m.oee}%`);
        }
      }

      lines.push('\n## Qualitätsmeldungen');
      if (data.qualityData?.notifications) {
        lines.push(compactJson(data.qualityData.notifications).substring(0, 500));
      }

      lines.push('\n## SPC-Daten');
      if (data.qualityData?.spc) {
        lines.push(compactJson(data.qualityData.spc).substring(0, 500));
      }

      lines.push('\n## Audit-Ergebnisse');
      if (data.qualityData?.audits) {
        lines.push(compactJson(data.qualityData.audits).substring(0, 300));
      }

      return lines.join('\n');
    },
  },
  {
    name: 'engpass-analyst',
    domain: 'Engpass',
    displayName: 'Engpass-Analyst',
    buildContext: (data: OeeData) => {
      const lines: string[] = ['## OEE-Übersicht'];
      if (data.oeeOverview) lines.push(compactJson(data.oeeOverview));

      lines.push('\n## Bottom-8 OEE Maschinen');
      const bottom = [...data.machines]
        .filter((m: any) => m.oee != null)
        .sort((a: any, b: any) => (a.oee || 100) - (b.oee || 100))
        .slice(0, 8);
      for (const m of bottom) {
        lines.push(`- ${m.machine_id || m.name}: OEE=${m.oee}% V=${m.availability}% L=${m.performance}% Q=${m.quality}%`);
        const detail = data.machineDetails[m.machine_id || m.name];
        if (detail) lines.push(`  Detail: ${compactJson(detail).substring(0, 300)}`);
      }

      lines.push('\n## Offene Aufträge');
      if (data.orders?.openOrders) {
        lines.push(compactJson(data.orders.openOrders).substring(0, 400));
      }

      lines.push('\n## Lagerbestand');
      if (data.inventoryData?.overview) {
        lines.push(compactJson(data.inventoryData.overview).substring(0, 400));
      }

      lines.push('\n## Schichtplan');
      if (data.orders?.shiftSchedule) {
        lines.push(compactJson(data.orders.shiftSchedule).substring(0, 200));
      }

      return lines.join('\n');
    },
  },
];

// ════════════════════════════════════════════
// Specialist Runner
// ════════════════════════════════════════════

export function runSpecialists(specialists: SpecialistDef[], data: OeeData): SpecialistResult[] {
  const results: SpecialistResult[] = [];

  for (const spec of specialists) {
    ctx.log(`Running specialist: ${spec.displayName}...`);
    const start = Date.now();

    try {
      const context = spec.buildContext(data);
      const prompt = SPECIALIST_PROMPT
        .replace(/\{\{domain\}\}/g, spec.domain)
        .replace(/\{\{displayName\}\}/g, spec.displayName)
        .replace('{{context}}', context);

      const report = ctx.llm.chatJson(prompt) as SpecialistReport;

      results.push({
        name: spec.name,
        domain: spec.domain,
        displayName: spec.displayName,
        report: {
          domain: report.domain || spec.domain,
          zahlenDatenFakten: String(report.zahlenDatenFakten || ''),
          kritischeFindings: Array.isArray(report.kritischeFindings) ? report.kritischeFindings : [],
          empfehlungen: Array.isArray(report.empfehlungen) ? report.empfehlungen : [],
          crossDomainHinweise: Array.isArray(report.crossDomainHinweise) ? report.crossDomainHinweise : [],
        },
        status: 'success',
        durationMs: Date.now() - start,
      });
      ctx.log(`${spec.displayName} done in ${Date.now() - start}ms`);
    } catch (e: any) {
      ctx.log(`${spec.displayName} failed: ${e.message}`);
      results.push({
        name: spec.name,
        domain: spec.domain,
        displayName: spec.displayName,
        report: null,
        error: e.message,
        status: 'error',
        durationMs: Date.now() - start,
      });
    }
  }

  return results;
}

export function runFollowUp(
  spec: SpecialistDef,
  question: string,
  previousReport: SpecialistReport,
  additionalData: string
): SpecialistReport {
  const prompt = FOLLOWUP_PROMPT
    .replace('{{domain}}', spec.domain)
    .replace('{{question}}', question)
    .replace('{{additionalData}}', additionalData)
    .replace('{{previousReport}}', JSON.stringify(previousReport, null, 2));

  const report = ctx.llm.chatJson(prompt) as SpecialistReport;
  return {
    domain: report.domain || spec.domain,
    zahlenDatenFakten: String(report.zahlenDatenFakten || ''),
    kritischeFindings: Array.isArray(report.kritischeFindings) ? report.kritischeFindings : [],
    empfehlungen: Array.isArray(report.empfehlungen) ? report.empfehlungen : [],
    crossDomainHinweise: Array.isArray(report.crossDomainHinweise) ? report.crossDomainHinweise : [],
  };
}

// ════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════

function compactJson(obj: any): string {
  try {
    return JSON.stringify(obj);
  } catch {
    return String(obj);
  }
}
