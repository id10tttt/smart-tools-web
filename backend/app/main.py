"""Smart Tools 内部设备数据 API（强制 POST RSA 加密传输 + 全量请求审计日志）。"""

import asyncio
import json
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from contextlib import asynccontextmanager
from time import perf_counter
from typing import Optional
from uuid import uuid4

import httpx
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from redis.asyncio import Redis
from redis.exceptions import RedisError
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.api.main import api_router
from app.core.config import API_V1_STR, MAX_ATTACHMENT_BODY, MAX_BODY, Settings
from app.core.db import session_factory
from app.core.rsa_crypto import RsaDecryptionError, RsaKeyManager
from app.services.cos_storage import CosStorage
from app.services.request_log import RequestLogBuffer, record_request_log
from app.services.vpp_client import AppleVppClient, TokenProvider

logger = logging.getLogger("uvicorn.error")
ATTACHMENT_UPLOAD_PATH = f"{API_V1_STR}/attachments"
VPP_WEBHOOK_PATH = f"{API_V1_STR}/vpp/webhook"
MAX_CLOCK_SKEW_MS = 10 * 60 * 1000
SKIP_AUDIT_PATHS = ("/health/", f"{API_V1_STR}/operations/request-logs")


def _request_id(request: Request) -> str:
    rid = getattr(request.state, "request_id", None)
    if not rid:
        rid = uuid4().hex[:12]
        request.state.request_id = rid
    return rid


async def invalid_request(request: Request, exc: RequestValidationError):
    """记录具体字段校验错误便于 docker logs 排障，响应不回显原始报文。"""
    rid = _request_id(request)
    request.state.log_error = "invalid_request"
    summary = [
        {"loc": err.get("loc"), "type": err.get("type"), "msg": err.get("msg")}
        for err in exc.errors()
    ]
    request.state.log_detail = summary
    logger.warning(
        "[%s] 参数校验失败 %s %s imei=%s errors=%s",
        rid, request.method, request.url.path,
        getattr(request.state, "log_imei", None),
        json.dumps(summary, ensure_ascii=False),
    )
    return JSONResponse({"error": "invalid_request", "request_id": rid}, status_code=422)


async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """统一记录 4xx/5xx HTTPException 详情，便于通过 docker logs 定位业务拒绝原因。"""
    rid = _request_id(request)
    request.state.log_detail = exc.detail
    log_fn = logger.error if exc.status_code >= 500 else logger.warning
    log_fn(
        "[%s] HTTP异常 %s %s status=%s imei=%s detail=%s",
        rid, request.method, request.url.path, exc.status_code,
        getattr(request.state, "log_imei", None), exc.detail,
    )
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code, headers=exc.headers)


async def unavailable(request: Request, exc: Exception):
    """数据库或 IO 无法完成事务时输出完整堆栈并提示调用方按相同事件号重试。"""
    rid = _request_id(request)
    request.state.log_error = "storage_unavailable"
    logger.exception(
        "[%s] 存储/IO异常 %s %s imei=%s",
        rid, request.method, request.url.path, getattr(request.state, "log_imei", None),
    )
    return JSONResponse({"error": "storage_unavailable", "request_id": rid}, status_code=503)


async def unhandled_exception(request: Request, exc: Exception):
    """全局兜底异常托管：输出完整 traceback 到 docker logs 并返回带 request_id 的 500 响应。"""
    rid = _request_id(request)
    request.state.log_error = type(exc).__name__
    logger.exception(
        "[%s] 未捕获异常 %s %s imei=%s",
        rid, request.method, request.url.path, getattr(request.state, "log_imei", None),
    )
    return JSONResponse(
        {"error": "internal_server_error", "exception": type(exc).__name__, "request_id": rid},
        status_code=500,
    )


