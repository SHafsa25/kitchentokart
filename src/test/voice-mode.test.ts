import { describe, expect, it } from "vitest";

import { createSilenceWatch, pickAudioType, prefersLiveSpeech } from "@/lib/voice-mode";

const SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1";
const ANDROID =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

describe("which microphone a phone gets", () => {
  it.each([
    ["Safari on iPhone", SAFARI, 5],
    ["Chrome on iPhone", SAFARI.replace("Version/18.3", "CriOS/131.0"), 5],
    ["WhatsApp on iPhone", `${SAFARI} WhatsApp/24.1`, 5],
    ["iPad asking for the desktop site", SAFARI.replace("iPhone; CPU iPhone OS 18_3 like Mac OS X", "Macintosh; Intel Mac OS X 10_15_7"), 5],
    ["Instagram on Android", `${ANDROID} Instagram 300.0`, 5],
    ["an Android app's own browser", ANDROID.replace("; K)", "; Pixel; wv)"), 5],
    ["Samsung browser", ANDROID.replace("Chrome/", "SamsungBrowser/27.0 Chrome/"), 5],
  ])("records and sends in %s", (_name, agent, touches) => {
    expect(prefersLiveSpeech(agent, touches, true)).toBe(false);
  });
  it.each([
    ["Chrome on Android", ANDROID, 5],
    ["Edge on Android", `${ANDROID} EdgA/131.0`, 5],
    ["Chrome on a computer", ANDROID.replace("Linux; Android 10; K", "Windows NT 10.0; Win64; x64"), 0],
  ])("keeps live words in %s", (_name, agent, touches) => {
    expect(prefersLiveSpeech(agent, touches, true)).toBe(true);
    expect(prefersLiveSpeech(agent, touches, false)).toBe(false);
  });
  it("records mp4 on iPhone and webm elsewhere, or whatever the browser has", () => {
    expect(pickAudioType(true, () => true)).toBe("audio/mp4");
    expect(pickAudioType(false, () => true)).toBe("audio/webm;codecs=opus");
    expect(pickAudioType(false, (type) => type === "audio/mp4")).toBe("audio/mp4");
  });
});

describe("stopping by itself", () => {
  it("stops after exactly three seconds without speech", () => {
    const watch = createSilenceWatch();
    watch.push(0.004, 0);
    expect(watch.push(0.1, 1000)).toBe(false);
    expect(watch.push(0.004, 3999)).toBe(false);
    expect(watch.push(0.004, 4000)).toBe(true);
  });
  it("is not kept open by a noisy kitchen, and still hears speech over it", () => {
    const watch = createSilenceWatch();
    watch.push(0.03, 0);
    watch.push(0.12, 1000);
    expect(watch.push(0.035, 3900)).toBe(false);
    expect(watch.push(0.03, 4000)).toBe(true);
  });
});
