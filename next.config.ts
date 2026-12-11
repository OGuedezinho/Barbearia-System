import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Só no "npm run dev": deixa o celular na mesma rede Wi-Fi abrir o site
  // (ex.: http://192.168.2.18:3000). Não afeta o site publicado.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*"],
};

export default nextConfig;
