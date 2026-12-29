/** Which phones and browsers get live speech recognition, and how a recording knows when to stop. */

const APPLE_PHONE = /iPhone|iPad|iPod/i;
// Browsers built into other apps, where live recognition is missing or fails silently.
const IN_APP =
  /FBAN|FBAV|FB_IAB|Instagram|WhatsApp|Snapchat|Twitter|LinkedInApp|Pinterest|TikTok|musical_ly|Line\/|GSA\/|; wv\)/i;
const OTHER_BROWSER = /OPR\/|Opera|SamsungBrowser|YaBrowser|UCBrowser|MiuiBrowser|DuckDuckGo|Vivaldi/i;

/** iPads ask for the desktop site and call themselves a Mac, but no Mac has a touch screen. */
export function isApplePhone(userAgent: string, touchPoints: number) {
  return APPLE_PHONE.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
}

/** Live recognition only where it works well: Chrome and Edge on Android and on computers. */
export function prefersLiveSpeech(userAgent: string, touchPoints: number, hasRecognition: boolean) {
  if (!hasRecognition || isApplePhone(userAgent, touchPoints)) return false;
  if (IN_APP.test(userAgent) || OTHER_BROWSER.test(userAgent)) return false;
  return /Chrome\/|Edg(?:A)?\//.test(userAgent);
}

export function pickAudioType(apple: boolean, supported: (type: string) => boolean) {
  const webm = ["audio/webm;codecs=opus", "audio/webm"];
  const order = apple
    ? ["audio/mp4", ...webm]
    : [...webm, "audio/mp4", "audio/ogg;codecs=opus"];
  return order.find(supported) ?? "";
}

export const SILENCE_MS = 3000;
export const LONGEST_MS = 30000;
const QUIET = 0.008;

/**
 * Follows the loudness of a recording. The quietest moment so far is the kitchen's own noise, so a
 * fan or a pressure cooker does not keep the microphone open. Phones also turn the volume up when
 * nobody speaks, so a sound must stay near the loudness of the voice heard before to count.
 */
export function createSilenceWatch(limit = SILENCE_MS) {
  let floor = Infinity;
  let lastSound: number | null = null;
  let peak = 0;
  let smooth = 0;
  let voice = 0;
  return {
    /** True once nobody has spoken for the whole limit. */
    push(level: number, now: number) {
      lastSound ??= now;
      floor = Math.min(floor, level);
      peak = Math.max(peak, level);
      smooth = smooth * 0.7 + level * 0.3;
      voice = Math.max(voice, smooth);
      if (level > Math.max(QUIET, floor * 2.5, voice * 0.2)) lastSound = now;
      return now - lastSound >= limit;
    },
    /** Nothing above the hiss of the microphone was recorded. */
    heardNothing: () => peak < 0.002,
  };
}
