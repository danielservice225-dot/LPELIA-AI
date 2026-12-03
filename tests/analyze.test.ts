import test from "node:test";
import assert from "node:assert/strict";
import { analyzeRequest } from "../src/core/analyze.js";

test("analyse les fonctionnalités en français et les cibles", () => {
  const result = analyzeRequest("Créer une application avec authentification, tableau de bord et base de données", ["web", "android"]);
  assert.deepEqual(result.targets, ["web", "android"]);
  assert.ok(result.features.includes("authentication"));
  assert.ok(result.features.includes("dashboard"));
  assert.ok(result.features.includes("database"));
});

test("refuse une description trop courte", () => {
  assert.throws(() => analyzeRequest("trop court"), /10 caractères/);
});

test("refuse une cible inconnue", () => {
  assert.throws(() => analyzeRequest("Une application suffisamment décrite", ["web", "ios"] as never));
});
