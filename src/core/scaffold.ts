import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";
import type { Target } from "./analyze.js";

const safeName = (value: string) => {
  const name = value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 48);
  if (!name) throw new Error("Nom de projet invalide.");
  return name;
};

export async function generateScaffold(workspace: string, projectName: string, targets: Target[]): Promise<string[]> {
  const root = path.resolve(workspace);
  const name = safeName(projectName);
  const projectDir = path.resolve(root, name);
  if (!projectDir.startsWith(root + path.sep)) throw new Error("Chemin de projet interdit.");
  await mkdir(projectDir, { recursive: false });
  const files: Record<string, string> = {
    "README.md": `# ${name}\n\nSquelette initial généré par LPELIA AI.\n\nCibles : ${targets.join(", ")}.\n\nCe projet est un point de départ, pas une application finalisée.\n`,
    "PROJECT_SPEC.json": JSON.stringify({ name, targets, createdBy: "LPELIA AI", status: "scaffold" }, null, 2)
  };
  if (targets.includes("web")) files["web/README.md"] = "# Web\nPoint de départ du client web.\n";
  if (targets.includes("android")) files["android/README.md"] = "# Android\nChoisir la stack Android avant implémentation.\n";
  if (targets.includes("desktop")) files["desktop/README.md"] = "# Desktop\nChoisir la stack desktop avant implémentation.\n";
  const created: string[] = [];
  for (const [relative, content] of Object.entries(files)) {
    const destination = path.resolve(projectDir, relative);
    if (!destination.startsWith(projectDir + path.sep)) throw new Error("Chemin de fichier interdit.");
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, content, { flag: "wx", encoding: "utf8" });
    created.push(path.relative(root, destination));
  }
  return created;
}
