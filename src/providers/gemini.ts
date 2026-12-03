import type { AIProvider } from "./types.js";

export class GeminiProvider implements AIProvider {
  readonly name = "gemini";
  isConfigured(): boolean { return Boolean(process.env.GEMINI_API_KEY); }
  async generate(prompt: string): Promise<string> {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("GEMINI_API_KEY n'est pas configurée.");
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!response.ok) throw new Error(`Gemini API ${response.status}: ${await response.text()}`);
    const data = await response.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const result = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    if (!result) throw new Error("Réponse Gemini vide ou format inattendu.");
    return result;
  }
}
