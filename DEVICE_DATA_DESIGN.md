# Smart Tools 设备档案与质检数据服务设计

讨论稿 v0.1 · 适用于 smart-tools-web 的独立 FastAPI 后端

## 1. 目标与边界

一台物理设备有一份主档。主档一次查询就能拿到身份、商品配置、当前硬件状态和最近质检摘要。每次真实采集、每次独立质检另存历史。相同事件的网络重试只保存一次。

第一阶段在本仓库规划独立的 `backend/`，保留现有 React 目录和部署入口。PostgreSQL 保存事实，Redis 用于热点查询和限流，Celery 处理可延迟的分析与同步。暂不修改 ERP、上报地址、网站查询地址或部署配置。`oms.supplier.product` 继续承担 ERP 现有最新值查询。

### 现有协议与证据

| 入口 | 已确认的行为 | 设计影响 |
| --- | --- | --- |
| POST /api/v1/oms/device/map | 接收嵌套或扁平设备参数，可登记设备并返回商品映射 | 只有发生实际读取才记采集事件，重复查 SKU 不新增历史 |
| POST /api/v1/oms/device/activation/report | 支持 device_info、device_snapshot、扩展字段、event_id、captured_at，现有服务可补齐缺失事件号和时间 | 新协议在客户端首次采集时生成稳定事件号，离线重传复用 |
| POST /api/v1/giggle/check/report | 根据 imei 写入最新 device_check，包含 content 和 report | 按独立质检编号留存，保留 tests、grading_items 和缺陷 |
| POST /api/v1/giggle/check/report/query | 按 ime 与 sn 成对匹配，按请求顺序返回结果或 null | 历史展示固定当时的数据，公开查询单独授权和裁剪 |

依据为 ERP 仓库的 `addons/oms_api/controllers/{activation_report,device_product_mapping,giggle_check}.py`、`addons/oms_api/models/oms_supplier_product.py`、`addons/oms_api/tests/test_device_product_mapping.py` 及本站 [查询服务](src/services/inspectionReportApi.ts)、[设备信息解析](src/utils/inspectionReportHelpers.ts)。尚未核对采集端和 iOS 全部真实报文，以下新增字段和接口均为设计建议。

## 2. 主档应该回答什么

例如，仓库输入 IMEI2 后应能直接看到设备型号、监管型号、内部 SKU、容量、颜色、销售版本、系统版本、电池状态和最近质检结果。维修人员还能追溯这些值来自哪次采集。主档不需要展开几百个原始属性，也不需要实时扫描全部历史。

### 2.1 devices 主档字段

下表为建议的物理列。同一行列出的字段使用相同类型。除主键、公开编号、建档时间、更新时间和修订号外，尚未采到的值允许为空。文本去除首尾空白，保留原始报文中的写法用于追溯。

| 分组 | 列名 | PostgreSQL 类型 | 含义与来源 |
| --- | --- | --- | --- |
| 主键 | id | bigint | 内部关联主键 |
| 公开编号 | uuid | uuid | 唯一且稳定，外部 API 使用 |
| 身份 | imei, imei2 | varchar(15) | 主副 IMEI，按字符串保留前导零 |
| 身份 | serial_number, udid | text | SerialNumber、UniqueDeviceID，限内部授权读取 |
| 分类 | manufacturer, device_class | text | 厂商、DeviceClass，为无 IMEI 设备提供识别范围 |
| 机型 | product_type, hardware_model | text | ProductType、HardwareModel，分别保留 |
| 商品 | marketing_name, product_name | text | 市场机型名、内部商品名称，来自映射 |
| 商品 | sku | text | ERP 内部 SKU，保持原空格和大小写 |
| 商品 | erp_product_id | bigint | 可选的外部产品引用，不跨库建外键 |
| 型号 | regulatory_model | text | 监管型号，如 Axxxx，统一大写 |
| 型号 | model_number, model_number_raw | text | 型号主体和原始 ModelNumber，保留拼接前信息 |
| 销售版本 | version | text | RegionInfo，如 JA/A，完整保留斜杠及后缀 |
| 颜色 | color | text | 标准颜色名，展示翻译由前端负责 |
| 颜色 | enclosure_color_code, device_color_code | text | DeviceEnclosureColor、DeviceColor 原始代码 |
| 容量 | total_disk_capacity | bigint | TotalDiskCapacity 原始字节数，用于精确匹配 |
| 容量 | storage_label | text | 标称容量，如 128 GB，由商品映射提供 |
| 映射 | mapping_version, mapping_status | text | 商品字典版本及匹配状态，区分缺失、部分命中、冲突 |
| 系统 | product_version, build_version | text | ProductVersion、BuildVersion，独立于销售版本 |
| 系统 | activation_state | text | 最近一次有效 ActivationState |
| 电池 | battery_capacity | numeric(6,2) | BatteryCapacity，健康度百分比 |
| 电池 | cycle_count | integer | CycleCount，零次是有效结果 |
| 部件 | mlb_serial_number, battery_serial_number | text | MLBSerialNumber、BatterySerial |
| 部件 | front_camera_serial_number, back_camera_serial_number | text | 前后摄像头模组序列号 |
| 检测 | oem_status, mdm_status, icloud_status | text | 最近一次各自有效检测状态，缺失不代表通过 |
| 质检 | latest_grade, latest_inspection_status | text | 最近完成且有效的质检等级、流程状态 |
| 质检 | latest_inspected_at | timestamptz | 对应质检完成时间 |
| 指针 | latest_snapshot_id, latest_inspection_id | bigint | 最近采集事件和最近有效完成的质检，分别指向本设备记录 |
| 来源 | field_sources | jsonb | 按字段或同源字段组记录来源 ID、实际时间、映射版本 |
| 时间 | first_seen_at, last_seen_at | timestamptz | 最早和最晚的可信设备事件时间 |
| 维护 | created_at, updated_at | timestamptz | 服务端建档、更新时刻 |
| 并发 | revision | bigint | 主档变更时递增，供缓存和下游同步判新旧 |

