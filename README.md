# 个人闪卡学习与记忆强化APP

基于间隔重复原理构建的科学复习体系，帮助用户高效学习和记忆。

## 功能特性

### 🎯 核心学习功能
- **自定义卡片创建**：支持文本、图片、音频三种内容形式
- **间隔重复算法**：基于SM-2算法和遗忘曲线，智能计算下次复习时间
- **三级评估体系**：标记卡片为"遗忘"、"模糊"或"掌握"，系统动态调整复习频率
- **每日复习提醒**：自动推送待复习卡片

### 📊 统计与报告
- **实时学习统计**：累计学习时长、卡片总数、掌握进度
- **掌握率趋势图**：可视化展示学习进步
- **周/月学习报告**：定期生成学习报告，支持PDF导出
- **数据导出**：支持JSON格式导出学习数据

### 👥 社区分享
- **卡片组发布**：用户可将卡片组发布到社区
- **管理员审核**：发布内容需经管理员审核
- **下载使用**：审核通过的卡片组可被其他用户下载使用
- **评分评价**：支持5星评分和文字评价

### 🔧 管理员功能
- **分类管理**：管理卡片分类
- **内容审核**：审核社区发布的卡片组
- **用户管理**：管理平台用户
- **数据统计**：查看平台活跃度统计

### ✅ 数据校验
- **空值校验**：卡片内容不能为空
- **格式限制**：文本长度、图片音频格式限制
- **输入验证**：所有用户输入都经过严格验证

## 技术栈

### 后端
- **框架**：Node.js + Express
- **数据库**：MongoDB + Mongoose
- **认证**：JWT + bcryptjs
- **文件上传**：Multer
- **安全**：Helmet + CORS + express-rate-limit
- **PDF生成**：jsPDF

### 前端
- **框架**：React 18 + Vite
- **UI组件**：Ant Design 5
- **路由**：React Router v6
- **HTTP请求**：Axios
- **图表**：Chart.js + react-chartjs-2
- **状态管理**：React Context

## 快速开始

### 环境要求
- Node.js >= 14.0.0
- MongoDB >= 4.0
- npm >= 6.0.0

### 安装依赖

```bash
# 安装根目录依赖
npm install

# 安装前后端所有依赖
npm run install:all
```

### 启动开发服务器

```bash
# 同时启动前后端
npm run dev

# 或分别启动
npm run dev:server  # 后端服务，端口5000
npm run dev:client  # 前端服务，端口5173
```

### 访问应用
- 前端：http://localhost:5173
- 后端API：http://localhost:5000/api

### 默认账户
- 管理员：admin / admin123456
- 普通用户：可自行注册

## 项目结构

```
.
├── client/                 # 前端应用
│   ├── src/
│   │   ├── components/     # 通用组件
│   │   ├── context/        # React Context
│   │   ├── pages/          # 页面组件
│   │   ├── services/       # API服务
│   │   ├── styles/         # 样式文件
│   │   └── utils/          # 工具函数
│   └── ...
├── server/                 # 后端服务
│   ├── config/             # 配置文件
│   ├── controllers/        # 控制器
│   ├── middleware/         # 中间件
│   ├── models/             # 数据模型
│   ├── routes/             # 路由
│   ├── utils/              # 工具函数
│   ├── public/             # 静态资源
│   └── ...
├── package.json            # 根目录配置
└── README.md
```

## API 接口

### 认证接口
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `POST /api/auth/logout` - 用户登出
- `GET /api/auth/me` - 获取当前用户信息

### 卡片组接口
- `GET /api/decks` - 获取我的卡片组
- `GET /api/decks/:id` - 获取卡片组详情
- `POST /api/decks` - 创建卡片组
- `PUT /api/decks/:id` - 更新卡片组
- `DELETE /api/decks/:id` - 删除卡片组
- `POST /api/decks/:id/publish` - 发布到社区

### 卡片接口
- `GET /api/cards/deck/:deckId` - 获取卡片组卡片
- `GET /api/cards/:id` - 获取卡片详情
- `POST /api/cards` - 创建卡片
- `POST /api/cards/batch` - 批量创建卡片
- `PUT /api/cards/:id` - 更新卡片
- `DELETE /api/cards/:id` - 删除卡片

### 学习接口
- `GET /api/study/review-cards` - 获取待复习卡片
- `POST /api/study/session` - 创建学习会话
- `PUT /api/study/session/:id/end` - 结束学习会话
- `POST /api/study/review` - 提交复习结果

### 社区接口
- `GET /api/community/decks` - 获取社区卡片组
- `GET /api/community/search` - 搜索社区卡片组
- `POST /api/community/decks/:id/download` - 下载卡片组
- `POST /api/community/decks/:id/rate` - 评分卡片组
- `POST /api/community/decks/:id/favorite` - 收藏/取消收藏

### 统计接口
- `GET /api/stats/overview` - 获取概览统计
- `GET /api/stats/mastery-trend` - 获取掌握率趋势
- `GET /api/stats/report` - 获取学习报告
- `GET /api/stats/report/pdf` - 生成PDF报告

### 管理员接口
- `GET /api/admin/pending-decks` - 获取待审核卡片组
- `PUT /api/admin/decks/:id/approve` - 审核通过
- `PUT /api/admin/decks/:id/reject` - 审核拒绝
- `GET /api/admin/activity-stats` - 获取活跃度统计
- `GET /api/admin/users` - 获取用户列表
- `PUT /api/admin/users/:id/disable` - 禁用用户
- `PUT /api/admin/users/:id/enable` - 启用用户

## 间隔重复算法

本系统采用SM-2算法（SuperMemo 2）的改进版本：

1. **质量评分**：
   - 遗忘 = 1分
   - 模糊 = 3分
   - 掌握 = 5分

2. **难度系数调整**：
   ```
   EF = EF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
   ```

3. **复习间隔计算**：
   - 第1次正确：1天后复习
   - 第2次正确：6天后复习
   - 第n次正确（n>2）：间隔 × 难度系数

4. **遗忘处理**：
   - 重置间隔为1天
   - 重置连续正确次数

## 开发说明

### 数据校验规则
- 卡片正面/背面：至少包含文本、图片或音频之一
- 文本内容：最多2000字符
- 卡片组名称：2-100字符
- 用户名：3-50字符
- 密码：至少6字符

### 代码规范
- 所有文件使用中文注释
- 异步操作使用 async/await
- 统一错误处理机制
- RESTful API 设计

## License

MIT
