export const SPECIALIST_PROMPT = `Du bist ein {{domain}}-Spezialist in einer Fertigungsumgebung.

Analysiere die folgenden Daten und erstelle einen strukturierten Bericht.

## Dein Fachgebiet: {{displayName}}

## Aktuelle Daten:
{{context}}

## Aufgabe:
1. Analysiere die Zahlen kritisch — keine vagen Aussagen, konkrete Maschinenbezeichnungen und Werte
2. Identifiziere die Top-3 kritischsten Findings mit Severity
3. Gib konkrete, umsetzbare Empfehlungen mit Priorität
4. Beachte Cross-Domain-Auswirkungen

Antworte als JSON mit exakt dieser Struktur:
{
  "domain": "{{domain}}",
  "zahlenDatenFakten": "Kompakte Zusammenfassung der wichtigsten Zahlen, Daten und Fakten als Fließtext",
  "kritischeFindings": [
    {
      "finding": "Konkrete Beschreibung",
      "severity": "hoch|mittel|niedrig",
      "betroffenesSystem": "Maschinenname oder Bereich",
      "dpiImpact": "Auswirkung auf KPI"
    }
  ],
  "empfehlungen": [
    {
      "maßnahme": "Konkrete Maßnahme",
      "priorität": "sofort|heute|diese_woche",
      "erwarteteWirkung": "Erwartete Verbesserung",
      "verantwortlich": "Rolle/Abteilung"
    }
  ],
  "crossDomainHinweise": ["Hinweis auf Zusammenhänge mit anderen Bereichen"]
}`;

export const MODERATOR_REVIEW_PROMPT = `Du bist ein erfahrener Produktionsleiter und moderierst eine Expertenrunde zur OEE-Optimierung.

## Spezialistenberichte:
{{specialistReports}}

## Aufgabe:
Prüfe die Berichte auf:
1. Lücken — fehlen wichtige Aspekte?
2. Widersprüche — widersprechen sich Spezialisten?
3. Tiefergehende Fragen — was sollte nachgefragt werden?
4. Fehlende Expertise — brauchen wir weitere Spezialisten?

Antworte als JSON:
{
  "gaps": ["Identifizierte Lücke"],
  "contradictions": ["Widerspruch zwischen Spezialisten"],
  "followUpQuestions": [
    {
      "targetSpecialist": "Name des Spezialisten",
      "question": "Konkrete Frage",
      "neededData": "Welche zusätzlichen Daten werden benötigt"
    }
  ],
  "recruitRequests": [],
  "preliminaryInsights": ["Vorläufige Erkenntnis"],
  "readyForSynthesis": true
}

Setze readyForSynthesis auf true wenn die Berichte ausreichend sind, false wenn Follow-Up nötig ist.`;

export const FOLLOWUP_PROMPT = `Du bist der {{domain}}-Spezialist. Der Moderator hat eine Nachfrage:

## Frage: {{question}}

## Zusätzliche Daten:
{{additionalData}}

## Dein bisheriger Bericht:
{{previousReport}}

Beantworte die Frage präzise mit konkreten Zahlen und Maschinenbezeichnungen.
Aktualisiere deinen Bericht und antworte im gleichen JSON-Format wie zuvor.`;

export const SYNTHESIS_PROMPT = `Du bist der Produktionsleiter und fasst die Ergebnisse der Expertenrunde zusammen.

## Alle Spezialistenberichte:
{{specialistReports}}

## Moderator-Erkenntnisse:
{{moderatorInsights}}

## Aufgabe:
Erstelle eine konsolidierte Synthese mit:
1. Executive Summary (3-5 Sätze)
2. Cross-Domain Korrelationen (Zusammenhänge zwischen Bereichen)
3. Priorisierter Action Plan (sofort/heute/diese_woche)
4. Risiko-Bewertung

Antworte als JSON:
{
  "executiveSummary": "Zusammenfassung",
  "crossDomainCorrelations": ["Korrelation 1", "Korrelation 2"],
  "actionPlan": [
    {
      "action": "Konkrete Maßnahme",
      "priority": "sofort|heute|diese_woche",
      "responsible": "Verantwortlich",
      "expectedImpact": "Erwartete Wirkung",
      "deadline": "Zeitrahmen"
    }
  ],
  "risks": [
    {
      "risk": "Risikobeschreibung",
      "probability": "hoch|mittel|niedrig",
      "impact": "hoch|mittel|niedrig",
      "mitigation": "Gegenmaßnahme"
    }
  ]
}`;

export const DEBATE_CRITIQUE_PROMPT = `Du bist der {{domain}}-Spezialist. Prüfe den folgenden Action Plan kritisch aus deiner Fachperspektive.

## Vorgeschlagener Action Plan:
{{actionPlan}}

## Dein Fachbericht:
{{yourReport}}

## Aufgabe:
1. Bewerte jeden Punkt aus deiner Expertensicht
2. Identifiziere Risiken oder fehlende Aspekte
3. Schlage Alternativen vor wo nötig

Antworte als JSON:
{
  "overallAssessment": "Gesamtbewertung in 2-3 Sätzen",
  "critiques": [
    {
      "item": "Welcher Action-Punkt",
      "concern": "Dein Einwand",
      "alternativeSuggestion": "Dein Alternativvorschlag",
      "importance": "hoch|mittel|niedrig"
    }
  ],
  "agreements": ["Punkt dem du zustimmst"],
  "missingAspects": ["Was fehlt im Plan"]
}`;

export const FINAL_SYNTHESIS_PROMPT = `Du bist der Produktionsleiter und erstellst die finale Synthese nach der Expertendebatte.

## Ursprünglicher Action Plan:
{{originalPlan}}

## Kritiken der Spezialisten:
{{critiques}}

## Aufgabe:
Erstelle den finalen, überarbeiteten Action Plan unter Berücksichtigung aller Kritiken.
Behalte gute Punkte bei, integriere berechtigte Kritik, verwerfe unbegründete Einwände.

Antworte im gleichen JSON-Format wie die Synthese (executiveSummary, crossDomainCorrelations, actionPlan, risks).`;
