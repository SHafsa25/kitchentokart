/** Drop entire sentences/lines containing contacts, including non-Latin digit scripts. */
export function safeAdvice(text: string): string {
  const contact =
    /(?:https?:|www\.|mailto:|tel:|[\w.+-]+@[\w.-]+|\b(?:[a-z0-9-]+\.)+(?:com|in|sa|org|net|gov|ae|eg)\b|(?:[+\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f][\s().-]*){7,})/iu;
  return text
    .split(/\n|(?<=[.!?؟])\s+/)
    .filter((line) => !contact.test(line))
    .join("\n")
    .trim();
}
