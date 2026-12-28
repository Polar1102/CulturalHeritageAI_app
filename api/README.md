# 后端接口层

复制 `.env.example` 为 `.env.local`，把 `EXPO_PUBLIC_API_BASE_URL` 改为真实后端地址。
模拟模式保持 `EXPO_PUBLIC_DATA_SOURCE=mock`；开始联调后再改为 `api`。

统一入口：

- `authApi`：登录、注册、退出、当前用户、修改资料
- `recognitionApi`：上传图片、查询任务结果、识读历史
- `knowledgeApi`：知识查询、详情、图谱及条目增删改
- `worksApi`：作品列表、详情、发布、修改、删除及收藏
- `feedbackApi`：识读反馈提交与查询

所有请求由 `client.ts` 统一处理服务器地址、超时、Bearer Token 和错误格式。业务数据类型统一从 `@/types` 导入。

## 与后端阶段报告的对应关系

已经按报告明确的约定完成：

- `POST /auth/register`、`POST /auth/login`，登录结果保存 JWT；
- 每次受保护请求自动携带 `Authorization: Bearer <token>`；
- 收到 401 时清除失效令牌和前端登录状态；
- `POST /upload` 使用 `multipart/form-data`，文件字段名为 `file`；
- 识别流程先上传图片，再调用 `POST /recognition/upload`；
- 前端品类 `ceramic / face` 自动转换为后端 `porcelain / facepaint`；
- 后端返回的 `/uploads/**` 相对路径自动拼接资源服务器地址。

报告没有给出完整路径或响应 JSON 的部分仍属于待确认项：识别历史、知识条目增删改、识别反馈、收藏接口响应以及作品接口的完整 DTO。相关路径集中在 `config.ts`，获得后端源码或 OpenAPI 文档后只需在接口层修正，不需要改页面。

真机或模拟器调试时，`localhost` 指向手机/模拟器本身，必须把地址替换为后端电脑的局域网 IP；Web 预览才可直接使用 `localhost`。

## 可替换数据服务

页面统一通过 `services/data` 读取数据，不再直接依赖演示常量：

- `EXPO_PUBLIC_DATA_SOURCE=mock`：使用集中管理的模拟数据，适合展示和离线开发。
- `EXPO_PUBLIC_DATA_SOURCE=api`：使用上述后端接口；同时必须配置 `EXPO_PUBLIC_API_BASE_URL`。

两种数据源实现同一份 `HeritageDataService` 接口，因此切换时不需要修改页面代码。
