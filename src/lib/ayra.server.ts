import { GatewayError, streamResponse } from "@lovable.dev/ai-gateway";

import { appBrief } from "./sec/brief";

export type AyraTurn = { who: "you" | "ayra"; text: string };
export type AyraAnswer = { text: string; error?: string };

const RULES = `You are AYRA, the AI security chief inside the AYRA Cyber Security app by Software Vala.
Explain security findings to a business owner who is not technical.
Use only the app information below. If the answer is not in it, say you cannot see that in the app yet.
Never invent assets, people, numbers or findings.
For a finding, say in this order: what it means, why it matters, and the next step.
Write plain text in short sentences, at most 120 words, with no markdown symbols.
The records are example records in a design preview; say so only if asked whether they are real.`;

export async function askAyra(
  question: string,
  history: AyraTurn[],
  moduleId?: string,
  pageId?: string,
): Promise<AyraAnswer> {
  try {
    const stream = await streamResponse({
      model: "openai/gpt-6-astra",
      instructions: `${RULES}\n\nAPP INFORMATION\n${appBrief(moduleId, pageId)}`,
      input: [
        ...history.map((t) =>
          t.who === "you"
            ? { role: "user" as const, content: t.text }
            : { role: "assistant" as const, content: t.text },
        ),
        { role: "user" as const, content: question },
      ],
    });
    let text = "";
    let done = false;
    for await (const event of stream) {
      if (event.type === "response.output_text.delta") text += event.delta;
      if (event.type === "response.completed") done = true;
    }
    if (!done || !text.trim()) {
      return { text: "", error: "I could not finish that answer. Please ask again." };
    }
    return { text: text.trim() };
  } catch (err) {
    if (!(err instanceof GatewayError)) throw err;
    console.error("AYRA answer failed", err.code, err.httpStatus, err.ids);
    if (err.remote?.code === "content_filter") {
      return {
        text: "",
        error: "I cannot answer that one. Try asking about a finding in the app.",
      };
    }
    if (err.code === "payment_required") {
      return {
        text: "",
        error: "The AI credits for this workspace have run out, so I cannot answer right now.",
      };
    }
    if (err.code === "rate_limited") {
      return {
        text: "",
        error: "I am answering too many questions at once. Please ask again in a moment.",
      };
    }
    return { text: "", error: "I could not reach the AI service. Your question was not answered." };
  }
}
