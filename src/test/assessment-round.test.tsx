import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import type { Activity } from "@/lib/assessment-content";
import type { SpeechSequenceCallbacks } from "@/lib/speech";
const mocks = vi.hoisted(() => ({ capture: vi.fn(), abort: vi.fn(), speak: vi.fn() }));
vi.mock("@/hooks/use-voice-capture", () => ({
  useVoiceCapture: () => ({
    capture: mocks.capture,
    abort: mocks.abort,
    on: false,
    error: null,
    message: null,
    lastOutcome: () => null,
  }),
}));
vi.mock("@/components/Mentor", () => ({ Mascot: () => null }));
vi.mock("@/lib/speech", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/speech")>()),
  speakSequence: mocks.speak,
  cancelSpeech: vi.fn(),
}));
import { AssessmentRound } from "@/components/AssessmentRound";
const activity: Activity = {
  id: "reply-1",
  kind: "reply",
  word: { id: "hello", en: "Hello", pt: "Olá" },
  topics: ["1.1"],
  target: "en",
  prompt: "Hello",
  audio: "Hello",
  seconds: 12,
  accepted: ["Hello"],
};
let handlers: SpeechSequenceCallbacks[] = [];
beforeEach(() => {
  handlers = [];
  mocks.capture.mockReset();
  mocks.abort.mockReset();
  mocks.speak.mockReset();
  mocks.capture.mockImplementation(() => new Promise(() => {}));
  mocks.speak.mockImplementation((_parts, cb: SpeechSequenceCallbacks) => {
    handlers.push(cb);
    return () => {};
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
describe("turnos cronometrados e áudio do exame", () => {
  it("áudio completo precede a captura e falha de áudio não abre microfone", () => {
    render(<AssessmentRound activities={[activity]} locale="mz" exam onFinish={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: /Começar/ }));
    expect(mocks.capture).not.toHaveBeenCalled();
    act(() => handlers[0]?.onError?.());
    expect(mocks.capture).not.toHaveBeenCalled();
    act(() => handlers[0]?.onEnd?.());
    expect(mocks.capture).toHaveBeenCalledTimes(1);
    expect(mocks.capture).toHaveBeenCalledWith("en-US", { maxMs: 12000, retry: false });
  });
  it("uma captura velha não responde à pergunta seguinte", async () => {
    mocks.capture.mockResolvedValue(["Hello"]);
    const done = vi.fn();
    render(
      <AssessmentRound
        activities={[activity, { ...activity, id: "reply-2" }]}
        locale="mz"
        exam
        onFinish={done}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Começar/ }));
    const old = handlers[0];
    await act(async () => old?.onEnd?.());
    await waitFor(() => expect(handlers).toHaveLength(2));
    act(() => old?.onEnd?.());
    expect(mocks.capture).toHaveBeenCalledTimes(1);
    expect(done).not.toHaveBeenCalled();
    await act(async () => handlers[1]?.onEnd?.());
    expect(done).toHaveBeenCalledWith({ correct: 2, total: 2, answered: 2 });
  });
  it("montagem precisa estar confirmada antes de falar e montagem errada perde ponto", async () => {
    mocks.capture.mockResolvedValue(["Hello"]);
    const done = vi.fn();
    render(
      <AssessmentRound
        activities={[{ ...activity, kind: "build", tokens: ["Hello", "Goodbye"] }]}
        locale="mz"
        onFinish={done}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Começar/ }));
    expect(mocks.capture).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Goodbye" }));
    await act(async () => fireEvent.click(screen.getByRole("button", { name: /Montado/ })));
    expect(done).toHaveBeenCalledWith({ correct: 0, total: 1, answered: 1 });
  });
  it("prazo de 12 segundos marca silêncio como erro e conclui a pergunta", async () => {
    vi.useFakeTimers();
    const done = vi.fn();
    render(<AssessmentRound activities={[activity]} locale="mz" onFinish={done} />);
    fireEvent.click(screen.getByRole("button", { name: /Começar/ }));
    act(() => handlers[0]?.onEnd?.());
    await act(async () => vi.advanceTimersByTime(12000));
    expect(done).toHaveBeenCalledWith({ correct: 0, total: 1, answered: 1 });
  });
});
