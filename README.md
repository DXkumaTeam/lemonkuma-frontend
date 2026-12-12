# lemonkuma-frontend

Lemonkuma Prober 的浏览器界面：授权同意页（`/authorize`）、设备码确认页（`/device`）、应用控制台（`/console`）与绑定结果页（`/bind`）。纯静态 SPA：SvelteKit + `adapter-static`（`index.html` 回落），所有数据经 `fetch` 打后端 JSON API。

后端接口契约见 lemonkuma-prober 仓库的 `docs/frontend-contract.md`；两者同域部署，前端占页面路径，后端占 `/api`、`/oauth` 与 `/.well-known`。

## 开发

```bash
cp .env.example .env      # 填 API_ORIGIN 与 KUMA_USER（后端里的用户 id 或显示名）
npm install
npm run dev
```

`KUMA_USER` 只由开发代理注入；生产由前置代理或页面右上角的「占位登录」输入框提供 `X-Kuma-User`。

## 构建

```bash
BASE_PATH=/v1 npm run build   # 产物在 build/；与后端 Hosting__PathBase 保持一致
npm run preview               # 本地预览产物
```

`BASE_PATH` 决定所有页面与资源的挂载前缀，留空即域名根。

## 质量

```bash
npm run check   # svelte-check（类型）
npm run lint    # prettier + eslint
npm test        # vitest
npm run test:e2e  # Playwright：自动起 Postgres 测试库与后端
```

E2E 默认从同级 `../lemonkuma` 检出后端；可用 `LEMONKUMA_DIR` 指定，Postgres 连接读 `PGHOST`/`PGUSER`/`PGPASSWORD`。CI 的 `e2e` job 需要 `LEMONKUMA_REPO_TOKEN` secret（对私有后端仓只读的 fine-grained token）。

## 部署

默认随后端一起发布：后端镜像构建时按 `FRONTEND_SHA` 从本仓取提交、`BASE_PATH=/v1` 构建并打进 `wwwroot`，页面与 API 同容器同源。

也可以只发布静态产物：把 `build/` 交给 nginx 等静态服务器，页面路由回落 `index.html`，`/api`、`/oauth`、`/.well-known` 反代给 Lemonkuma 后端（参考后端 README 的 nginx 示例）。静态服务器需要转发 `X-Forwarded-Proto/Host/Prefix` 或由网关注入 `X-Kuma-User`。

## 技术栈

Svelte 5 + SvelteKit、Tailwind CSS 4、shadcn-svelte（lyra 样式）、lucide 图标（`@lucide/svelte`）。

## License

[AGPL-3.0-or-later](LICENSE)。
