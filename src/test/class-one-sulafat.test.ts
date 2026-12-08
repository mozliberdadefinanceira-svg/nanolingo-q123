import { afterEach, describe, expect, it } from "vitest";
import { recordedClip, recordedSequence } from "@/lib/audio-catalog";
import { audioKey } from "@/lib/audio-key";
import {
  CLASS_ONE_GENERIC,
  classOneBlocks,
  classOneOpeningParts,
  classOneQuiz,
  classOneTopics,
} from "@/lib/class-one-lessons";
import { GREETINGS_EXERCISE_EN_PT, GREETINGS_EXERCISE_PT_EN } from "@/lib/greetings-lesson";
import { setVoiceScope, voiceClip } from "@/lib/voice-audio";
import { speechLang, type SpokenPart } from "@/lib/speech";

afterEach(() => setVoiceScope(null));

describe("voz Sulafat do início ao fim da Classe 1", () => {
  it("tem uma gravação própria para cada fala dos temas com pacote completo e das duas variantes de português", () => {
    setVoiceScope("greetings");
    const checked = new Set<string>();
    const check = (part: SpokenPart) => {
      const key = audioKey([part]);
      if (checked.has(key)) return;
      checked.add(key);
      expect(voiceClip([part])?.voice, `${part.lang}: ${part.text}`).toBe("Sulafat");
      expect(recordedSequence([part], true), `${part.lang}: ${part.text}`).toBeDefined();
    };

    for (const topic of classOneTopics().filter((item) => ["1.1", "1.2"].includes(item.id))) {
      for (const locale of ["mz", "br"] as const) {
        for (const returning of [false, true]) classOneOpeningParts(topic.id, locale, returning).forEach(check);
        for (const block of classOneBlocks(topic.id, locale)) block.parts.forEach(check);
        for (const question of classOneQuiz(topic.id, locale)) {
          if (question.kind === "translate") check({
            text: question.prompt ?? "",
            lang: question.promptLang === "en" ? "en-US" : speechLang("pt", locale),
          });
        }
      }
    }
    for (const lang of ["pt-PT", "pt-BR"]) {
      Object.values(CLASS_ONE_GENERIC).forEach((text) => check({ text, lang }));
      check({ text: GREETINGS_EXERCISE_EN_PT, lang });
      check({ text: GREETINGS_EXERCISE_PT_EN, lang });
    }
    expect(checked.size).toBeGreaterThan(140);
  });

  it("não deixa a Classe 1 cair para Ava ou para a voz do navegador", () => {
    setVoiceScope("greetings");
    expect(recordedClip([{ text: "Uma frase que não existe na Classe 1", lang: "pt-PT" }], true)).toBeUndefined();
    expect(voiceClip([{ text: "Goodbye", lang: "en-US" }])?.voice).toBe("Sulafat");
  });
});
