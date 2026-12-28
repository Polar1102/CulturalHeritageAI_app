# 文遗智识 APP 联调说明

本仓库根目录是 Expo APP 前端，`backend/` 是 Spring Boot 后端，`database/` 是数据库脚本，`model-service/` 是识读服务源码，`model-examples/` 是三类识读返回样例。

## 环境准备

安装 Node.js 24、JDK 17 或更高版本、Apache Maven 3.9、MySQL 8.0、Python 3.12。手机预览使用与项目 SDK 匹配的 Expo Go。首次启动需要联网安装 npm、Maven 和 Python 依赖。

数据库新建 `heritage_demo`，按以下顺序在该库执行脚本。对新库执行一次。

1. `database/mysql/01_schema.sql`
2. `database/mysql/06_embroidery_facepaint.sql`
3. `database/mysql/02_procedures.sql`
4. `database/mysql/03_triggers.sql`
5. `database/mysql/08_frontend_demo.sql`

## 启动

在 `backend/` 将 `.env.example` 复制为 `.env`，设置本机 MySQL 账号、密码和随机 `JWT_SECRET`。把文件中的变量加载到当前终端环境后，执行 `.\mvnw.cmd spring-boot:run`。用 `http://127.0.0.1:18080/actuator/health` 检查状态。

在仓库根目录执行 `npm ci`。将 `.env.example` 复制为 `.env.local`，设置 `EXPO_PUBLIC_DATA_SOURCE=api` 和后端地址，再执行 `npx expo start --go`。手机测试时，两个前端 API 地址需使用手机可访问的电脑局域网 IP，后端需监听相应网卡。

识读服务在 `model-service/` 运行 `start.bat`。真实调用需要在其本地 `.env` 配置由服务提供者授权的云端密钥，可能计费。密钥仅保留在服务端。没有密钥时可以运行 `.venv\Scripts\python.exe -m unittest` 验证离线接口。后端通过 `AI_MODEL_URL` 调用识读服务的 `/predict/file`。

演示账号和数据库、后端的详细步骤见 `README.md` 与 `backend/.env.example`。知识搜索和图谱还分别需要 Elasticsearch 和 Neo4j。拉取源码后须在本机完成上述服务配置，才能验证所有数据功能。
