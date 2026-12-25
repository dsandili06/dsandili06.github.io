/** Ties the first two words, so no line of the paragraph ends in a lonely «¿Y». */
export function keepFirstWord(question: string): string {
  return question.replace(" ", "\u00a0");
}
