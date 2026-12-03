import type { AIProvider } from "./types.js";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";
  isConfigured(): boolean { return Boolean(process.env.OPENAI_API_KEY); }
  async generate(prompt: string): Promise<string> {
    const key = process.env.OPENAI_API_KEY;
    if (!key) throw new Error("OPENAI_API_KEY n'est pas configurée.");
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", input: prompt })
    });
    if (!response.ok) throw new Error(`OpenAI API ${response.status}: ${await response.text()}`);
    const data = await response.json() as { output_text?: string };
    if (!data.output_text) throw new Error("Réponse OpenAI vide ou format inattendu.");
    return data.output_text;
  }
}
