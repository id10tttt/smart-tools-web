"""FastAPI 托管的 RSA 密钥对与全量 POST 密文解密工具（兼容 ERP PKCS#1 v1.5 分块加密与混合加密）。"""

import base64
import json
import logging
from pathlib import Path
from typing import Optional

from Crypto.Cipher import AES, PKCS1_v1_5
from Crypto.PublicKey import RSA

try:
    import orjson
except ImportError:  # pragma: no cover
    orjson = None  # type: ignore[assignment]

logger = logging.getLogger(__name__)
DEFAULT_SPLIT_SIZE = 128


class RsaDecryptionError(ValueError):
    """POST 密文缺失、格式不合法或私钥解密失败。"""


def encrypt_rsa_chunked(public_key_pem: str, plaintext: bytes, split_size: int = DEFAULT_SPLIT_SIZE) -> str:
    """使用 2048 位 RSA 公钥按 128 字节分块执行 PKCS#1 v1.5 加密，与前端及 ERP 保持完全兼容。"""
    key = RSA.import_key(public_key_pem)
    cipher = PKCS1_v1_5.new(key)
    chunks = []
    for offset in range(0, len(plaintext), split_size):
        chunks.append(cipher.encrypt(plaintext[offset : offset + split_size]))
    if not chunks:
        chunks.append(cipher.encrypt(b""))
    return base64.b64encode(b"".join(chunks)).decode("ascii")


def encrypt_hybrid_envelope(public_key_pem: str, plaintext: bytes) -> dict:
    """大报文混合加密：RSA 加密随机 AES-256-GCM 密钥，AES-GCM 加密正文。"""
    from Crypto.Random import get_random_bytes

    aes_key = get_random_bytes(32)
    iv = get_random_bytes(12)
    aes = AES.new(aes_key, AES.MODE_GCM, nonce=iv)
    ciphertext, tag = aes.encrypt_and_digest(plaintext)
    rsa_cipher = PKCS1_v1_5.new(RSA.import_key(public_key_pem))
    enc_key = rsa_cipher.encrypt(aes_key)
    return {
        "enc": "rsa-aes-gcm",
        "key": base64.b64encode(enc_key).decode("ascii"),
        "iv": base64.b64encode(iv).decode("ascii"),
        "data": base64.b64encode(ciphertext + tag).decode("ascii"),
    }


class RsaKeyManager:
    """加载或生成 FastAPI 自有 2048 位 RSA 密钥对，用于对外下发公钥并解密所有 POST 请求。"""

    def __init__(
        self,
        private_key_pem: Optional[str] = None,
        private_key_file: Optional[Path] = None,
        public_key_file: Optional[Path] = None,
        passphrase: Optional[str] = None,
    ):
        pwd = passphrase or None
        if private_key_file is not None and private_key_file.is_file():
            pem_text = private_key_file.read_text(encoding="utf-8")
            self._key = RSA.import_key(pem_text, passphrase=pwd)
        elif private_key_pem:
            pem_text = private_key_pem.replace("\\n", "\n")
            self._key = RSA.import_key(pem_text, passphrase=pwd)
        else:
            logger.warning(
                "未找到 RSA 私钥文件 (%s)，已自动生成临时 2048 位密钥对（生产环境请先执行 backend/certs/generate_keys.sh）",
                private_key_file or "未配置",
            )
            self._key = RSA.generate(2048)

        if self._key.size_in_bits() < 2048:
            raise ValueError("RSA 私钥长度不能低于 2048 位")
        self._block_size = self._key.size_in_bytes()
        derived_public = self._key.publickey().export_key("PEM").decode("ascii")
        if public_key_file is not None and public_key_file.is_file():
            file_pub_text = public_key_file.read_text(encoding="utf-8").strip()
            loaded_pub = RSA.import_key(file_pub_text).export_key("PEM").decode("ascii")
            if loaded_pub != derived_public:
                raise ValueError("RSA_PUBLIC_KEY_FILE 与 RSA_PRIVATE_KEY_FILE 不匹配")
            self._public_pem = file_pub_text
        else:
            self._public_pem = derived_public

    @property
    def public_key_pem(self) -> str:
        """返回标准 SubjectPublicKeyInfo PEM 格式公钥。"""
        return self._public_pem

    def decrypt_chunked(self, ciphertext_b64: str) -> bytes:
        """解密 256 字节分块拼接的 Base64 RSA PKCS#1 v1.5 密文。"""
        if not isinstance(ciphertext_b64, str) or not ciphertext_b64.strip():
            raise RsaDecryptionError("密文不能为空")
        try:
            raw = base64.b64decode(ciphertext_b64.strip(), validate=True)
        except Exception as error:
            raise RsaDecryptionError("密文 Base64 编码无效") from error
        if not raw or len(raw) % self._block_size != 0:
            raise RsaDecryptionError("密文块长度无效")

        cipher = PKCS1_v1_5.new(self._key)
        sentinel = object()
        parts = []
        for offset in range(0, len(raw), self._block_size):
            block = raw[offset : offset + self._block_size]
            plain = cipher.decrypt(block, sentinel)
            if plain is sentinel:
                raise RsaDecryptionError("RSA 解密失败")
            parts.append(plain)
        return b"".join(parts)

    def decrypt_hybrid(self, key_b64: str, iv_b64: str, data_b64: str) -> bytes:
        """解密 RSA + AES-256-GCM 混合加密报文。"""
        try:
            enc_key = base64.b64decode(key_b64, validate=True)
            iv = base64.b64decode(iv_b64, validate=True)
            payload = base64.b64decode(data_b64, validate=True)
        except Exception as error:
            raise RsaDecryptionError("混合加密编码无效") from error
        if len(iv) != 12 or len(payload) < 16 or len(enc_key) != self._block_size:
            raise RsaDecryptionError("混合加密参数长度无效")

        rsa_cipher = PKCS1_v1_5.new(self._key)
        sentinel = object()
        aes_key = rsa_cipher.decrypt(enc_key, sentinel)
        if aes_key is sentinel or len(aes_key) not in (16, 24, 32):
            raise RsaDecryptionError("会话密钥解密失败")

        ciphertext, tag = payload[:-16], payload[-16:]
        try:
            aes = AES.new(aes_key, AES.MODE_GCM, nonce=iv)
            return aes.decrypt_and_verify(ciphertext, tag)
        except Exception as error:
            raise RsaDecryptionError("AES-GCM 校验或解密失败") from error

    def decrypt_post_json(self, raw_body: bytes) -> bytes:
        """强制校验 POST 请求体为加密信封，拒绝任何明文 JSON。"""
        if not raw_body or not raw_body.strip():
            raise RsaDecryptionError("POST 请求必须使用 RSA 加密传输")
        try:
            envelope = orjson.loads(raw_body) if orjson is not None else json.loads(raw_body.decode("utf-8"))
        except Exception as error:
            raise RsaDecryptionError("POST 请求体格式无效") from error
        if not isinstance(envelope, dict):
            raise RsaDecryptionError("POST 请求必须使用加密信封")

        keys = set(envelope.keys())
        if keys == {"data"} and isinstance(envelope.get("data"), str):
            return self.decrypt_chunked(envelope["data"])
        if (
            keys == {"enc", "key", "iv", "data"}
            and envelope.get("enc") == "rsa-aes-gcm"
            and all(isinstance(envelope.get(k), str) for k in ("key", "iv", "data"))
        ):
            return self.decrypt_hybrid(envelope["key"], envelope["iv"], envelope["data"])
        raise RsaDecryptionError("禁止明文 POST 传输，请使用 RSA 加密信封")
