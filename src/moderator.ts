import { SpecialistResult, ModeratorReview, DebateCritique } from './types';
import {
  MODERATOR_REVIEW_PROMPT,
  SYNTHESIS_PROMPT,
  DEBATE_CRITIQUE_PROMPT,
  FINAL_SYNTHESIS_PROMPT,
} from './prompts';

declare const ctx: {
  llm: { chat(prompt: string): string; chatJson(prompt: string): any };
  log(msg: string): void;
};

export function moderatorReview(results: SpecialistResult[]): ModeratorReview {
  ctx.log('Moderator reviewing specialist reports...');
  const reportsText = results
    .filter(r => r.report)
    .map(r => `### ${r.displayName} (${r.domain})\n${JSON.stringify(r.report, null, 2)}`)
    .join('\n\n');

  const prompt = MODERATOR_REVIEW_PROMPT.replace('{{specialistReports}}', reportsText);
  const review = ctx.llm.chatJson(prompt) as ModeratorReview;

  return {
    gaps: Array.isArray(review.gaps) ? review.gaps : [],
    contradictions: Array.isArray(review.contradictions) ? review.contradictions : [],
    followUpQuestions: Array.isArray(review.followUpQuestions) ? review.followUpQuestions : [],
    recruitRequests: Array.isArray(review.recruitRequests) ? review.recruitRequests : [],
    preliminaryInsights: Array.isArray(review.preliminaryInsights) ? review.preliminaryInsights : [],
    readyForSynthesis: review.readyForSynthesis !== false,
  };
}

export function synthesize(results: SpecialistResult[], moderatorInsights: string[]): any {
  ctx.log('Creating synthesis...');
  const reportsText = results
    .filter(r => r.report)
    .map(r => `### ${r.displayName}\n${JSON.stringify(r.report, null, 2)}`)
    .join('\n\n');

  const prompt = SYNTHESIS_PROMPT
    .replace('{{specialistReports}}', reportsText)
    .replace('{{moderatorInsights}}', moderatorInsights.join('\n'));

  return ctx.llm.chatJson(prompt);
}

export function debateCritique(
  spec: SpecialistResult,
  actionPlan: any
): DebateCritique {
  ctx.log(`Debate: ${spec.displayName} critiquing action plan...`);

  const prompt = DEBATE_CRITIQUE_PROMPT
    .replace('{{domain}}', spec.domain)
    .replace('{{actionPlan}}', JSON.stringify(actionPlan, null, 2))
    .replace('{{yourReport}}', JSON.stringify(spec.report, null, 2));

  const critique = ctx.llm.chatJson(prompt) as DebateCritique;
  return {
    overallAssessment: String(critique.overallAssessment || ''),
    critiques: Array.isArray(critique.critiques) ? critique.critiques : [],
    agreements: Array.isArray(critique.agreements) ? critique.agreements : [],
    missingAspects: Array.isArray(critique.missingAspects) ? critique.missingAspects : [],
  };
}

export function finalSynthesis(originalPlan: any, critiques: Array<{ specialist: string; critique: DebateCritique }>): any {
  ctx.log('Creating final synthesis after debate...');

  const critiquesText = critiques
    .map(c => `### ${c.specialist}\n${JSON.stringify(c.critique, null, 2)}`)
    .join('\n\n');

  const prompt = FINAL_SYNTHESIS_PROMPT
    .replace('{{originalPlan}}', JSON.stringify(originalPlan, null, 2))
    .replace('{{critiques}}', critiquesText);

  return ctx.llm.chatJson(prompt);
}