@asynccontextmanager
async def lifespan(app: FastAPI):
    """启动时校验运行配置并初始化进程内共享资源。"""
    settings = Settings()
    app.state.settings = settings
    app.state.rsa = RsaKeyManager(
        settings.RSA_PRIVATE_KEY,
        settings.RSA_PRIVATE_KEY_FILE,
        settings.RSA_PUBLIC_KEY_FILE,
        settings.RSA_ENCRYPT_PWD,
    )
    app.state.cos = CosStorage(settings) if settings.cos_configured else None
    app.state.catalog = {}
    cache = Redis.from_url(
        settings.redis_url,
        socket_connect_timeout=0.3,
        socket_timeout=0.3,
        max_connections=50,
        decode_responses=True,
    ) if settings.redis_url else None
    app.state.cache = cache
    erp_http_client = httpx.AsyncClient(
        timeout=settings.ERP_SYNC_TIMEOUT_SECONDS,
        limits=httpx.Limits(max_connections=100, max_keepalive_connections=20),
    )
    app.state.erp_http_client = erp_http_client
    vpp_http_client = httpx.AsyncClient(
        timeout=settings.VPP_HTTP_TIMEOUT_SECONDS,
        limits=httpx.Limits(max_connections=50, max_keepalive_connections=20),
        trust_env=False,
    )
    app.state.vpp_http_client = vpp_http_client
    app.state.vpp_client = (
        AppleVppClient(
            TokenProvider(settings.VPP_TOKEN_FILE, settings.VPP_CONTENT_TOKEN),
            vpp_http_client,
        )
        if settings.vpp_enabled
        else None
    )
    attachment_executor = ThreadPoolExecutor(
        max_workers=settings.ATTACHMENT_MAX_CONCURRENCY,
        thread_name_prefix="attachment-io",
    )
    app.state.attachment_executor = attachment_executor
    app.state.attachment_semaphore = asyncio.Semaphore(settings.ATTACHMENT_MAX_CONCURRENCY)
    log_buffer: Optional[RequestLogBuffer] = None
    try:
        async with session_factory(
            settings.database_url,
            pool_size=settings.DB_POOL_SIZE,
            max_overflow=settings.DB_MAX_OVERFLOW,
            pool_timeout=settings.DB_POOL_TIMEOUT,
            pool_recycle=settings.DB_POOL_RECYCLE,
        ) as sessions:
            app.state.sessions = sessions
            log_buffer = RequestLogBuffer(sessions)
            log_buffer.start()
            app.state.log_buffer = log_buffer
            yield
    finally:
        if log_buffer is not None:
            await log_buffer.close()
            app.state.log_buffer = None
        attachment_executor.shutdown(wait=False, cancel_futures=True)
        app.state.attachment_executor = None
        app.state.attachment_semaphore = None
        await erp_http_client.aclose()
        if getattr(app.state, "erp_http_client", None) is erp_http_client:
            app.state.erp_http_client = None
        await vpp_http_client.aclose()
        if getattr(app.state, "vpp_http_client", None) is vpp_http_client:
            app.state.vpp_http_client = None
            app.state.vpp_client = None
        if cache:
            await cache.aclose()


app = FastAPI(title="Smart Tools", lifespan=lifespan)
app.include_router(api_router, prefix=API_V1_STR)
app.add_exception_handler(RequestValidationError, invalid_request)
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(SQLAlchemyError, unavailable)
app.add_exception_handler(OSError, unavailable)
app.add_exception_handler(Exception, unhandled_exception)


@app.get("/health/live", include_in_schema=False)
async def live():
    """仅检查应用进程是否响应。"""
    return {"status": "ok"}


@app.get("/health/ready", include_in_schema=False)
async def ready(request: Request):
    """检查业务表可访问性，缓存故障只报告降级。"""
    async with request.app.state.sessions() as session:
        await session.execute(text("SELECT d.uuid, s.cycle_count, i.defect_ids, o.lease_until, t.item_key, "
                                   "a.object_key, e.synced_at, r.status_code "
                                   "FROM devices d, device_snapshots s, device_inspections i, "
                                   "outbox_events o, device_inspection_items t, "
                                   "device_attachments a, erp_sync_jobs e, api_request_logs r LIMIT 0"))
    cache = request.app.state.cache
    try:
        status = "ok" if cache and await cache.ping() else "disabled"
    except RedisError:
        status = "degraded"
    return {"database": "ok", "redis": status, "cos": "ok" if request.app.state.cos else "disabled"}


def _extract_imei_from_payload(payload: object) -> Optional[str]:
    """从已解密的业务报文提取 IMEI 供请求日志检索，不记录其他敏感信息。"""
    if isinstance(payload, dict):
        for key in ("imei", "IMEI"):
            value = payload.get(key)
            if isinstance(value, str) and value.strip():
                return value.strip()
        for nested in ("device_info", "content"):
            sub = payload.get(nested)
            if isinstance(sub, dict):
                val = sub.get("IMEI") or sub.get("imei") or sub.get("InternationalMobileEquipmentIdentity")
                if isinstance(val, str) and val.strip():
                    return val.strip()
    elif isinstance(payload, list) and payload:
        return _extract_imei_from_payload(payload[0])
    return None


def _replace_body(request: Request, decrypted: bytes) -> None:
    """将解密后的明文 JSON 注入当前请求体供 FastAPI 路由正常解析。"""
    request._body = decrypted
    consumed = False

    async def receive():
        nonlocal consumed
        if not consumed:
            consumed = True
            return {"type": "http.request", "body": decrypted, "more_body": False}
        return {"type": "http.request", "body": b"", "more_body": False}

    request._receive = receive


