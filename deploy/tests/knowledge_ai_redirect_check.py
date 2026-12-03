"""Verify the production AI provider client never follows redirections to another HTTPS origin."""

import ipaddress
import os
import ssl
import sys
import tempfile
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from unittest.mock import patch
from urllib.request import HTTPSHandler

from cryptography import x509
from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.x509.oid import NameOID

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from knowledge.assistant import configured_adapter
from knowledge.protocol import Problem
from task_ai_app import OPENER


def test_contexts(temp):
    key = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name(
        [x509.NameAttribute(NameOID.COMMON_NAME, "Knowledge Studio loopback QA")]
    )
    current = datetime.now(UTC)
    certificate = (
        x509.CertificateBuilder()
        .subject_name(name)
        .issuer_name(name)
        .public_key(key.public_key())
        .serial_number(x509.random_serial_number())
        .not_valid_before(current - timedelta(minutes=5))
        .not_valid_after(current + timedelta(hours=1))
        .add_extension(
            x509.SubjectAlternativeName(
                [x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]
            ),
            critical=False,
        )
        .sign(key, hashes.SHA256())
    )
    cert_file, key_file = temp / "loopback.crt", temp / "loopback.key"
    cert_file.write_bytes(certificate.public_bytes(serialization.Encoding.PEM))
    key_file.write_bytes(
        key.private_bytes(
            serialization.Encoding.PEM,
            serialization.PrivateFormat.PKCS8,
            serialization.NoEncryption(),
        )
    )
    server = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    server.load_cert_chain(cert_file, key_file)
    return server, ssl.create_default_context(cafile=str(cert_file))


class Endpoint(BaseHTTPRequestHandler):
    def do_POST(self):
        self.rfile.read(int(self.headers.get("Content-Length", "0")))
        self.server.calls.append((self.command, self.headers.get("Authorization")))
        self.send_response(self.server.code)
        if self.server.destination:
            self.send_header("Location", self.server.destination)
        self.send_header("Content-Length", "0")
        self.end_headers()

    do_GET = do_POST

    def log_message(self, *_args):
        pass


@contextmanager
def local_https(context):
    with ThreadingHTTPServer(("127.0.0.1", 0), Endpoint) as server:
        server.socket = context.wrap_socket(server.socket, server_side=True)
        server.calls = []
        server.code = 200
        server.destination = None
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield server
        finally:
            server.shutdown()
            worker.join()


def main():
    with tempfile.TemporaryDirectory(prefix="knowledge-https-") as temp:
        server_tls, client_tls = test_contexts(Path(temp))
        with local_https(server_tls) as provider, local_https(server_tls) as other:
            provider.destination = (
                f"https://127.0.0.1:{other.server_port}/different-origin"
            )
            configuration = {
                "KNOWLEDGE_AI_ENABLED": "1",
                "KNOWLEDGE_AI_MODEL": "local-fixture",
                "KNOWLEDGE_AI_URL": f"https://127.0.0.1:{provider.server_port}/selected-provider",
                "KNOWLEDGE_AI_KEY": "synthetic-redirect-fixture",
                "NO_PROXY": "127.0.0.1",
            }
            fixture = {
                "mode": "block",
                "instruction": "解释虚构样本",
                "componentType": "markdown",
                "confirmExternal": True,
            }
            tls_handler = next(
                h for h in OPENER.handlers if isinstance(h, HTTPSHandler)
            )
            with (
                patch.dict(os.environ, configuration),
                patch.object(tls_handler, "_context", client_tls),
            ):
                service = configured_adapter()
                for status in (301, 302, 303, 307, 308):
                    provider.code = status
                    try:
                        service.generate("qa", fixture, set())
                    except Problem as error:
                        assert (
                            error.status == 502
                            and error.detail["code"] == "ai_unavailable"
                        )
                    else:
                        raise AssertionError(
                            f"Unexpected success for redirect {status}"
                        )
            assert provider.calls == [("POST", "Bearer synthetic-redirect-fixture")] * 5
            assert other.calls == [], "Unexpected cross-origin connection"
            print(
                "HTTPS 301/302/303/307/308 rejected; configured endpoint received 5 synthetic requests, second origin received 0."
            )


if __name__ == "__main__":
    main()
