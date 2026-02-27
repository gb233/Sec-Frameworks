# 安规框架集成平台 API 文档

## 基础信息

- **Base URL**: `http://localhost:3001/api/v1`
- **Content-Type**: `application/json`

## 响应格式

所有 API 响应都遵循以下格式：

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": "2024-01-01T00:00:00.000Z",
    "version": "1.0.0",
    "total": 100,
    "page": 1,
    "limit": 20
  }
}
```

错误响应：

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description",
    "details": { ... }
  },
  "meta": { ... }
}
```

## API 端点

### 健康检查

```
GET /health
```

检查服务健康状态。

**响应示例：**

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "version": "1.0.0",
    "timestamp": "2024-01-01T00:00:00.000Z"
  }
}
```

### 框架列表

```
GET /api/v1/frameworks
```

获取所有安全框架列表。

**响应示例：**

```json
{
  "success": true,
  "data": [
    {
      "id": "mlps-2.0",
      "name": "等级保护 2.0",
      "fullName": "信息安全技术 网络安全等级保护基本要求",
      "version": "2.0",
      "type": "compliance",
      "domain": "infrastructure",
      "description": "..."
    }
  ],
  "meta": {
    "total": 6,
    "timestamp": "2024-01-01T00:00:00.000Z",
    "version": "1.0.0"
  }
}
```

### 框架详情

```
GET /api/v1/frameworks/:id
```

获取特定框架的详细信息。

**参数：**

- `id` (path): 框架 ID，如 `mlps-2.0`, `owasp-asvs`

**响应示例：**

```json
{
  "success": true,
  "data": {
    "id": "mlps-2.0",
    "name": "等级保护 2.0",
    "sections": [
      {
        "id": "physical",
        "code": "8.1.1",
        "name": "安全物理环境",
        "requirements": [...]
      }
    ]
  }
}
```

### 框架要求列表

```
GET /api/v1/frameworks/:id/requirements
```

获取特定框架的所有要求。

**参数：**

- `id` (path): 框架 ID

### 映射列表

```
GET /api/v1/mappings
```

获取所有框架映射。

**响应示例：**

```json
{
  "success": true,
  "data": [
    {
      "id": "mapping-mlps20-asvs",
      "sourceFramework": "mlps-2.0",
      "targetFramework": "owasp-asvs",
      "quality": "high",
      "type": "direct",
      "mappings": [...]
    }
  ]
}
```

### 特定映射查询

```
GET /api/v1/mappings/:source/:target
```

获取两个框架之间的映射。

**参数：**

- `source` (path): 源框架 ID
- `target` (path): 目标框架 ID

**示例：**

```
GET /api/v1/mappings/mlps-2.0/owasp-asvs
```

### 搜索

```
GET /api/v1/search?q={query}&framework={frameworks}&page={page}&limit={limit}
```

全局搜索安全要求。

**查询参数：**

- `q`: 搜索关键词
- `framework`: 框架 ID 列表，逗号分隔
- `page`: 页码，默认 1
- `limit`: 每页数量，默认 20

**示例：**

```
GET /api/v1/search?q=身份认证&framework=mlps-2.0,owasp-asvs&page=1&limit=10
```

### 差距分析

```
POST /api/v1/gap-analysis
```

执行两个框架间的差距分析。

**请求体：**

```json
{
  "baselineFramework": "mlps-2.0",
  "targetFramework": "owasp-asvs"
}
```

**响应示例：**

```json
{
  "success": true,
  "data": {
    "id": "gap-123456",
    "baselineFramework": "mlps-2.0",
    "targetFramework": "owasp-asvs",
    "analysisDate": "2024-01-01T00:00:00.000Z",
    "coverage": {
      "totalRequirements": 50,
      "coveredRequirements": 35,
      "partiallyCovered": 5,
      "uncoveredRequirements": 10,
      "coveragePercentage": 70
    },
    "gaps": [...],
    "recommendations": [...]
  }
}
```

## 框架 ID 列表

### 中国框架

| ID | 名称 |
|----|------|
| `mlps-2.0` | 等级保护 2.0 |
| `guomi-sm` | 国密算法体系 |
| `dsl-compliance` | 数据安全法合规框架 |
| `pipl-compliance` | 个人信息保护法合规框架 |

### 国际框架

| ID | 名称 |
|----|------|
| `owasp-samm` | OWASP SAMM |
| `owasp-asvs` | OWASP ASVS |

## 错误代码

| 代码 | 描述 | HTTP 状态 |
|------|------|-----------|
| `FRAMEWORK_NOT_FOUND` | 框架不存在 | 404 |
| `MAPPING_NOT_FOUND` | 映射不存在 | 404 |
| `INVALID_PARAMETERS` | 参数无效 | 400 |
| `INTERNAL_ERROR` | 内部错误 | 500 |
