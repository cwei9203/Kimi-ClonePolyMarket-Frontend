// BFF 代理：浏览器只跟同源 Next.js 通信，/api/* 在运行时转发到后端，
// 避免跨域 cookie（SameSite=None）和 CORS 配置，后端地址运行时环境变量可配。
const BACKEND = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000";

async function proxy(req: Request, ctx: { params: Promise<{ path?: string[] }> }) {
  const { path = [] } = await ctx.params;
  const incoming = new URL(req.url);
  const url = `${BACKEND}/api/${path.join("/")}${incoming.search}`;

  const headers = new Headers();
  const ct = req.headers.get("content-type");
  if (ct) headers.set("content-type", ct);
  headers.set("cookie", req.headers.get("cookie") ?? "");

  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  const upstream = await fetch(url, {
    method: req.method,
    headers,
    body: hasBody ? await req.text() : undefined,
    redirect: "manual",
    cache: "no-store",
  });

  const out = new Headers();
  const outCt = upstream.headers.get("content-type");
  if (outCt) out.set("content-type", outCt);
  for (const sc of upstream.headers.getSetCookie()) {
    out.append("set-cookie", sc);
  }
  return new Response(await upstream.text(), { status: upstream.status, headers: out });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as DELETE };
