# 卷王之王（overachievers）

[![Docker 镜像构建](https://github.com/xuhaosl/overachievers/actions/workflows/docker.yml/badge.svg)](https://github.com/xuhaosl/overachievers/actions/workflows/docker.yml)
[![镜像](https://img.shields.io/badge/image-ghcr.io%2Fxuhaosl%2Foverachievers-blue)](https://github.com/xuhaosl/overachievers/pkgs/container/overachievers)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

家庭自用的孩子成绩与错题管理工具：记录、管理、可视化孩子从小学到高中的成绩，并用 AI 把试卷图片整理成错题。单文件 SQLite 存储，部署在自己 NAS / 服务器 / 电脑上，手机电脑浏览器都能用。

## 界面预览

| 总览 | 成长曲线（单元测验） |
|---|---|
| ![总览](docs/screenshots/overview.png) | ![成长曲线](docs/screenshots/charts-unit.png) |

| 成绩列表 | 考试场次详情 |
|---|---|
| ![成绩列表](docs/screenshots/score-list.png) | ![考试场次详情](docs/screenshots/exam-detail.png) |

| 孩子管理 | 单科成绩详情 |
|---|---|
| ![孩子管理](docs/screenshots/children.png) | ![单科成绩详情](docs/screenshots/score-detail.png) |

## 功能

- **孩子管理**：登记孩子（姓名、首次入学时间、备注），阶段/年级/学校/班级按就读经历自动提取，点进详情页可查看绑定的所有班级
- **班级管理**：每个孩子可有多段就读经历（小学班、初中班…），含学校、阶段、入学时间、人数、学号、主要竞争对手；年级按"入学时间 + 记录日期"自动推算，毕业后保留历史
- **学科管理**：自定义学科、颜色、归属孩子；学期以 TAB 方式管理（可从"一上~高三下"候选添加），单元按学期编号管理
- **录成绩**：
  - 「单科成绩」：单元测试等单科成绩，单元多选、附加分、班级/年级名次（支持「前N」这类写法）、标签、标星
  - 「考试场次」：期中/期末等全科考试，先建场次再逐科录分或从已录成绩拉取（按考试类型匹配）；全科总分、班级排名、年级排名（学年）
  - 年级、学期按日期自动推断；期末考试的年级排名在同年级同学年内自动联动
- **成绩列表**：单科成绩 / 考试场次双视图，多条件筛选，任意列点击排序，列宽可拖动并自动记忆
- **详情页**：单科成绩、考试场次均有详情页（含班级最高分、最高得分者、标签备注等），支持"上一个/下一个"快速翻阅
- **错题整理**：
  - 错题本 → 错题集两级管理（用户自建，按孩子隔离），一道错题可归入多个集；按知识点归类，支持掌握状态
  - **AI 识别**：从成绩试卷图片或单题截图识别错题，按原题版式还原题干（填空处留空、数学物理配图单独裁出），只保留被判错的小题；阅读理解等多小题大题按题号下拉切换、保存时整体合并成一条错题，列表展示 AI 总结的标题
  - 支持手动补题号、重新识别、删除误判为错的题；错题可重做、可导出 A4 PDF
  - **与成绩关联**：单科成绩页的「试卷图片 / 错题整理」既能留档试卷图片（例如满分试卷），也能从错题本、错题集直接挑选已有错题挂到本场成绩，形成双向联系
- **成长曲线**：
  - 单元测验：各科得分曲线 + 排名曲线（横坐标如"N上N"＝N年级上学期第N单元）
  - 期中期末：得分曲线（单科 + 总分）+ 排名曲线（班级排名 + 年级排名，横坐标如"N下末"＝N年级下学期期末）
  - 图例点选控制显示/隐藏，纵坐标随数据自动适配
- **总览**：平均得分率（随曲线时间范围联动，含各科平均）、得分率成长曲线（按学科颜色 + 场次总分）、最近考试、各科最新成绩
- **导出数据**：单元测验 / 期中期末 / 学期排名板块均可一键导出当前图表数据为 Excel
- **智能助手（可选）**：内置 DeepSeek / 通义千问 / Kimi / 智谱 / OpenAI / OpenRouter / SiliconFlow / Groq / Mistral 等厂商预设（也支持 OpenAI 兼容自定义接口），每个机器人可单独配置模型、温度、最大输出、超时、额外请求头与故障回退；任何页面可呼出悬浮侧栏对话，自动聚焦当前浏览的成绩，支持趋势分析、弱科诊断、学习建议；AI 评语一键写入成绩/考试详情；会话历史保存在本地，可删除/清空
- **智能前台**：用对话完成「导入数据 / 了解近况 / 分析成绩 / 整理错题」。Agent 会自主调用 18 个本地工具（孩子、学科、场次、成绩、错题的读写与分析），界面实时展示每一步工具调用；所有写操作先生成预览，确认后才落库，批量导入支持 dry-run
- **多 Provider + 密钥加密**：API Key 只以 AES-256-GCM 密文入库（主密钥来自 `APP_SECRET` 或本地自动生成文件），接口只返回打码值；出站请求强制校验 URL，拒绝本机/内网/保留地址
- **儿童隐私脱敏**：发送给第三方模型前，本地把姓名、学校、班级、学号、电话、邮箱、地址等替换成可逆占位符（magpie 架构：稳定、可逆、流式分片安全），模型回复时自动还原；支持 `off / standard / strict` 三级，可选接入 AstrLink Guard 本地模型。详见 [docs/agent-privacy.md](docs/agent-privacy.md)
- **命令行 / Agent 接口**：`cli/` 提供 `oa` 命令（CLI-Anything 风格），所有命令支持 `--json`，可被外部 AI Agent 直接调用；配套 Skill 见 `cli/overachievers_cli/skills/overachievers-cli/SKILL.md`
- **数据备份**：一键导出全部数据为 JSON 备份文件；导入备份文件即可整库恢复
- **访问密码（可选）**：设置 `APP_PASSWORD` 后需登录，适合暴露公网时开启

## 数据说明

- 所有数据存在 **一个 SQLite 文件** 里（`data/overachievers.db`），成绩、错题的图片在 `data/uploads/`
- 备份 = 复制 `data` 目录，或直接用系统内「设置 → 数据备份」导出 JSON
- 数据完全保存在你自己的机器上，不经过任何第三方
- **智能助手的隐私说明**：不配置 AI 机器人时，该功能完全不工作，无任何外部请求；配置后，发送给 AI 的文本会先经过本地脱敏（孩子姓名、学校、电话等替换为占位符），再提交给你所配置的大模型服务商，模型返回的占位符在本地还原；API Key 以密文保存在你自己的数据库里
- **主密钥**：加密 Key 的主密钥默认生成在 `data/.app_secret`，迁移或备份数据时请一并保留；丢失后已存的 API Key 需要重新填写

## 安全设计

- **鉴权**：除登录与健康检查外，所有接口都要求登录；`APP_PASSWORD` 为空时局域网内免登录，适合纯家庭私用
- **密钥加密**：API Key 以 AES-256-GCM 密文入库（缺少 `cryptography` 时降级为 HMAC-SHA256 流加密），主密钥存于 `data/.app_secret`；接口与日志只出现打码值
- **出站校验**：调用模型前强制校验 URL，拒绝本机、内网与保留地址；不跟随重定向、不读取环境代理
- **写操作保护**：智能前台的写操作先存为待确认，需你在对话中明确确认后才执行，30 分钟过期且不可重放
- **上传与导入限制**：图片单张 15MB、备份文件 50MB，均分块读取，避免占满内存
- **登录限流**：同一 IP 5 分钟内失败 5 次即临时锁定
- **CORS 收敛**：默认只允许本地开发端口，生产同源访问；需要时用 `CORS_ORIGINS` 覆盖
- **前端渲染安全**：AI 回复先整体转义再渲染，不解析内联 HTML 与链接

## Docker 部署

### 方式一：直接使用镜像（无需源码，推荐）

镜像已发布到 ghcr.io，支持 amd64 / arm64 双架构：

```bash
docker run -d \
  --name overachievers \
  -p 8100:8100 \
  -v ./data:/app/data \
  -e TZ=Asia/Shanghai \
  --restart unless-stopped \
  ghcr.io/xuhaosl/overachievers:latest
```

或写成 docker-compose.yml：

```yaml
services:
  overachievers:
    image: ghcr.io/xuhaosl/overachievers:latest
    container_name: overachievers
    ports:
      - "8100:8100"
    volumes:
      - ./data:/app/data
    environment:
      - TZ=Asia/Shanghai
      # - APP_PASSWORD=你的密码    # 仅暴露公网时需要，见下文
    restart: unless-stopped
```

浏览器打开 `http://<NAS的IP>:8100` 即可使用。

### 方式二：从源码构建

```bash
git clone https://github.com/xuhaosl/overachievers.git
cd overachievers
docker compose up -d --build
```

### 方式三：NAS 图形界面

提供 Docker 图形界面的 NAS 一般支持两种方式：

1. **Compose 项目**：Docker → Compose → 新建，粘贴方式一的 YAML，启动
2. **本地镜像导入**：
   - 在电脑上执行 `docker build -t overachievers:latest .`，再 `docker save -o overachievers.tar overachievers:latest`
   - 把 `overachievers.tar` 拷进 NAS，Docker → 镜像 → 本地导入
   - 用该镜像创建容器：
     - 端口映射：`8100 -> 8100`
     - 文件夹映射：在 NAS 上建一个空文件夹映射到容器 `/app/data`
     - 环境变量（可选）：`APP_PASSWORD=你的密码`、`TZ=Asia/Shanghai`

### 访问密码（可选）

默认局域网内无需登录。若要把服务暴露到公网，设置环境变量 `APP_PASSWORD`（或 `docker-compose.yml` 旁放 `.env` 文件），打开页面时会先要求输入密码。

### 应用内一键升级（v1.0.1+）

运行中的容器即可自助升级，无需删镜像重建：**数据备份 → 版本与升级 → 检查更新 → 一键升级**。升级由 Watchtower（HTTP API 手动触发模式）完成：拉取 ghcr.io 最新镜像并重建容器，`/app/data` 数据目录不受影响。版本号由仓库根目录 `VERSION` 文件定义，CI 构建时注入镜像。

要启用一键升级，把 compose 改为如下结构（watchtower 通过内网调用，不对外暴露端口；token 请改成一个自己的随机字符串）：

```yaml
services:
  overachievers:
    image: ghcr.io/xuhaosl/overachievers:latest
    container_name: overachievers
    ports:
      - "8100:8100"
    volumes:
      - ./data:/app/data
    environment:
      - TZ=Asia/Shanghai
      - WATCHTOWER_TOKEN=请改成随机字符串
    labels:
      - com.centurylinklabs.watchtower.enable=true
    restart: unless-stopped

  watchtower:
    image: containrrr/watchtower
    container_name: watchtower
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
    environment:
      - TZ=Asia/Shanghai
      - WATCHTOWER_LABEL_ENABLE=true          # 只监控带上面 label 的容器
      - WATCHTOWER_HTTP_API_UPDATE=true       # 开启 HTTP API 手动触发（1.7.1 实测）
      - WATCHTOWER_HTTP_API_TOKEN=请改成随机字符串   # 与应用侧 WATCHTOWER_TOKEN 一致
      - WATCHTOWER_CLEANUP=true               # 升级后自动删旧镜像
    restart: unless-stopped
```

## 本地运行

```bash
# 后端（端口 8100，首次启动自动建库）
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8100

# 前端（可选，仓库已带构建产物；改代码时才需要）
cd frontend
npm install
npm run build   # 产物复制到 backend/static 后由后端统一提供服务
```

浏览器打开 `http://127.0.0.1:8100` 即可使用。

### 命令行（可选）

```bash
pip install -e ./cli          # 安装 oa 命令
export OA_BASE_URL=http://127.0.0.1:8100
oa health
oa --json children list
oa status child --name 小明
oa agent chat --bot-id 1 "分析一下最近的数学成绩" --show-steps
```

完整命令与 JSON 事件格式见 [`cli/overachievers_cli/skills/overachievers-cli/SKILL.md`](cli/overachievers_cli/skills/overachievers-cli/SKILL.md)。

### 测试

```bash
cd backend && python -m unittest discover -s tests -v
```

## 技术栈

后端 Python FastAPI + SQLAlchemy + SQLite；前端 Vue3 + Element Plus + ECharts；支持 Docker 单容器部署，也可直接 uvicorn 运行。

## License

[MIT](LICENSE)
