import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

const endpoint = process.env.MCP_URL || "http://127.0.0.1:3000/mcp";
const expectedTools = [
  "analyze_request",
  "list_providers",
  "generate_project_scaffold",
  "generate_architecture_with_ai",
  "run_project_checks"
];

const client = new Client({
  name: "lpelia-ai-smoke-test",
  version: "0.1.0"
});

const transport = new StreamableHTTPClientTransport(new URL(endpoint));

try {
  console.log(`Connexion au serveur MCP : ${endpoint}`);
  await client.connect(transport);

  const listed = await client.listTools();
  const available = listed.tools.map((tool) => tool.name);
  console.log("Outils détectés :", available.join(", "));

  const missing = expectedTools.filter((name) => !available.includes(name));
  if (missing.length > 0) {
    throw new Error(`Outils MCP manquants : ${missing.join(", ")}`);
  }
  console.log("OK : les 5 outils MCP sont exposés.");

  const analysis = await client.callTool({
    name: "analyze_request",
    arguments: {
      description: "Créer une application web avec authentification et base de données",
      targets: ["web"]
    }
  });
  if (analysis.isError) {
    throw new Error("analyze_request a renvoyé une erreur.");
  }
  console.log("OK : analyze_request répond.");

  const providers = await client.callTool({
    name: "list_providers",
    arguments: {}
  });
  if (providers.isError) {
    throw new Error("list_providers a renvoyé une erreur.");
  }
  console.log("OK : list_providers répond.");
  console.log("\nVALIDATION MCP RÉUSSIE : découverte et appels des outils testés.");
} catch (error) {
  console.error("\nÉCHEC DU TEST MCP :");
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await client.close().catch(() => undefined);
}
