# RSA 密钥目录

本目录通过 `backend/docker-compose.yml` 只读挂载到 API 容器的 `/service/certs`，命名与口令保护方式与 ERP 保持一致。

## 一键生成密钥对

```sh
cd backend/certs
./generate_keys.sh
```

- 默认生成 `private_key.pem` 和 `public_key.pem`（2048 位 RSA，受 `.gitignore` 保护，不会提交到 Git）。
- 若在环境变量或 `backend/.env` 中配置了 `RSA_ENCRYPT_PWD`，脚本会自动使用该口令对 `private_key.pem` 进行 AES-256 加密保护，FastAPI 启动时也会自动使用同一口令解密加载。
- 已有密钥时默认不覆盖；如需轮换，请执行 `./generate_keys.sh --force`。
- API 对外通过 `GET /api/v1/utils/rsa/public` 下发同一公钥。
