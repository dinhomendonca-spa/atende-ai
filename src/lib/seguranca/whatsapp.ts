import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

export function validarAssinaturaWhatsApp(
  corpo: Uint8Array,
  assinatura: string | null,
  segredo: string
): boolean {
  if (
    !segredo ||
    !segredo.trim() ||
    !assinatura
  ) {
    return false;
  }

  if (!/^sha256=[a-fA-F0-9]{64}$/.test(assinatura)) {
    return false;
  }

  const assinaturaRecebida = Buffer.from(
    assinatura.slice(7),
    "hex"
  );

  const assinaturaEsperada = createHmac(
    "sha256",
    segredo
  )
    .update(corpo)
    .digest();

  if (
    assinaturaRecebida.length !==
    assinaturaEsperada.length
  ) {
    return false;
  }

  return timingSafeEqual(
    assinaturaRecebida,
    assinaturaEsperada
  );
}