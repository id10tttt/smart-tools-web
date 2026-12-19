"""将现有 OMS 离线字典转换为本地只读索引。"""

import hashlib
import json

from app.models.device import Catalog


def load_catalog(data: dict) -> dict:
    """兼容本地配置及 ERP 的版本化导出，校验内容摘要与映射冲突。"""
    if data.get("state") == "success":
        data = data["data"]
    if isinstance(data.get("models"), dict):
        return Catalog.model_validate(data).model_dump()
    if data.get("schema_version") != 1:
        raise ValueError("不支持的商品字典版本")
    payload = {key: data[key] for key in ("schema_version", "models", "products", "colors")}
    raw = json.dumps(payload, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    if hashlib.sha256(raw.encode()).hexdigest() != data["version"]:
        raise ValueError("商品字典摘要不匹配")
    models = {}
    for row in data["models"]:
        model = models.setdefault(row["device_sku"], {"colors": {}, "storage": {}})
        if name := row.get("marketing_name"):
            if model.setdefault("marketing_name", name) != name:
                raise ValueError("机型名称冲突")
    for row in data["products"]:
        capacity = str(row["storage"]).strip()
        if not capacity.isdecimal():
            raise ValueError("容量必须为原始字节数")
        product = {k: row.get(k) for k in ("sku", "default_code", "product_name", "storage_label")}
        if models[row["device_sku"]]["storage"].setdefault(capacity, product) != product:
            raise ValueError("容量映射冲突")
    for row in data["colors"]:
        code = row["color_code"].strip().casefold()
        if models[row["device_sku"]]["colors"].setdefault(code, row["color"]) != row["color"]:
            raise ValueError("颜色映射冲突")
    return Catalog(version=data["version"], models=models).model_dump()
