# Smart Tools 内部设备 API

第一阶段提供设备建档、快照、已完成质检、批量上报和内部历史查询。协议背景见 [设备服务设计](../DEVICE_DATA_DESIGN.md)。本服务不连接 ERP，现有网站和采集端仍使用原地址。

## 配置

在 `backend/` 目录操作。首次使用时从 [.env.example](.env.example) 创建本地配置。已有 `.env` 时仅对照模板补充字段，保留原有凭据。后端配置独立于前端根目录。

```sh
umask 077
cp -n .env.example .env
```

新建环境需填写 **POSTGRES_PASSWORD、DESKTOP_API_TOKEN、IOS_API_TOKEN、READER_API_TOKEN**。每个值单独执行一次 `openssl rand -hex 32` 生成，三个令牌至少 32 个字符、互不相同且不包含空白。不要将真实配置提交到仓库。系统环境变量优先于文件。

已有部署升级时，将旧 SMART_DB_PASSWORD 原值填入 POSTGRES_PASSWORD，将 SMART_TOKENS 中 desktop、ios、reader 的原值分别填入三个令牌变量，将 SMART_API_PORT 改为 API_PORT。使用已有 PostgreSQL 数据卷时沿用原用户名、数据库名和密码，修改环境变量不会重置数据库内的密码。原先直接设置 DATABASE_URL 或 REDIS_URL 的部署需要拆分连接参数。

| 环境变量 | 内容 |
| --- | --- |
| POSTGRES_SERVER、POSTGRES_PORT | Compose 默认为 db 和 5432 |
| POSTGRES_USER、POSTGRES_DB | 默认均为 smart |
| POSTGRES_PASSWORD | 数据库原始密码，应用统一组装 asyncpg 地址，无需手动 URL 编码。含 $ 或 # 等特殊字符时在文件中用单引号包裹 |
| REDIS_HOST、REDIS_PORT、REDIS_DB | Compose 默认为 redis、6379、0。直接运行 API 时可留空主机禁用缓存，Worker 和 Beat 必须配置主机 |
| DESKTOP_API_TOKEN | 桌面采集来源 desktop 的写入凭据 |
| IOS_API_TOKEN | iOS 质检来源 ios 的写入凭据 |
| READER_API_TOKEN | 内部只读来源 reader 的查询凭据 |
| API_PORT | Compose 发布到宿主机的端口，默认 8100。容器内 API 端口固定为 8000 |
| SMART_CATALOG | 可选的版本化商品字典 JSON。缺省时仅保存原始机型、颜色代码和容量，映射状态为 unmapped |
| SMART_CATALOG_FILE | 可选的只读字典文件路径，优先于 SMART_CATALOG。支持 ERP 导出响应或其 data 对象 |
| READ_LIMIT_PER_MINUTE | 内部 reader 令牌共享的每分钟读请求上限，默认 0 表示关闭。Redis 故障时允许内部读取回源 |
| COS_SECRET_ID、COS_SECRET_KEY、COS_REGION、COS_BUCKET | 腾讯云 COS 标准配置，四项齐全后启用附件存储（上限 50MB）；全部留空时禁用附件上传 |
| COS_PREFIX、COS_SCHEME、COS_URL_EXPIRE_SECONDS | 可选 COS 路径前缀（默认 attachments）、协议（默认 https）与临时签名链接有效期（默认 900 秒） |
| ERP_REPORT_URL、ERP_API_TOKEN | 可选 ERP 质检报告同步地址与 Bearer 凭据；留空时不外发，仅保留待同步队列 |
| ERP_SYNC_TIMEOUT_SECONDS、ERP_SYNC_RATE_LIMIT | ERP 同步请求超时（默认 30 秒）与 Celery 限流速率（默认 30/m） |

## 直接运行 API

