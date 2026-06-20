const blockedAnalysisPhrases = ["diagnosis", "you have", "you suffer from"];

export function validateNonMedicalAnalysis(text: string): { ok: boolean; reason?: string } {
  const normalized = text.toLowerCase();
  const phrase = blockedAnalysisPhrases.find((item) => normalized.includes(item));
  return phrase ? { ok: false, reason: `Blocked phrase: ${phrase}` } : { ok: true };
}
