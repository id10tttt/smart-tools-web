# Smart Tools 内部设备 API

第一阶段提供设备建档、快照、已完成质检、批量上报和内部历史查询。协议背景见 [设备服务设计](../DEVICE_DATA_DESIGN.md)。本服务不连接 ERP，现有网站和采集端仍使用原地址。

## 启动

在 backend 目录使用 Python 3.12 和独立 PostgreSQL 数据库。通过运行环境注入配置，避免将真实令牌和连接信息写入仓库。

| 环境变量 | 内容 |
| --- | --- |
| DATABASE_URL | SQLAlchemy 异步地址，使用 postgresql+asyncpg 驱动 |
| SMART_TOKENS | JSON 对象，键为稳定的来源名称，值为互不相同的随机令牌，每个至少 32 个字符。保留 reader 作为内部读取角色 |
| SMART_CATALOG | 可选的版本化商品字典 JSON。缺省时仅保存原始机型、颜色代码和容量，映射状态为 unmapped |

服务启动不会自动建表。数据库结构由项目既有流程按 [SQLModel 模型](app/models/) 单独处理。配置与数据库就绪后，在隔离 Python 环境运行：

```sh
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

本机访问 [/docs](http://127.0.0.1:8000/docs) 查看请求结构。内部调用使用 Authorization 请求头和 Bearer 令牌。reader 可以读取全库授权业务数据，包括原始质检明细，仅适合受信任的内部服务。其他令牌只能提交与自身来源一致的事件。当前未实现多租户隔离或公开报告权限，不要直接对公网开放。

### 商品字典示例

```json
{
  "version": "example-1",
  "models": {
    "demo": {
      "marketing_name": "Demo",
      "colors": {"1": "Black"},
      "storage": {
        "128000000000": {
          "sku": "DEMO 128",
          "storage_label": "128 GB",
          "product_name": "Demo 128 GB"
        }
      }
    }
  }
}
```

键依次对应 ProductType、原始颜色代码和 TotalDiskCapacity 字节数。字典加载于启动时，当前主档在下一次实际读取时按新字典重新计算。历史快照保留原映射。未接入生产商品字典。

## 代码结构

- `app/main.py` 管理应用生命周期和异常处理，`app/api/main.py` 注册业务路由。
- `app/api/routes/` 按设备、采集和质检划分接口，`app/api/deps.py` 提供会话与读写身份依赖。
- `app/core/` 使用 pydantic-settings 加载环境配置，维护异步连接池和令牌校验。
- `app/models/` 按业务实体组织 SQLModel 表和请求模型，`app/services/` 处理设备识别、合并、批量写入与查询。

## 接入约定

- 设计稿 4.1 和 4.2 的 JSON 分别提交到 POST /api/v1/device-snapshots 和 POST /api/v1/inspections。双卡设备支持任一 IMEI 反查。默认厂商和类别为 Apple 与 iPhone，其他设备需在读取和查询时一致提供 Manufacturer、DeviceClass 或查询字段 manufacturer、device_class。
- 请求携带 Content-Length，每次最多 2 MiB。写入路径追加 /batch 后直接提交由 1 至 100 个对象组成的数组，按原顺序读取 items 中每项的 status。整个事务失败时不确认任何成功项。重试保留原来源、event_id 和内容。
- 质检使用稳定 inspection_id。引用已有采集需同时提交 snapshot_source 和 snapshot_event_id，尚未到达时标记 pending_snapshot。若无引用且有独立 content，则同事务生成专属快照，时间取质检完成时间。完成质检与项目通过分开记录，未明确结论归入 unknown。
- 仅上传允许归档的业务字段。发送端应剔除 Wi-Fi、认证凭据和原始系统日志，接口拒绝已知敏感键。不要在自由文本中包含敏感内容。
- POST /api/v1/devices/resolve 接收单个标识对象，POST /api/v1/devices/batch-query 接收对象数组。未命中返回 null。GET /api/v1/devices/{uuid}?sources=true 可查看字段来源。历史列表通过 limit 和上一次的 next_cursor 翻页，将其作为 cursor 参数传回。
- 成功写入返回 201，重放返回 200，冲突返回 409。数据库暂不可用时按同一事件重试。写入事务会保存 outbox 事件，第一阶段未启动消费者。Redis、Celery、统计明细拆分、部件变化、公开报告和 ERP 同步留待后续阶段。

## 验证

在隔离环境中设置 SMART_TEST_DATABASE_URL 指向专用的 PostgreSQL 测试库，库名必须以 _test 结尾。测试只在该库创建缺失的模型表，保留随机标识的测试数据。推荐使用一次性数据库。

```sh
python -m pip install -r requirements-test.txt
python -m unittest discover -s app/tests -v
```

测试通过 ASGI 请求调用真实接口并读写 PostgreSQL，覆盖重复与乱序上报、跨设备冲突、历史关联、主档映射和授权。上线前仍需使用脱敏客户端样本确认契约，并按真实并发和报文大小压测。
