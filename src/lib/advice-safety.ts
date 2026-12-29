const CONTACT =
  /(?:https?:|www\.|mailto:|tel:|[\w.+-]+@[\w.-]+|\b(?:[a-z0-9-]+\.)+(?:com|in|sa|org|net|gov|ae|eg)\b|(?:[+\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f][\s().-]*){7,})/iu;

/**
 * Lines and sentences of a text. Written without a lookbehind: iPhones before iOS 16.4 cannot
 * parse one, and a single one stops the whole app from starting there.
 */
export function sentences(text: string): string[] {
  return text.replace(/([.!?؟])\s+/g, "$1\n").split("\n");
}

/** Drop entire sentences/lines containing contacts, including non-Latin digit scripts. */
export function safeAdvice(text: string): string {
  return sentences(text)
    .filter((line) => !CONTACT.test(line))
    .join("\n")
    .trim();
}

const DIGITS = /[\d\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u0c66-\u0c6f]+/gu;
const OFFERS =
  /refund|discount|coupon|voucher|cash\s?back|money back|compensat|for free|\bfree (?:meal|dish|delivery|food|item|order|of charge)|complimentary|रिफंड|पैसे वापस|छूट|मुफ़्त|मुफ्त|कूपन|రీఫండ్|రిఫండ్|డిస్కౌంట్|తగ్గింపు|ఉచిత|కూపన్|استرداد|استرجاع|خصم|تعويض|مجان|كوبون|قسيمة/iu;

function short(text: string) {
  return sentences(text.replace(/([।])\s*/g, "$1\n"))
    .map((line) => line.trim())
    .filter(Boolean);
}

/** AI writing that must carry no numbers and no contacts, such as a menu description. */
export function safeWords(text: string, most = 3): string {
  return short(text)
    .filter((line) => !CONTACT.test(line) && line.search(DIGITS) === -1)
    .slice(0, most)
    .join(" ");
}

/** A review reply may not promise money, offers or numbers the customer did not write. */
export function safeReply(text: string, review: string): string {
  const known = new Set(review.match(DIGITS) ?? []);
  return short(text)
    .filter((line) => !CONTACT.test(line) && !OFFERS.test(line))
    .filter((line) => (line.match(DIGITS) ?? []).every((n) => known.has(n)))
    .slice(0, 5)
    .join(" ");
}
