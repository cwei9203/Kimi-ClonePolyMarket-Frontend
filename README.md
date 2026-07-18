# ClonePolyMarket Frontend

娱乐版 Polymarket 克隆的前端：Next.js 15（App Router）+ Tailwind CSS v4，亮/暗双主题。
配套后端：[Kimi-ClonePolyMarket-Backend](https://github.com/cwei9203/Kimi-ClonePolyMarket-Backend)。

浏览器不直接访问后端：`app/api/[...path]/route.ts` 是同源 BFF 代理，
把 `/api/*` 在运行时转发到后端（session cookie 全程同源，无需 CORS 配置）。

## 运行

```bash
npm install
# 后端地址（默认 http://localhost:4000）
export API_INTERNAL_URL=http://localhost:4000
npm run dev      # http://localhost:3000
# 或
npm run build && npm start
```

## Docker

```bash
docker build -t clonepolymarket-frontend .
docker run -e API_INTERNAL_URL=http://backend:4000 -p 3000:3000 clonepolymarket-frontend
```

镜像基于 `node:24-alpine` 多阶段构建（Next.js standalone 输出），
`API_INTERNAL_URL` 为运行时变量，容器编排时指向 backend 服务名即可。

## 页面

- `/` 市场列表（按 24h 成交量）
- `/market/[id]` 市场详情 + 下注面板
- `/portfolio` 我的注单（待结算 / 已结算）
- `/leaderboard` 积分排行榜
- `/login` `/register`
