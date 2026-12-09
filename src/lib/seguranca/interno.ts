import {
  createHash,
  timingSafeEqual,
} from "node:crypto";

export function validarTokenInterno(
  recebido: string | null,
  esperado: string | undefined
): boolean {
  if (
    !recebido ||
    !esperado ||
    esperado.length < 32 ||
    recebido.length !== esperado.length
  ) {
    return false;
  }

  const hashRecebido = createHash("sha256")
    .update(recebido)
    .digest();

  const hashEsperado = createHash("sha256")
    .update(esperado)
    .digest();

  return timingSafeEqual(
    hashRecebido,
    hashEsperado
  );
}