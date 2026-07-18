import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 仅 Docker 构建时产出 standalone（本地 next start 与其不兼容）
  output: process.env.BUILD_STANDALONE === "1" ? "standalone" : undefined,
};

export default nextConfig;
