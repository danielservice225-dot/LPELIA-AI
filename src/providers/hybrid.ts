import type { AIProvider } from "./types.js";

export class HybridProvider implements AIProvider {
  readonly name = "hybrid";
  constructor(private readonly providers: AIProvider[]) {}
  isConfigured(): boolean { return this.providers.some(p => p.isConfigured()); }
  async generate(prompt: string): Promise<string> {
    const configured = this.providers.filter(p => p.isConfigured());
    if (!configured.length) throw new Error("Aucun fournisseur IA configuré. Ajoutez OPENAI_API_KEY ou GEMINI_API_KEY.");
    const errors: string[] = [];
    for (const provider of configured) {
      try { return await provider.generate(prompt); }
      catch (error) { errors.push(`${provider.name}: ${error instanceof Error ? error.message : String(error)}`); }
    }
    throw new Error(`Tous les fournisseurs IA ont échoué. ${errors.join(" | ")}`);
  }
}
