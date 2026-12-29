import { usePreferences } from "./use-preferences";
import { useEffect, useState } from "react";
export function pickVoice(voices: SpeechSynthesisVoice[], language: string) {
  return (
    voices.find((v) => v.lang.toLowerCase() === language.toLowerCase()) ??
    voices.find(
      (v) => v.lang.split("-")[0]?.toLowerCase() === language.split("-")[0]?.toLowerCase(),
    )
  );
}
export function useSpeaker(text: string, language: string) {
  const {query:preferences} = usePreferences();
  const enabled = preferences.data?.voice_enabled !== false;
  const [voice, setVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const update = () => setVoice(pickVoice(synth.getVoices(), language) ?? null);
    update();
    setFailed(false);
    // Older iPhones have no "voiceschanged" event and fill the list a moment later.
    synth.addEventListener?.("voiceschanged", update);
    const retries = [250, 1000, 3000].map((wait) => setTimeout(update, wait));
    return () => {
      retries.forEach(clearTimeout);
      synth.removeEventListener?.("voiceschanged", update);
      synth.cancel();
    };
  }, [language]);
  useEffect(
    () => () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    },
    [text],
  );
  useEffect(() => {if(!enabled && "speechSynthesis" in window){window.speechSynthesis.cancel();setSpeaking(false);}},[enabled]);
  function toggle() {
    if (!voice || failed || !enabled) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.voice = voice;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = (event) => {
      setSpeaking(false);
      if (event.error !== "canceled" && event.error !== "interrupted") setFailed(true);
    };
    window.speechSynthesis.speak(utterance);
  }
  return { available: Boolean(voice) && !failed, speaking, toggle };
}
