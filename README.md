# 安规框架集成平台 (Security Framework Integration Platform - SFIP)

一个开源的安全框架映射平台，整合国际主流安全标准与中国特有安全合规体系。

## 项目愿景

类似于 [SAMMY](https://sammy.codific.com/) 和 [OpenCRE](https://opencre.org/)，安规框架集成平台致力于：

1. **统一安全标准**：整合国际安全框架与中国安全合规要求
2. **智能框架映射**：通过 CRE (Common Requirements Enumeration) 实现框架间自动映射
3. **合规差距分析**：自动化识别不同框架间的合规差距
4. **本土化支持**：深度支持等级保护、国密算法、数据安全法等中国特有标准

## 核心功能

### 支持的框架

#### 国际框架
- OWASP SAMM (Software Assurance Maturity Model)
- OWASP ASVS (Application Security Verification Standard)
- NIST SSDF (Secure Software Development Framework)
- NIST CSF 2.0 (Cybersecurity Framework)
- NIST SP 800-53/800-171
- ISO 27001:2022 / ISO 27002:2022
- CIS Critical Security Controls
- Cloud Controls Matrix (CCM)

#### 中国框架
- **等级保护 2.0** (GB/T 22239-2019)
- **国密算法体系** (SM2/SM3/SM4/SM9)
- **数据安全法合规框架**
- **个人信息保护法 (PIPL) 合规框架**
- **网络安全法合规框架**
- **关键信息基础设施安全保护条例**

### 映射类型

1. **标准映射**：通过 OpenCRE 进行框架间标准映射
2. **高质量直接映射**：专家验证的框架间直接映射
3. **超高质量映射**：支持自动化差距分析的直接映射

## 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                     前端展示层 (Next.js)                      │
├─────────────────────────────────────────────────────────────┤
│  框架浏览器  │  映射可视化  │  差距分析  │  合规报告  │  API控制台  │
├─────────────────────────────────────────────────────────────┤
│                     API 服务层 (Node.js)                      │
├─────────────────────────────────────────────────────────────┤
│  框架管理  │  映射引擎  │  搜索服务  │  分析引擎  │  报告生成  │
├─────────────────────────────────────────────────────────────┤
│                     数据存储层 (PostgreSQL)                   │
├─────────────────────────────────────────────────────────────┤
│  CRE核心库  │  框架定义  │  映射关系  │  用户数据  │  审计日志  │
└─────────────────────────────────────────────────────────────┘
```

## 数据模型

### CRE (Common Requirements Enumeration)

```typescript
interface CRE {
  id: string;              // 唯一标识符 (如 "742-770")
  name: string;            // 名称 (如 "身份认证")
  description: string;     // 详细描述
  category: string;        // 分类
  links: Link[];           // 关联关系
  tags: string[];          // 标签
  metadata: Record<string, any>;
}

interface Link {
  type: 'Contains' | 'Linked To' | 'Part Of' | 'Related';
  document: CRE | StandardSection;
}
```

### 框架定义

```typescript
interface SecurityFramework {
  id: string;              // 框架标识
  name: string;            // 框架名称
  version: string;         // 版本
  type: 'maturity' | 'control' | 'compliance';
  sections: FrameworkSection[];
  mappings: Mapping[];
}
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 初始化数据库

```bash
npm run db:migrate
npm run db:seed
```

### 启动开发服务器

```bash
npm run dev
```

### 访问服务

- 前端界面: http://localhost:3000
- API 文档: http://localhost:3000/api/docs

## 项目结构

```
├── apps/
│   ├── web/                 # Next.js 前端应用
│   └── api/                 # API 服务
├── packages/
│   ├── core/                # 核心数据模型和算法
│   ├── frameworks/          # 框架定义数据
│   │   ├── international/   # 国际框架
│   │   └── chinese/         # 中国框架
│   ├── mappings/            # 框架映射数据
│   └── ui/                  # 共享 UI 组件
├── docs/                    # 文档
└── scripts/                 # 数据导入/导出脚本
```

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

MIT License

## 相关资源

- [OpenCRE](https://opencre.org/)
- [OWASP SAMM](https://owaspsamm.org/)
- [等级保护 2.0](https://www.mps.gov.cn/)
- [国家密码管理局](https://www.oscca.gov.cn/)
