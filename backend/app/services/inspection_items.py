"""质检汇总与异步明细使用同一套项目解释规则。"""

from collections import Counter


def defect_ids(values: list) -> list[int]:
    """兼容缺陷编号数组和 iOS 的编号名称对象数组。"""
    ids = set()
    if not isinstance(values, list):
        return []
    for entry in values:
        value = entry.get("id") if isinstance(entry, dict) else entry
        if type(value) is int and 0 < value < 2**63:
            ids.add(value)
    return sorted(ids)


def item_rows(report: dict):
    """将检测与外观分开编号，保留未检查、未知、跳过三种语义。"""
    tests = report.get("tests", {})
    grading = report.get("grading_items", [])
    entries = [("function", key, item) for key, item in tests.items()]
    entries.extend(("appearance", str(item.get("key") or index), item)
                   for index, item in enumerate(grading))
    used = set()
    for sequence, (kind, key, item) in enumerate(entries):
        while (kind, key) in used:
            key = f"{key}#{sequence}"
        used.add((kind, key))
        status = item.get("status")
        if status == "skip":
            status = "skipped"
        if status not in ("pass", "fail", "skipped", "pending"):
            status = "unknown"
        inspected = item.get("inspected")
        if inspected is False:
            status = "pending"
        yield {
            "item_type": kind, "item_key": key, "sequence": sequence,
            "title": str(item.get("title") or item.get("name") or key),
            "status": status, "inspected": inspected if isinstance(inspected, bool) else None,
            "defect_ids": defect_ids(item.get("defect_ids", [])),
            "remark": str(item.get("remark") or ""), "details": item,
        }


def summarize(report: dict) -> tuple[dict, list[int]]:
    """汇总整份质检和项目中的缺陷，不能从无缺陷推断通过。"""
    counts = Counter()
    ids = set(defect_ids(report.get("defect_ids", [])))
    for item in item_rows(report):
        counts[item["status"]] += 1
        ids.update(item["defect_ids"])
    return dict(counts), sorted(ids)
