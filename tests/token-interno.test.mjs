import test from "node:test";
import assert from "node:assert/strict";

import {
  validarTokenInterno,
} from "../src/lib/seguranca/interno.ts";

const token = "token-ficticio-de-teste-" + "a".repeat(40);

test("Token interno valido", () => {
  assert.equal(validarTokenInterno(token, token), true);
});

test("Token interno ausente", () => {
  assert.equal(validarTokenInterno(null, token), false);
});

test("Token interno vazio", () => {
  assert.equal(validarTokenInterno("", token), false);
});

test("Segredo interno ausente", () => {
  assert.equal(validarTokenInterno(token, undefined), false);
});

test("Token incorreto", () => {
  assert.equal(
    validarTokenInterno("x".repeat(token.length), token),
    false
  );
});

test("Token com tamanho diferente", () => {
  assert.equal(
    validarTokenInterno(token + "x", token),
    false
  );
});

test("Segredo insuficientemente longo", () => {
  assert.equal(
    validarTokenInterno("123456", "123456"),
    false
  );
});

test("Token parcialmente modificado", () => {
  assert.equal(
    validarTokenInterno(token.slice(0, -1) + "b", token),
    false
  );
});