第一版把常用当前值直接放在 devices。若高频局部更新造成行锁等待、写放大或大面积缓存失效，再将电池、部件及检测状态拆成一对一的 device_current_states，保持对外主档响应不变。

### 2.2 四个关键字段的确定规则

| 字段 | 取值顺序 | 缺失或冲突 |
| --- | --- | --- |
| regulatory_model | 优先本次设备直接读数，再查同次 DeviceReadSnapshot、DeviceSnapshot、device_info、报告设备块。兼容 RegulatoryModelNumber、regulatory_model_number、regulatoryModelNumber、regulatory_model | 保留来源。ERP 的 version_model 可由硬件和地区推算，推算值单独标记，不能冒充实测值 |
| sku | 优先使用已确认的商品映射，按 ProductType 与原始 TotalDiskCapacity 匹配，取映射 sku，空时取商品 default_code | 不用 ProductType、市场名称或四舍五入的容量拼 SKU。映射不唯一时标记冲突 |
| color | 按 ProductType 查颜色字典，优先 DeviceEnclosureColor，未命中再尝试 DeviceColor | 两个代码都保留，查不到时标准名为空。兼容显示可回退原代码 |
| version | 优先使用 RegionInfo。缺失时沿用本站规则，仅当 ModelNumber 完整符合五位字母数字主体加一至两位字母、斜杠、单字母后缀时拆分 | 例如 ABC12JA/A 拆为 ABC12 和 JA/A。显式地区与可拆后缀矛盾时保留两项原始值并标记冲突 |

**商品字典来源是落地前必须解决的依赖。** 现有网站的机型和颜色字典不能证明内部 SKU。第一阶段可接收已有映射响应或导入已授权的版本化字典，避免每次采集同步请求 ERP。若本地维护，按版本分别保存机型容量映射和机型颜色映射。未提供可靠来源时返回未映射状态。

部分上传缺字段不清空旧值。若新读数改变了 SKU 或颜色的匹配条件，重新计算相关列，无法确认则撤下失效映射。字典修订可重算当前主档，历史记录保留当时的映射结果和字典版本。

### 2.3 哪一条算最新

每个有效字段按自己的采集时间更新。缺失、空串、读取失败不覆盖已有读数，明确清除需要独立语义。布尔值 false 和数值 0 均保留。来自客户端的时间要求带时区，入库统一 UTC。旧协议缺时间时记录接收时间和时间来源，不能据此覆盖可信的新读数。

| 实际时间 | 上报内容 | 合并后的主档 |
| --- | --- | --- |
| 10 时 | 完整读取，电池 89%，版本 JA/A | 电池 89%，版本 JA/A |
| 12 时 | 只读取 MDM | 保留电池和版本，更新 MDM |
| 11 时，13 时才收到 | 电池 88%，另含较旧 MDM | 电池更新为 88%，保留 12 时的 MDM，最近采集仍为 12 时 |

同时间不同结果按可信来源优先级处理，仍有冲突则保留事件并标记待核对。身份字段走独立冲突规则。最近质检摘要整体取自同一次质检，不能把上一次的等级补到本次未评级的结果里。

## 3. 明细表与一致性