@app.middleware("http")
async def security_and_audit(request: Request, call_next):
    """统一执行体量限制、强制 POST RSA 解密、全局异常兜底与全量日志输出/审计落库。"""
    start = perf_counter()
    rid = _request_id(request)
    path = request.url.path
    request_bytes = 0
    error_code: Optional[str] = None
    response = None

    try:
        if request.method == "POST":
            is_attachment = path == ATTACHMENT_UPLOAD_PATH
            is_vpp_webhook = path == VPP_WEBHOOK_PATH
            limit = MAX_ATTACHMENT_BODY if is_attachment else MAX_BODY
            length = request.headers.get("content-length", "")
            if (not is_vpp_webhook and (not length.isdecimal() or len(length) > 10 or int(length) > limit)) or (
                is_vpp_webhook and length.isdecimal() and int(length) > limit
            ):
                error_code = "size_limit"
                response = JSONResponse({"error": "size_limit", "request_id": rid}, status_code=413)
            else:
                request_bytes = int(length) if length.isdecimal() else 0
                if not is_attachment and not is_vpp_webhook:
                    raw_body = await request.body()
                    request_bytes = len(raw_body)
                    try:
                        decrypted = await asyncio.to_thread(request.app.state.rsa.decrypt_post_json, raw_body)
                        parsed = json.loads(decrypted.decode("utf-8"))
                    except (RsaDecryptionError, ValueError, UnicodeDecodeError) as error:
                        error_code = "encryption_required"
                        request.state.log_detail = str(error)
                        if raw_body:
                            request.state.log_request_body = raw_body[:4096].decode("utf-8", errors="replace")
                        response = JSONResponse(
                            {"error": "encryption_required", "detail": str(error), "request_id": rid}, status_code=400
                        )
                    else:
                        request.state.log_request_body = parsed
                        if isinstance(parsed, dict) and "timestamp" in parsed:
                            ts = parsed.get("timestamp")
                            now_ms = int(time.time() * 1000)
                            if not isinstance(ts, (int, float)) or abs(now_ms - int(ts)) > MAX_CLOCK_SKEW_MS:
                                error_code = "timestamp_expired"
                                response = JSONResponse({"error": "timestamp_expired", "request_id": rid}, status_code=400)
                            else:
                                parsed.pop("timestamp", None)
                                decrypted = json.dumps(parsed, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
                        if response is None:
                            imei = _extract_imei_from_payload(parsed)
                            if imei:
                                request.state.log_imei = imei
                            _replace_body(request, decrypted)
        elif request.method in ("PUT", "PATCH"):
            raw_body = await request.body()
            request_bytes = len(raw_body)
            if raw_body:
                try:
                    request.state.log_request_body = json.loads(raw_body.decode("utf-8"))
                except (ValueError, UnicodeDecodeError):
                    request.state.log_request_body = raw_body[:4096].decode("utf-8", errors="replace")

        if response is None:
            response = await call_next(request)
    except Exception as exc:
        error_code = type(exc).__name__
        logger.exception(
            "[%s] 中间件捕获未处理异常 %s %s imei=%s",
            rid, request.method, path, getattr(request.state, "log_imei", None),
        )
        response = JSONResponse(
            {"error": "internal_server_error", "exception": error_code, "request_id": rid},
            status_code=500,
        )
    finally:
        duration = (perf_counter() - start) * 1000
        if response is not None:
            response.headers["Server-Timing"] = f"app;dur={duration:.2f}"
            response.headers["X-Request-ID"] = rid
            status_code = response.status_code
            imei_val = getattr(request.state, "log_imei", None) or request.query_params.get("imei")
            err_val = error_code or getattr(request.state, "log_error", None)
            if err_val is None and status_code >= 400:
                err_val = f"http_{status_code}"
            client_ip = (
                request.headers.get("x-real-ip")
                or (request.headers.get("x-forwarded-for", "").split(",")[0].strip() or None)
                or (request.client.host if request.client else None)
            )
            if not path.startswith("/health/") or status_code >= 400:
                log_fn = logger.error if status_code >= 500 else logger.warning if status_code >= 400 or duration > 500 else logger.info
                log_fn(
                    "[%s] %s %s status=%s elapsed_ms=%.1f bytes=%d ip=%s imei=%s error=%s",
                    rid, request.method, path, status_code, duration, request_bytes,
                    client_ip or "-", imei_val or "-", err_val or "-",
                )
            should_audit = not any(path.startswith(prefix) for prefix in SKIP_AUDIT_PATHS)
            log_buffer = getattr(request.app.state, "log_buffer", None)
            sessions = getattr(request.app.state, "sessions", None)
            if should_audit and (log_buffer is not None or sessions is not None):
                log_kwargs = dict(
                    method=request.method,
                    path=path,
                    query_string=request.url.query or None,
                    source=getattr(request.state, "auth_source", None),
                    status_code=status_code,
                    duration_ms=duration,
                    request_bytes=request_bytes,
                    client_ip=client_ip,
                    imei=imei_val,
                    error_code=err_val,
                    request_body=getattr(request.state, "log_request_body", None),
                )
                try:
                    if log_buffer is not None:
                        log_buffer.enqueue(**log_kwargs)
                    else:
                        await record_request_log(sessions, **log_kwargs)
                except Exception:
                    logger.exception("[%s] 写入 api_request_logs 失败 %s %s", rid, request.method, path)
    return response
