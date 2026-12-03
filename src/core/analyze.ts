export type Target = "web" | "android" | "desktop";

const FEATURE_HINTS: Array<{ name: string; terms: string[] }> = [
  { name: "authentication", terms: ["authentication", "authentification", "connexion", "login"] },
  { name: "dashboard", terms: ["dashboard", "tableau de bord"] },
  { name: "database", terms: ["database", "base de données"] },
  { name: "payments", terms: ["payments", "paiement", "paiements"] },
  { name: "notifications", terms: ["notifications", "notification"] },
  { name: "offline", terms: ["offline", "hors ligne"] },
  { name: "admin", terms: ["admin", "administration"] },
  { name: "api", terms: ["api"] },
  { name: "analytics", terms: ["analytics", "analytique", "statistiques"] }
];

export function analyzeRequest(description: string, targets: Target[] = ["web"]): {
  description: string; targets: Target[]; features: string[]; questions: string[];
} {
  const clean = description.trim();
  if (clean.length < 10) throw new Error("La description doit contenir au moins 10 caractères.");
  if (!targets.length || targets.some(t => !["web", "android", "desktop"].includes(t))) {
    throw new Error("Cibles invalides : choisissez web, android et/ou desktop.");
  }
  const lower = clean.toLocaleLowerCase("fr");
  const features = FEATURE_HINTS.filter(({ terms }) => terms.some(term => lower.includes(term))).map(({ name }) => name);
  const questions: string[] = [];
  if (!features.includes("authentication")) questions.push("Faut-il une authentification et des rôles ?");
  if (!features.includes("database")) questions.push("Quelles données doivent être enregistrées ?");
  if (targets.includes("android")) questions.push("Android natif, Flutter ou application web installable ?");
  return { description: clean, targets, features, questions };
}