内部外键使用 bigint，业务事件号用 UUID，时间用 timestamptz。JSONB 保留经许可的完整业务内容。Wi-Fi 密码、认证凭据和无关主机日志不进入档案、任务或日志。对外接口只返回允许展示的字段。

| 表 | 核心字段 | 关系与约束 |
| --- | --- | --- |
| device_identifiers | id, device_id, namespace, identifier_type, identifier_value, is_active, first_seen_at, last_seen_at | 设备一对多。有效标识按命名空间、类型和标准化值唯一 |
| device_snapshots | id, uuid, device_id, event_id, source, event_type, schema_version, captured_at, received_at, time_source, payload_hash, payload, mapped_attributes | 每次独立读取追加一条。另提取电池、循环、部件序列号、系统和检测状态供比较。mapped_attributes 固定当时商品信息 |
| device_inspections | id, uuid, device_id, snapshot_id, event_id, source, snapshot_event_id, snapshot_source, plan_id, plan_version, plan_snapshot, operator_id, status, grade, remark, defect_ids, counts, started_at, completed_at, received_at, schema_version, payload_hash, report, processing_status | 每次独立质检一条。uuid 为稳定质检号。保存当时的设备上下文、脱敏方案、项目结果和缺陷名称 |
| device_inspection_items | id, inspection_id, item_type, item_key, sequence, title, status, inspected, defect_ids, defects, remark, details | 从 tests 和 grading_items 批量生成。项目键在同一质检及类型内唯一，重复项目使用稳定实例键 |
| device_component_changes | id, device_id, previous_snapshot_id, current_snapshot_id, component_type, old_value, new_value, detected_at | 可选派生表。按部件相邻有效读数比较，缺值跳过，晚到数据重算相邻区间 |
| outbox_events | id, event_type, aggregate_id, revision, status, retry_count, next_retry_at, lease_until, created_at, processed_at, last_error | 与业务数据同事务保存。按业务记录、版本和任务类型去重，可租约回收和失败重试 |

### 身份匹配

1. 一次查询所有可用标识。IMEI 和 IMEI2 同属 imei 类型，序列号使用厂商与设备类别限定范围，UDID 用于内部辅助校验。
2. IMEI 优先，无 IMEI 时允许有效 SN 建档。先有 SN 后有 IMEI 时，找到唯一相容档案就补充标识。旧手机激活接口仍有 IMEI 限制，新协议才能独立支持 SN。
3. 若多个标识分别指向不同设备，或已知主标识与本次读数矛盾，返回冲突，禁止自动合并或静默改绑。没有可用标识时拒绝建档。
4. 对同批标识按固定顺序处理，通过唯一索引及事务内重查处理并发建档。主档身份列与标识表在同一事务更新。

### 事件与质检关联

- 每类事件按 (source, event_id) 唯一，source 必须来自已认证的稳定来源范围。相同事件、相同规范化内容返回原编号。相同事件、不同内容返回 409。相同内容、不同事件保留两条。
- 质检引用 (snapshot_source, snapshot_event_id)，校验双方属于同一设备。若质检自带独立读取的 content，同事务保存专属快照。若引用尚未到达，保留待关联状态，禁止自动绑定当前最新值。
- 质检完成与检测通过分开。保存 pass、fail、pending、skipped 和未知状态。仅有 inspected=true 时只能证明已检查。缺陷为空不能推断通过。原始报告和关键摘要同步保存，明细可异步生成。
- 完成记录保留原始内容。复检使用新质检号。若客户端支持草稿和修改，需进一步确定 inspection_id、提交事件号与修订号的关系，不能用多次网络请求计作多次质检。
- 历史展示使用本次快照和本次报告。如需其他来源的 OEM、MDM、iCloud 结果，保存引用的具体历史记录和时间。缺少依据就显示未知，禁止读当前主档补齐。

## 4. FastAPI 接口

内部接口要求调用方身份和相应设备访问权限。对外使用 UUID，设备标识查询通过请求体传入。写入完成的成功响应表示 PostgreSQL 已提交。下列路径为新服务建议，旧接口继续由 ERP 提供。

