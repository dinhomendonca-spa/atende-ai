import test from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

import {
  validarAssinaturaWhatsApp,
} from "../src/lib/seguranca/whatsapp.ts";

const segredo = "segredo-ficticio-exclusivo-para-testes";

const corpo = Buffer.from(
  JSON.stringify({
    object: "whatsapp_business_account",
    entry: [],
  })
);

function assinar(
  dados = corpo,
  chave = segredo
) {
  return "sha256=" +
    createHmac("sha256", chave)
      .update(dados)
      .digest("hex");
}

test("01 - aceita assinatura valida", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinar(), segredo),
    true
  );
});

test("02 - rejeita assinatura ausente", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, null, segredo),
    false
  );
});

test("03 - rejeita assinatura vazia", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, "", segredo),
    false
  );
});

test("04 - rejeita segredo vazio", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinar(), ""),
    false
  );
});

test("05 - rejeita segredo composto por espacos", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinar(), "   "),
    false
  );
});

test("06 - rejeita segredo incorreto", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinar(), "outro-segredo"),
    false
  );
});

test("07 - rejeita corpo modificado", () => {
  const alterado = Buffer.from('{"entry":[1]}');

  assert.equal(
    validarAssinaturaWhatsApp(alterado, assinar(), segredo),
    false
  );
});

test("08 - rejeita prefixo incorreto", () => {
  const assinatura = assinar().replace("sha256=", "sha1=");

  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinatura, segredo),
    false
  );
});

test("09 - rejeita assinatura curta", () => {
  assert.equal(
    validarAssinaturaWhatsApp(corpo, "sha256=1234", segredo),
    false
  );
});

test("10 - rejeita caracteres nao hexadecimais", () => {
  assert.equal(
    validarAssinaturaWhatsApp(
      corpo,
      "sha256=" + "z".repeat(64),
      segredo
    ),
    false
  );
});

test("11 - rejeita assinatura longa", () => {
  assert.equal(
    validarAssinaturaWhatsApp(
      corpo,
      assinar() + "00",
      segredo
    ),
    false
  );
});

test("12 - rejeita assinatura com espacos", () => {
  assert.equal(
    validarAssinaturaWhatsApp(
      corpo,
      " " + assinar(),
      segredo
    ),
    false
  );
});

test("13 - aceita hexadecimal maiusculo", () => {
  const assinatura =
    "sha256=" + assinar().slice(7).toUpperCase();

  assert.equal(
    validarAssinaturaWhatsApp(corpo, assinatura, segredo),
    true
  );
});

test("14 - valida mensagens UTF-8 com acentos", () => {
  const dados = Buffer.from(
    "Mensagem com acentuação e caracteres especiais.",
    "utf8"
  );

  assert.equal(
    validarAssinaturaWhatsApp(dados, assinar(dados), segredo),
    true
  );
});

test("15 - rejeita alteracao de espacos no JSON original", () => {
  const original = Buffer.from('{"entry":[]}');
  const alterado = Buffer.from('{ "entry": [] }');

  assert.equal(
    validarAssinaturaWhatsApp(
      alterado,
      assinar(original),
      segredo
    ),
    false
  );
});