Python 3.12 下，Settings 自动加载 `backend/.env`。本机直接运行时将 db 和 redis 换成实际可访问的地址，例如本地独立数据库使用 127.0.0.1。Compose 默认不向宿主机发布数据库和 Redis 端口。服务启动不会自动建表，数据库结构由项目既有流程按 [SQLModel 模型](app/models/) 单独处理。配置与数据库就绪后，在隔离 Python 环境运行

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
- 请求携带 Content-Length，普通 JSON 接口每次最多 10 MiB，附件上传接口（POST /api/v1/attachments）单文件最多 50 MiB（仅存 COS，PostgreSQL 只保存设备关联元数据，不向 ERP 同步附件）。写入路径追加 /batch 后直接提交由 1 至 100 个对象组成的数组，按原顺序读取 items 中每项的 status。整个事务失败时不确认任何成功项。重试保留原来源、event_id 和内容。
- 质检使用稳定 inspection_id。引用已有采集需同时提交 snapshot_source 和 snapshot_event_id，尚未到达时标记 pending_snapshot。若无引用且有独立 content，则同事务生成专属快照，时间取质检完成时间。完成质检与项目通过分开记录，未明确结论归入 unknown。
- 仅上传允许归档的业务字段。发送端应剔除 Wi-Fi、认证凭据和原始系统日志，接口拒绝已知敏感键。不要在自由文本中包含敏感内容。
- POST /api/v1/devices/resolve 接收单个标识对象，POST /api/v1/devices/batch-query 接收对象数组。未命中返回 null。GET /api/v1/devices/{uuid}?sources=true 可查看字段来源。历史列表通过 limit 和上一次的 next_cursor 翻页，将其作为 cursor 参数传回。
- 标准接口成功写入返回 201，重放返回 200，冲突返回 409。数据库暂不可用时按同一事件重试。业务记录与 outbox 同事务提交。公开报告和 ERP 同步未切换。

## 客户端协议对照

| 客户端与依据 | 当前实际结构 | 内部接入方式 |
| --- | --- | --- |
| smart-tools 的 src/services/activation_report_uploader.py | 激活请求带 wifi、extensions，设备和电脑快照带 device_snapshot。保存的队列复用 event_id 和 captured_at | POST /api/v1/client/desktop 接收受信任中转方解密后的业务对象。自动区分两类事件，排除顶层 Wi-Fi 配置与采集电脑信息，保留 OEM、MDM、iCloud，返回 state=success 和 data.accepted、data.event_id |
| smart-tools-ios 的 GiggleCheck/Models/Inspection.swift | 实际只发 imei、content 和 report。report_id 为报告 UUID，功能状态包括 skip，外观 inspected 只说明是否检测 | POST /api/v1/client/ios 接收这三项。保留原始 report，skip 统计为 skipped，汇总项目及报告级缺陷。无 IMEI 可传空串并由 content.SerialNumber 识别 |
| GiggleCheck/Services/NetworkService.swift | 重测会复用 report_id，排队时生成的版本 UUID 未随请求提交，重新序列化还会改变 completed_at | 同一来源、报告编号及相同内容仅完成时间不同则视为重放，保留首次时间。内容变化生成不同质检记录。中转方有稳定版本号时可额外传 revision_id |
| ERP 的 addons/oms_api/controllers/device_mapping_catalog.py | GET /api/v1/oms/device/mappings 返回 models、products、colors 及 version | 离线提供完整导出 JSON。启动时核实摘要、容量与颜色冲突，按机型和原始字节数解析 sku 或 default_code，颜色码忽略大小写。ERP 未提供的标称容量不做猜测 |

两个兼容入口都要求 Bearer 身份。桌面端原密文不能直接提交，当前 iOS 也没有发送该令牌。仅更改 URL 无法完成接入。旧报文无法区分内容完全相同的复测与重传，无法推断未传的操作员、方案版本和原始采集时间。iOS 的 content 是随报告提交的桌面读数副本，没有独立采集时间时以完成时间归档。桌面快照队列按设备保留最新值，已被覆盖且未送达的读取无法从服务端恢复。

质检详情的 snapshot_status 分为 linked、pending_snapshot、missing_snapshot。标准接口同时提供快照引用和 content 时，按引用关联，content 留在原报文中。确有独立新读取时应单独上报采集事件。items_status 表示异步项目明细的处理进度，原始报告无需等待明细任务。

## 内部历史查询

