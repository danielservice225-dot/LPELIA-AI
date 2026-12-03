export interface AIProvider {
  readonly name: string;
  isConfigured(): boolean;
  generate(prompt: string): Promise<string>;
}