| 方法 | 路径 | 行为 |
| --- | --- | --- |
| POST | /api/v1/device-snapshots | 上传一次设备读取，返回事件、设备、快照编号及是否重复、主档是否更新 |
| POST | /api/v1/device-snapshots/batch | 离线补传，按输入顺序逐项报告成功、重复或错误 |
| POST | /api/v1/inspections | 上传一次质检，返回质检编号、快照关联状态和明细处理状态 |
| POST | /api/v1/inspections/batch | 批量质检上传，逐项幂等 |
| POST | /api/v1/devices/resolve | 内部按 IMEI、IMEI2 或 SN 识别设备，只查不建档 |
| POST | /api/v1/devices/batch-query | 按序批量查询主档摘要，不返回原始 JSON |
| GET | /api/v1/devices/{uuid} | 查看完整授权主档，可选字段来源 |
| GET | /api/v1/devices/{uuid}/snapshots | 采集历史摘要，按时间与内部 ID 游标分页 |
| GET | /api/v1/device-snapshots/{uuid} | 查看指定快照及当时的商品映射 |
| GET | /api/v1/devices/{uuid}/inspections | 质检历史摘要 |
| GET | /api/v1/inspections/{uuid} | 本次质检、项目和关联快照 |
| GET | /api/v1/devices/{uuid}/timeline | 按业务时间合并采集、质检、部件变化 |
| GET | /api/v1/devices/{uuid}/component-changes | 查询部件读数变化，无证据时不认定维修原因 |
| POST | /api/v1/device-snapshots/compare | 比较同一设备的两次授权快照，区分变化与未读取 |
| POST | /api/v1/reports/query | 查询允许公开的最新报告，保持请求顺序 |
| GET | /api/v1/reports/{uuid} | 按授权查看固定版本，UUID 本身不授予访问权 |

### 4.1 采集请求示例

以下仅为协议示例，型号与设备标识均为示意值。

```json
{
  "schema_version": 1,
  "event_id": "38fe6d1a-cb3a-4524-8cf7-9caa85099c85",
  "source": "desktop",
  "event_type": "device_read",
  "captured_at": "2026-12-19T08:30:00Z",
  "device_info": {
    "IMEI": "351365226800301",
    "SerialNumber": "QC12345678",
    "ProductType": "iPhone16,1",
    "RegulatoryModelNumber": "A1234",
    "ModelNumber": "ABC12",
    "RegionInfo": "JA/A",
    "TotalDiskCapacity": 128000000000,
    "DeviceEnclosureColor": "1",
    "BatteryCapacity": 89,
    "CycleCount": 532
  }
}
```

可选 device_snapshot 和 extensions 用于完整读取与附加检查。身份字段跨层不一致时拒绝写入。客户端不要为未知值补零。

### 4.2 iOS 质检请求示例

```json
{
  "schema_version": 1,
  "event_id": "cfa62103-21b2-47ae-96d3-f1d38314f196",
  "inspection_id": "dcb6d45c-c1de-411f-9267-8b5bc80b544a",
  "source": "ios",
  "imei": "351365226800301",
  "serial_number": "QC12345678",
  "snapshot_source": "desktop",
  "snapshot_event_id": "38fe6d1a-cb3a-4524-8cf7-9caa85099c85",
  "plan": {"id": 3, "version": "2026-12-01"},
  "report": {
    "grade": "B",
    "completed_at": "2026-12-19T08:40:00Z",
    "tests": {
      "camera": {
        "title": "摄像头",
        "status": "fail",
        "remark": "无法对焦",
        "defect_ids": [{"id": 42, "name": "虚焦"}]
      }
    },
    "grading_items": [],
    "defect_ids": [42]
  }
}
```

### 4.3 主档响应节选

假设商品字典命中，示例中的 SKU 和颜色仅用于说明输出格式。

```json
{
  "uuid": "eb0b7f93-bca3-4107-a2cd-49007c22722a",
  "imei": "351365226800301",
  "serial_number": "QC12345678",
  "product_type": "iPhone16,1",
  "regulatory_model": "A1234",
  "model_number": "ABC12",
  "sku": "EXAMPLE 128",
  "color": "Black",
  "version": "JA/A",
  "product_version": null,
  "total_disk_capacity": 128000000000,
  "storage_label": "128 GB",
  "battery_capacity": 89,
  "cycle_count": 532,
  "latest_grade": "B",
  "latest_inspected_at": "2026-12-19T08:40:00Z"
}
```

### 4.4 兼容与错误处理

- 首次写入返回 201，幂等重放返回 200 和原记录编号。身份或事件冲突返回 409，字段不合法返回 422，超限返回 413 或 429，暂时无法提交返回 503。自动重试沿用原事件号。
- 批量接口限制条数和总字节数。预校验后批量解析标识、分组写入，每个成功项仅在事务提交后确认。批内重复输入按原位置逐项返回，不能丢项。
- 旧站兼容层保留 GET /api/v1/utils/rsa/public 和 POST /api/v1/giggle/check/report/query 的请求封装、ime 与 sn、code/message/data、重复项顺序及未命中 null。新服务上线前用本站和桌面端做契约验证。
- 公开接口对 content、report_json 采用字段白名单，保留页面展示所需的型号、版本、容量、颜色等字段。内部 SN 单独建档不改变旧公开接口的双标识匹配要求。无 IMEI 设备可通过授权的固定版本入口查看。

