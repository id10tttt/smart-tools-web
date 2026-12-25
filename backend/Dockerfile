FROM python:3.12-slim
WORKDIR /service
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
ARG PIP_INDEX_URL=https://pypi.org/simple
COPY requirements.txt .
RUN python -m pip install --no-cache-dir --disable-pip-version-check -r requirements.txt
COPY alembic.ini .
COPY scripts ./scripts
COPY app ./app
RUN chmod +x ./scripts/prestart.sh
USER 65534:65534
ENV WEB_CONCURRENCY=4
CMD ["sh", "-c", "exec python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers ${WEB_CONCURRENCY:-4} --loop uvloop --http httptools --no-access-log --backlog 2048 --timeout-keep-alive 30"]
