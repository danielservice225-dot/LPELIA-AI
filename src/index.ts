import "dotenv/config";
import path from "node:path";
import { mkdir, access } from "node:fs/promises";
import { createServer } from "node:http";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { analyzeRequest } from "./core/analyze.js";
import { generateScaffold } from "./core/scaffold.js";
import { OpenAIProvider } from "./providers/openai.js";
import { GeminiProvider } from "./providers/gemini.js";
import { HybridProvider } from "./providers/hybrid.js";

const openai = new OpenAIProvider();
const gemini = new GeminiProvider();
const hybrid = new HybridProvider([openai, gemini]);
const workspace = path.resolve(process.env.WORKSPACE_DIR || "./workspace");
await mkdir(workspace, { recursive: true });

function createMcpServer() {
  const server = new McpServer({ name: "lpelia-ai", version: "0.1.0" });

  server.registerTool("analyze_request", {
    title: "Analyser une demande",
    description: "Analyse une description d'application et produit un brief initial.",
    inputSchema: { description: z.string().min(10), targets: z.array(z.enum(["web", "android", "desktop"])).min(1).default(["web"]) }
  }, async ({ description, targets }) => ({
    content: [{ type: "text", text: JSON.stringify(analyzeRequest(description, targets), null, 2) }]
  }));

  server.registerTool("list_providers", {
    title: "Lister les fournisseurs IA",
    description: "Indique quels fournisseurs IA sont configurés, sans révéler les clés.",
    inputSchema: {}
  }, async () => ({ content: [{ type: "text", text: JSON.stringify([
    { name: openai.name, configured: openai.isConfigured() },
    { name: gemini.name, configured: gemini.isConfigured() },
    { name: hybrid.name, configured: hybrid.isConfigured() }
  ], null, 2) }] }));

  server.registerTool("generate_project_scaffold", {
    title: "Créer un squelette de projet",
    description: "Crée des fichiers de départ dans le workspace local sans écraser de fichiers.",
    inputSchema: { projectName: z.string().min(1), targets: z.array(z.enum(["web", "android", "desktop"])).min(1) }
  }, async ({ projectName, targets }) => {
    const files = await generateScaffold(workspace, projectName, targets);
    return { content: [{ type: "text", text: JSON.stringify({ workspace, files }, null, 2) }] };
  });

  server.registerTool("generate_architecture_with_ai", {
    title: "Proposer une architecture IA",
    description: "Génère une proposition d'architecture via OpenAI puis Gemini.",
    inputSchema: { description: z.string().min(10), targets: z.array(z.enum(["web", "android", "desktop"])).min(1) }
  }, async ({ description, targets }) => {
    const brief = analyzeRequest(description, targets);
    const result = await hybrid.generate("Tu es architecte logiciel. Propose une architecture pragmatique, les composants, les risques et les étapes de validation. N'affirme pas que le code existe. Réponds en français.\n" + JSON.stringify(brief));
    return { content: [{ type: "text", text: result }] };
  });

  server.registerTool("run_project_checks", {
    title: "Vérifier un projet",
    description: "Vérifie la présence de fichiers essentiels sans exécuter le code.",
    inputSchema: { projectName: z.string().min(1) }
  }, async ({ projectName }) => {
    const folder = path.resolve(workspace, projectName);
    if (!folder.startsWith(workspace + path.sep)) throw new Error("Chemin interdit.");
    const checks = await Promise.all(["README.md", "PROJECT_SPEC.json"].map(async file => {
      try { await access(path.join(folder, file)); return { file, exists: true }; }
      catch { return { file, exists: false }; }
    }));
    return { content: [{ type: "text", text: JSON.stringify({ projectName, checks, passed: checks.every(c => c.exists), note: "Contrôle structurel uniquement ; aucun code exécuté." }, null, 2) }] };
  });

  return server;
}

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT || 3000);
const httpServer = createServer(async (req, res) => {
  if (req.url === "/health" && req.method === "GET") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ status: "ok", service: "lpelia-ai", version: "0.1.0" }));
    return;
  }
  if (req.url?.startsWith("/mcp")) {
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
    const server = createMcpServer();
    res.on("close", () => { void transport.close(); void server.close(); });
    try { await server.connect(transport); await transport.handleRequest(req, res); }
    catch (error) {
      if (!res.headersSent) { res.writeHead(500); res.end(String(error)); }
    }
    return;
  }
  res.writeHead(404); res.end("Not found");
});

httpServer.listen(port, host, () => {
  console.log(`LPELIA AI MCP listening on http://${host}:${port}/mcp`);
  console.log(`Health: http://${host}:${port}/health`);
});
