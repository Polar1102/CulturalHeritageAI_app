# 前后端联调检查清单

## 模型样图验收

收到样图后，把图片和 JSON 清单放在同一目录。清单示例中的名称和标签请替换成数据组实际提供的内容。只检查品类时可省略 `expectedPath`，需要核对细分类时填写品类之后的路径。

```json
[
  { "file": "porcelain.jpg", "expectedCategory": "瓷器", "expectedPath": ["青花"] },
  { "file": "embroidery.jpg", "expectedCategory": "刺绣" },
  { "file": "facepaint.jpg", "expectedCategory": "脸谱" }
]
```

启动联调后端并配置真实模型后，在 APP 前端目录运行。请使用测试账号，脚本会上传图片并生成测试识读记录。

```powershell
$env:HERITAGE_API_URL = 'http://127.0.0.1:18080/api'
$env:HERITAGE_TEST_USER = 'demo_visitor'
$env:HERITAGE_TEST_PASSWORD = '填写测试密码'
node --experimental-strip-types scripts/check-recognition.ts 'D:/验收样图/samples.json'
Remove-Item Env:HERITAGE_TEST_PASSWORD
```

脚本检查登录、图片上传、自动判断品类和首选结果。逐张输出通过或失败，任一样图失败时返回非零退出码。APP 的相册、相机和历史回看另做一次人工验收。知识表先核对实际列名、同义词和来源，再确定导入规则。

## 后端组需要提供

- 可访问的后端地址，例如 `http://192.168.1.10:8080/api`。
- 一份实际接口清单或 OpenAPI 文件。
- 测试账号，以及游客、设计师、专家三种角色的测试方式。
- 图片上传、作品、识别历史、反馈、知识搜索和图谱接口的真实 JSON 示例。
- AI 服务未启动时，后端返回的错误状态和提示内容。

## 前端开始联调前

- 将 `.env.example` 复制为 `.env.local`。
- 把 `EXPO_PUBLIC_DATA_SOURCE` 改为 `api`。
- Web 可使用 `localhost`；手机必须填写后端电脑的局域网 IP。
- 确认 `EXPO_PUBLIC_API_BASE_URL` 以 `/api` 结尾。
- 确认 `EXPO_PUBLIC_API_ASSET_BASE_URL` 不包含 `/api`。

## 每个功能的验收方法

- 登录：成功后获得 JWT；关闭并重新打开应用后，勾选“记住我”的账号仍保持登录。
- 权限：游客不能进入专家维护页面；过期 JWT 会自动退出登录。
- 识读图片：JPG、PNG、WebP，最大 8 MiB，短边至少 32 像素，总像素不超过 2000 万。
- 作品：新建、修改、公开/私密切换和删除后，刷新页面结果不丢失。
- 识读：上传图片后能获得任务编号、品类、最多三条候选属性路径和参考分。
- 反馈：正确、部分正确、错误三种反馈提交后，可在历史记录中重新读取。
- 搜索：输入中文关键词后返回真实知识内容，而不是本地演示卡片。
- 图谱：节点 ID 不为空，连线的起点和终点都能在节点列表中找到。
- 异常：后端关闭时页面显示错误和“重新加载”，不会白屏或一直转圈。

## 当前必须向后端确认的内容

- 识别历史、知识条目、反馈和收藏接口的最终路径。
- 列表接口返回数组还是分页对象。
- 作品和知识条目的完整字段名称。
- 注册时是否允许客户端直接选择专家角色。
- 专家材料上传、实名认证和知识审核的具体流程。