## 5. 性能与可靠性

### 同步和异步边界

上报事务只做协议校验、事件去重、身份匹配、快照或质检保存、更新主档有效字段和写入 outbox。事务内不等待 ERP、COS、Redis 或 Celery。只有提交成功才能响应已保存。

后台分发器分批领取待处理事件。Celery 队列按 inspection、analysis、sync、export 分开，消息只传任务编号和记录引用。工作进程幂等执行，成功后确认业务完成。超时租约可重领，失败按退避策略重试，超过上限进入人工排查。区分已投递和已完成，避免消息丢失后无人处理。

Redis 可缓存身份到设备 ID 的映射、主档摘要和固定版本报告。缓存键包含权限范围以及主档修订号或报告版本。提交后失效，阻止旧任务覆盖新版本。Redis 不可用时内部核心写入仍可落库，公开查询采用保守限流。任务代理与可淘汰缓存建议隔离实例。

### 索引与读写

| 对象 | 建议索引或策略 |
| --- | --- |
| devices | uuid 唯一。SKU、监管型号、颜色和版本的筛选索引由真实查询组合决定 |
| device_identifiers | 有效记录按 (namespace, identifier_type, identifier_value) 唯一，另索引 device_id |
| device_snapshots | (source, event_id) 唯一、uuid 唯一、(device_id, captured_at DESC, id DESC) |
| device_inspections | (source, event_id) 唯一、uuid 唯一、已完成记录按 (device_id, completed_at DESC, id DESC) |
| device_inspection_items | (inspection_id, item_type, item_key) 唯一，按 (inspection_id, sequence) 读取 |
| device_component_changes | (device_id, detected_at DESC)，相邻快照对与部件类型去重 |
| outbox_events | 待处理记录按 (next_retry_at, id) 部分索引，超时租约单独扫描 |

批量查询先去重标识，再批量读取主档及需要的记录，最后还原请求顺序。列表显式选择摘要列，不加载 payload 和 report。避免默认给全部 JSONB 建 GIN 索引。API 和 Worker 分配独立连接池预算，按所有进程的连接总数限制并发，防止导出挤占上报。

### 容量估算与压测

假设每天 5,000 台，每台 3 次读取、1.5 次质检，每次 40 项。每年约 547.5 万快照、273.75 万质检、1.095 亿项目明细。按每次快照 30 KB、质检 20 KB 估算，每年约 219 GB 原始 JSON，未计明细、索引、备份及压缩。该估算不代表生产流量。

先压测同步写入和批量读取，再决定缓存覆盖范围、明细按月分区与否。若按时间分区，需单独保证跨分区事件唯一性，可使用不分区的事件登记表。日均数据量不能代替高峰并发。

| 场景 | 观察项与通过条件 |
| --- | --- |
| 多工位同时首次上报同一设备 | 只建一份主档，独立事件均保留，记录锁等待与冲突率 |
| 单条、批量、离线积压同时上传 | 记录吞吐、P50/P95/P99、连接池等待、事务耗时和队列积压 |
| 新旧读数乱序，局部采集，重复请求 | 无错误回退、无重复质检、无字段误清空 |
| 冷缓存与热缓存下的批量查询 | 对比响应时间、查询次数、数据库读取量，验证重复项与顺序 |
| Redis 停止、Worker 中断、ERP 超时 | 已确认数据仍可查询，恢复后任务补齐且不重复产生明细 |
| 一年规模的历史列表与明细查询 | 验证执行计划与分页耗时，确认摘要查询不读取大报文 |

## 6. 实施顺序与待确认项

1. 获取脱敏的完整采集、局部采集、无 IMEI、双卡、iOS 质检与离线重传样本。核实时间格式、稳定事件号、方案版本、项目编码和草稿行为。
2. 确定内部 SKU、容量和颜色字典来源，用实际样本验证监管型号、JA/A 销售版本、未映射及冲突处理。先完成独立服务的主档、历史写入、批量查询及幂等验证。
3. 按峰值工位数、实际报文大小和查询比例制定延迟与吞吐目标，验证 PostgreSQL 基线，再按瓶颈启用 Redis、Celery 和派生明细。
4. 验证网站报告展示和权限边界后，再独立评审接入方式。历史已被覆盖且无留存依据的数据不能重建。导入 ERP 当前值只能标记为导入时已知状态。

本稿不包含数据库迁移、ERP 改动或生产切换。后续数据库结构变更由项目既有流程单独处理。
