# Apache 静态网站部署与发布交付说明

- **目标域名**：`https://freeairport.blog/`
- **静态构建目录**：`dist/`（包含 109 个静态 HTML 页面、`_astro/` 资源、`brand/` 原创 SVG、`pagefind/` 静态全文搜索索引、`robots.txt`、`llms.txt` 与 `sitemap-index.xml`）
- **当前交付状态**：**待审核私有静态交付包（`private_review_package`）**。当前未在真实 Apache 生产服务器实测，且尚未获得公开发布授权。

## 1. 部署前安全边界

禁止将以下私有与工程内部文件上传至 Apache 公开文档根目录（DocumentRoot）：
- `private-data/`
- `reports/`
- `docs/`
- `scripts/`、`tests/`、`src/`、`node_modules/`
- 根目录所有内部审计报告（`DATA-AUDIT.md`、`SITE-DNA.md`、`SEO-AUDIT.md`、`*.csv`、`*.json`）

**仅上传 `dist/` 目录内的内容**至 Apache 的站点根目录。

## 2. `.htaccess` 配置启用

将 `docs/.htaccess.example` 复制为站点根目录的 `.htaccess`，并根据服务器实际启用的模块（`mod_rewrite`、`mod_deflate`、`mod_expires`、`mod_headers`）检查：
- 所有指令均采用 `<IfModule>` 保护，避免因缺失模块导致 HTTP 500。
- **私有预览阶段**：取消 `Header set X-Robots-Tag "noindex, nofollow"` 注释，或使用 Apache Basic Auth 保护目录。
- **正式公开发布阶段**：在获得明确授权后，确认 `src/data/site.ts` 中 `publishMode` 为 `production_public`，重新执行 `npm run build`，取消 `.htaccess` 中 HTTPS/规范域名 301 跳转注释，并移除 `X-Robots-Tag`。

## 3. 回滚方案

建议每次发布前将旧版 DocumentRoot 打包备份为 `backup-YYYYMMDD.tar.gz`，或采用目录软链接切换（`releases/v1.0/` -> `current/`），出现异常时 10 秒内切回上一版本。