| 请求 | 返回 |
| --- | --- |
| GET /api/v1/devices?imei=...&sn=... | 按 IMEI 或 SN 直接读取设备主档 |
| GET /api/v1/devices/lifecycle?imei=...&sn=... | 按 IMEI 或 SN 一步读取设备主档、数量汇总及完整生命周期时间线 |
| GET /api/v1/devices/{uuid}/timeline | 合并采集、质检、附件和部件变化，使用 limit 与 cursor 翻页 |
| GET /api/v1/devices/{uuid}/attachments | 分页读取设备关联附件，可选 include_url=true 返回 COS 短期预签名链接 |
| GET /api/v1/inspections/{uuid}/attachments | 分页读取质检报告关联附件 |
| POST /api/v1/attachments | 流式上传不超过 50 MiB 附件至 COS，按 IMEI/SN 关联设备，支持 attachment_id 幂等 |
| GET /api/v1/attachments/{uuid} / DELETE /api/v1/attachments/{uuid} | 查询单个附件元数据（可选签名链接）或逻辑删除索引 |
| GET /api/v1/devices/{uuid}/component-changes | 电池、主板、前后摄像头在不同实际时间的相邻有效读数变化。跳过缺失值，补传后按时间重算，不推断维修原因 |
| POST /api/v1/device-snapshots/compare | 请求体含 previous、current 两个快照 UUID。相同设备按方向返回 changed、same 或 missing。只比较保存的结构化属性，跨设备返回 409 |
| GET /api/v1/operations/backlog | 待执行、运行和失败任务数量及最早创建时间 |
| GET /api/v1/operations/erp-sync / POST /api/v1/operations/erp-sync/{uuid}/retry | 查看质检报告向 ERP 同步的队列状态明细，或手动重置指定质检报告立即重推 |

## 独立部署

在 `backend/` 目录使用 [compose.yaml](compose.yaml)。保留内置服务名 db 和 redis，Compose 将独立连接参数传给 API、Worker 和 Beat，只有 API 接收三个调用令牌。使用大字典时通过部署覆盖配置将文件只读挂载到 API 容器并设置 SMART_CATALOG_FILE。

1. 执行 `docker compose --env-file .env -f compose.yaml config --quiet` 检查必填变量，再执行 `docker compose --env-file .env -f compose.yaml build api` 和 `docker compose --env-file .env -f compose.yaml up -d db redis`。
2. 通过既有数据库流程准备 smart 数据库的模型结构。相较首版新增快照硬件列、报告编号和缺陷汇总、质检项目表、事件租约及重试索引。现有库需单独升级，历史没有结构化读数时不会自动补造变化记录。
3. 执行 `docker compose --env-file .env -f compose.yaml up -d --wait`。仅 API 绑定宿主机回环地址，默认访问 [接口文档](http://127.0.0.1:8100/docs)。Beat 只运行一个实例。
4. GET /health/live 检查进程，GET /health/ready 检查数据库和 Redis。缺少业务表时不就绪。Redis 中断时报告 degraded，采集仍可落库。Server-Timing 返回请求耗时，慢请求和服务异常日志不输出原报文。

每两秒通过 Celery 触发领取任务，每批上限 100，使用 PostgreSQL 行锁和两分钟租约。写入质检明细与完成确认同事务。单个异常任务按退避策略重试，达到 8 次标记 failed。按 last_error 和业务编号排查，修复原因后按运维流程重新入队。每小时最多清理 1000 条已完成超过 30 天的事件，不清除业务记录。Redis 仅缓存已授权的固定快照对比结果一小时，当前主档始终查询数据库。

## 验证

在隔离环境中配置上述 PostgreSQL 连接字段，并在终端显式导出 `POSTGRES_TEST_DB` 指向已创建的专用测试库，例如 `export POSTGRES_TEST_DB=smart_test`。库名必须以 _test 结尾。测试只在该库创建缺失的模型表，保留随机标识的测试数据。推荐使用一次性数据库。

```sh
python -m pip install -r requirements-test.txt
python -m unittest discover -s app/tests -v
```

测试通过 ASGI 请求调用真实接口并读写 PostgreSQL，覆盖重复与乱序上报、跨设备冲突、历史关联、主档映射和授权。上线前仍需使用脱敏客户端样本确认契约，并按真实并发和报文大小压测。
