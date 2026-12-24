export type OCRPage = { page_id: string; page_number: number; text: string; confidence: number | null };

export function suggestMappings(pages: OCRPage[], questions: { id: string; question_number: number }[]) {
  const combined = [...pages].sort((a,b) => a.page_number - b.page_number).map(page => page.text).join('\n');
  const headings = [...combined.matchAll(/^(?:[ \t]*(?:question|answer|q\.?|প্রশ্ন|উত্তর)[ \t]*)([0-9০-৯]{1,4})[ \t]*[.:)ঃ–-][ \t]*/gim)];
  const outputs: Record<string,string> = {};
  const seen = new Set<string>();
  headings.forEach((match, index) => {
    const n = Number(match[1].replace(/[০-৯]/g, char => String(char.charCodeAt(0) - 0x09e6)));
    const question = questions.find(q => q.question_number === n);
    if (!question) return;
    // Repeated headings are ambiguous; leave them for an examiner to map.
    if (seen.has(question.id)) { delete outputs[question.id]; return; }
    seen.add(question.id);
    const answer = combined.slice(match.index + match[0].length, headings[index + 1]?.index).trim();
    if (answer.length <= 14000 && answer) outputs[question.id] = answer;
  });
  return outputs;
}
