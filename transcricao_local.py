import json
import sys
import threading
import tempfile
import re
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from faster_whisper import WhisperModel

HOST = "127.0.0.1"
PORT = 8765
MODEL_NAME = "small"

# Evita erro de codificacao no Windows quando o programa roda oculto
# e a saida e redirecionada para arquivos de log.
try:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    if hasattr(sys.stderr, "reconfigure"):
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass


def log(texto: str) -> None:
    try:
        print(texto, flush=True)
    except UnicodeEncodeError:
        texto_seguro = (
            texto.encode("ascii", errors="replace")
            .decode("ascii", errors="replace")
        )
        print(texto_seguro, flush=True)


log("=" * 50)
log("ATENDE AI - TRANSCRICAO LOCAL")
log("=" * 50)
log(f"Carregando modelo Whisper: {MODEL_NAME}")

modelo = WhisperModel(
    MODEL_NAME,
    device="cpu",
    compute_type="int8",
)

log("Modelo carregado.")

bloqueio_transcricao = threading.Lock()


MAX_AUDIO_BYTES = 20 * 1024 * 1024
MAX_JSON_BYTES = 8 * 1024

EXTENSOES_AUDIO = {
    ".ogg", ".mp3", ".m4a",
    ".aac", ".amr", ".wav",
}


def validar_audio(caminho: str) -> Path:
    arquivo = Path(caminho)

    if not arquivo.is_absolute():
        raise ValueError("Caminho invalido.")

    if arquivo.is_symlink():
        raise ValueError("Arquivo nao permitido.")

    arquivo = arquivo.resolve(strict=True)
    diretorio = Path(tempfile.gettempdir()).resolve()

    if arquivo.parent != diretorio:
        raise ValueError("Diretorio nao permitido.")

    if not re.fullmatch(
        r"atende-ai-[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}",
        arquivo.stem,
    ):
        raise ValueError("Nome de arquivo invalido.")

    if arquivo.suffix.lower() not in EXTENSOES_AUDIO:
        raise ValueError("Formato nao permitido.")

    if not arquivo.is_file():
        raise ValueError("Arquivo invalido.")

    tamanho = arquivo.stat().st_size

    if tamanho <= 0 or tamanho > MAX_AUDIO_BYTES:
        raise ValueError("Tamanho de audio invalido.")

    return arquivo


class AtendeAIHandler(BaseHTTPRequestHandler):
    server_version = "AtendeAIWhisper/1.0"

    def log_message(self, format, *args):
        # Evita o log padrao do servidor poluir o terminal.
        return

    def enviar_json(self, status: int, dados: dict) -> None:
        corpo = json.dumps(
            dados,
            ensure_ascii=False,
        ).encode("utf-8")

        self.send_response(status)
        self.send_header(
            "Content-Type",
            "application/json; charset=utf-8",
        )
        self.send_header(
            "Content-Length",
            str(len(corpo)),
        )
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        if self.path in ("/", "/health"):
            self.enviar_json(
                200,
                {
                    "sucesso": True,
                    "servico": "Atende AI - Whisper local",
                    "modelo": MODEL_NAME,
                    "status": "online",
                },
            )
            return

        self.enviar_json(
            404,
            {
                "sucesso": False,
                "erro": "Rota nao encontrada.",
            },
        )

    def do_POST(self):
        if self.path != "/transcribe":
            self.enviar_json(
                404,
                {
                    "sucesso": False,
                    "erro": "Rota nao encontrada.",
                },
            )
            return

        try:
            tamanho = int(
                self.headers.get(
                    "Content-Length",
                    "0",
                )
            )

            if tamanho <= 0 or tamanho > MAX_JSON_BYTES:
                self.enviar_json(
                    400,
                    {
                        "sucesso": False,
                        "erro": "Tamanho da requisicao invalido.",
                    },
                )
                return

            corpo = self.rfile.read(tamanho)

            try:
                dados = json.loads(
                    corpo.decode("utf-8")
                )
            except Exception:
                self.enviar_json(
                    400,
                    {
                        "sucesso": False,
                        "erro": "JSON invalido.",
                    },
                )
                return

            caminho = str(
                dados.get("path", "")
            ).strip()

            if not caminho:
                self.enviar_json(
                    400,
                    {
                        "sucesso": False,
                        "erro": "Informe o caminho do arquivo em 'path'.",
                    },
                )
                return

            try:
                caminho = str(validar_audio(caminho))
            except (ValueError, OSError):
                self.enviar_json(
                    400,
                    {
                        "sucesso": False,
                        "erro": "Arquivo de audio invalido ou nao permitido.",
                    },
                )
                return


            log("-" * 50)
            log("Processando audio autorizado.")

            with bloqueio_transcricao:
                segmentos, info = modelo.transcribe(
                    caminho,
                    language="pt",
                    beam_size=3,
                    vad_filter=True,
                    condition_on_previous_text=False,
                )

                partes = []

                for segmento in segmentos:
                    texto = (
                        segmento.text or ""
                    ).strip()

                    if texto:
                        partes.append(texto)

                transcricao = " ".join(
                    partes
                ).strip()

            if not transcricao:
                self.enviar_json(
                    422,
                    {
                        "sucesso": False,
                        "erro": "Nenhuma fala foi identificada no audio.",
                    },
                )
                return

            log("Transcricao concluida.")

            log("-" * 50)

            probabilidade_idioma = getattr(
                info,
                "language_probability",
                None,
            )

            idioma = getattr(
                info,
                "language",
                "pt",
            )

            self.enviar_json(
                200,
                {
                    "sucesso": True,
                    "transcricao": transcricao,
                    "idioma": idioma,
                    "probabilidade_idioma": probabilidade_idioma,
                },
            )

        except Exception:
            log(
                "Falha interna na transcricao."
            )

            self.enviar_json(
                500,
                {
                    "sucesso": False,
                    "erro": "Falha interna na transcricao.",
                },
            )


def iniciar_servidor():
    servidor = ThreadingHTTPServer(
        (HOST, PORT),
        AtendeAIHandler,
    )

    log(
        f"Servico disponivel em http://{HOST}:{PORT}"
    )
    log(
        "Deixe este processo em execucao enquanto usar o Atende AI."
    )

    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        log("Encerrando servico...")
    finally:
        servidor.server_close()


if __name__ == "__main__":
    iniciar_servidor()
