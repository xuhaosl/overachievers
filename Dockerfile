# ---------- 阶段一：构建前端 ----------
# 固定用构建机原生架构：产物是静态文件，各平台通用。
# 不这样写的话 arm64 会走 QEMU 模拟跑 npm install + vite build，慢到超时。
FROM --platform=$BUILDPLATFORM node:20-alpine AS frontend-build
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm install --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- 阶段二：Python 运行时 ----------
FROM python:3.12-slim
WORKDIR /app

ENV TZ=Asia/Shanghai \
    PYTHONUNBUFFERED=1 \
    DATA_DIR=/app/data

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 构建号（git 提交号），由 CI 注入，用于应用内「检查更新」。
# 必须放在 pip 层之后：版本号每次构建都变，放前面会令依赖层缓存失效，升级时要重下所有 wheel
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION

COPY backend/ ./backend/
COPY --from=frontend-build /app/frontend/dist/ ./backend/static/

RUN mkdir -p /app/data
VOLUME /app/data
EXPOSE 8100

CMD ["uvicorn", "backend.app.main:app", "--host", "0.0.0.0", "--port", "8100"]
