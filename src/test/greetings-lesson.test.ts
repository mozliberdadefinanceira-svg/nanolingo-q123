import { afterEach, describe, expect, it } from "vitest";
import { classOneBlocks, classOneOpeningParts, CLASS_ONE_GENERIC } from "@/lib/class-one-lessons";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";

afterEach(() => setVoiceScope(null));
describe("Cumprimentos (1.1)", () => {
  it("teaches each word briefly, without memory tricks", () => {
    const blocks = classOneBlocks("1.1", "mz");
    expect(blocks.some((b) => b.id.startsWith("memory-"))).toBe(false);
    for (const b of blocks.filter((b) => b.id.startsWith("teach-"))) expect(b.parts.length).toBeLessThanOrEqual(3);
    expect(JSON.stringify(blocks)).not.toMatch(/memoriz/i);
  });
  it("practises pronunciation only for the hard expressions", () => {
    const hard = classOneBlocks("1.1", "mz").filter((b) => b.repeat).map((b) => b.sourceId);
    expect(hard.sort()).toEqual(["g1-goodafternoon", "g1-goodevening", "g1-howareyou"]);
  });
  it("speaks every line of the lesson with the single Sulafat voice", () => {
    setVoiceScope("greetings");
    for (const locale of ["mz", "br"] as const) {
      const lang = locale === "br" ? "pt-BR" : "pt-PT";
      const parts = [...classOneOpeningParts("1.1", locale, false), ...classOneOpeningParts("1.1", locale, true), ...classOneBlocks("1.1", locale).flatMap((b) => b.parts),
        ...(["teachingStart", "practiceStart", "practicePrompt", "quizStart", "correct", "passed"] as const).map((k) => ({ text: CLASS_ONE_GENERIC[k], lang }))];
      for (const part of parts) expect(voiceClip([part])?.voice, part.text).toBe("Sulafat");
    }
  });
  it("keeps other lessons on their original voice", () => {
    expect(voiceClip([{ text: "Hi", lang: "en-US" }])?.voice).toBe("en-US-AvaMultilingualNeural");
  });
});
