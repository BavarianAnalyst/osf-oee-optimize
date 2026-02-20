/**
 * OEE Optimizer — OSF Code Agent
 *
 * Multi-agent OEE deep analysis:
 * 1. Load data from 4 MCP servers
 * 2. Run 4 specialists (Verfügbarkeit, Leistung, Qualität, Engpass)
 * 3. Moderator reviews specialist reports
 * 4. Optional follow-up round
 * 5. Draft synthesis
 * 6. 1-round debate (specialists critique action plan)
 * 7. Final synthesis
 * 8. Generate HTML report
 */

import { loadAllData, gatherDeepDiveData } from './data-loader';
import { OEE_SPECIALISTS, runSpecialists, runFollowUp } from './specialists';
import { moderatorReview, synthesize, debateCritique, finalSynthesis } from './moderator';
import { generateHtmlReport } from './report';
import { SpecialistResult, DebateCritique } from './types';

declare const ctx: {
  mcp: { call(name: string, args: Record<string, unknown>): any };
  llm: { chat(prompt: string): string; chatJson(prompt: string): any };
  storage: {
    get(key: string): any;
    set(key: string, value: any): void;
    delete(key: string): void;
  };
  log(msg: string): void;
};

export default async function main() {
  ctx.log('=== OEE Optimizer gestartet ===');
  const startTime = Date.now();

  // Step 1: Load all data
  ctx.log('Step 1/7: Daten laden...');
  const oeeData = loadAllData();

  if (!oeeData.machines || oeeData.machines.length === 0) {
    return 'Keine Maschinendaten verfügbar. Bitte prüfen Sie die MCP-Verbindungen.';
  }

  ctx.log(`${oeeData.machines.length} Maschinen geladen, ${Object.keys(oeeData.machineDetails).length} mit Detail-OEE`);

  // Step 2: Run 4 OEE specialists
  ctx.log('Step 2/7: 4 Spezialisten analysieren...');
  let specialistResults = runSpecialists(OEE_SPECIALISTS, oeeData);

  const successCount = specialistResults.filter(r => r.status === 'success').length;
  ctx.log(`${successCount}/4 Spezialisten erfolgreich`);

  if (successCount === 0) {
    return 'Alle Spezialisten-Analysen fehlgeschlagen. Bitte erneut versuchen.';
  }

  // Step 3: Moderator review
  ctx.log('Step 3/7: Moderator-Review...');
  const review = moderatorReview(specialistResults);

  ctx.log(`Moderator: ${review.gaps.length} Lücken, ${review.followUpQuestions.length} Rückfragen, ready=${review.readyForSynthesis}`);

  // Step 4: Follow-up round (if needed, max 1 round)
  if (!review.readyForSynthesis && review.followUpQuestions.length > 0) {
    ctx.log('Step 4/7: Follow-Up Runde...');

    // Gather additional data for mentioned machines
    const mentionedMachines = extractMachineIds(
      review.followUpQuestions.map(q => q.question + ' ' + q.neededData).join(' ')
    );
    let additionalData = '';
    if (mentionedMachines.length > 0) {
      const deepData = gatherDeepDiveData(mentionedMachines);
      additionalData = JSON.stringify(deepData);
    }

    for (const fq of review.followUpQuestions.slice(0, 3)) {
      const targetSpec = OEE_SPECIALISTS.find(s =>
        s.name === fq.targetSpecialist ||
        s.domain.toLowerCase() === fq.targetSpecialist.toLowerCase() ||
        s.displayName.toLowerCase().includes(fq.targetSpecialist.toLowerCase())
      );
      if (!targetSpec) continue;

      const existingResult = specialistResults.find(r => r.name === targetSpec.name);
      if (!existingResult?.report) continue;

      ctx.log(`Follow-up: ${targetSpec.displayName} → "${fq.question.substring(0, 60)}..."`);
      try {
        const updatedReport = runFollowUp(targetSpec, fq.question, existingResult.report, additionalData);
        existingResult.report = updatedReport;
      } catch (e: any) {
        ctx.log(`Follow-up failed for ${targetSpec.displayName}: ${e.message}`);
      }
    }
  } else {
    ctx.log('Step 4/7: Kein Follow-Up nötig, weiter zur Synthese');
  }

  // Step 5: Draft synthesis
  ctx.log('Step 5/7: Synthese erstellen...');
  const draftSynthesis = synthesize(specialistResults, review.preliminaryInsights);

  // Step 6: Debate (1 round — each specialist critiques the action plan)
  ctx.log('Step 6/7: Experten-Debatte...');
  const critiques: Array<{ specialist: string; critique: DebateCritique }> = [];

  for (const sr of specialistResults) {
    if (sr.status !== 'success' || !sr.report) continue;
    try {
      const critique = debateCritique(sr, draftSynthesis);
      critiques.push({ specialist: sr.displayName, critique });
    } catch (e: any) {
      ctx.log(`Debate critique failed for ${sr.displayName}: ${e.message}`);
    }
  }
  ctx.log(`${critiques.length} Kritiken erhalten`);

  // Step 7: Final synthesis incorporating debate
  ctx.log('Step 7/7: Finale Synthese...');
  let finalResult: any;
  if (critiques.length > 0) {
    finalResult = finalSynthesis(draftSynthesis, critiques);
  } else {
    finalResult = draftSynthesis;
  }

  // Generate HTML report
  ctx.log('HTML-Report generieren...');
  const htmlReport = generateHtmlReport(oeeData, specialistResults, finalResult, critiques);

  // Store report
  ctx.storage.set('last_report', {
    timestamp: new Date().toISOString(),
    synthesis: finalResult,
    specialistCount: specialistResults.length,
    debateCritiques: critiques.length,
  });

  const totalTime = ((Date.now() - startTime) / 1000).toFixed(0);
  ctx.log(`=== OEE Optimizer abgeschlossen in ${totalTime}s ===`);

  // Return structured result
  return JSON.stringify({
    output: htmlReport,
    synthesis: finalResult,
    specialists: specialistResults.map(s => ({
      name: s.displayName,
      domain: s.domain,
      status: s.status,
      durationMs: s.durationMs,
      findingsCount: s.report?.kritischeFindings?.length || 0,
      recommendationsCount: s.report?.empfehlungen?.length || 0,
    })),
    totalTimeSeconds: parseInt(totalTime),
  });
}

function extractMachineIds(text: string): string[] {
  // Extract machine IDs like M-001, CNC-003, etc.
  const matches = text.match(/[A-Z]+-\d{2,}/g) || [];
  return [...new Set(matches)].slice(0, 5);
}
