import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

// Issue #52: バンドル分析。`ANALYZE=true bun run build` でレポート HTML を出力する。
// 無効時 (通常 build) は passthrough で build 出力に影響しない。
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

// GitHub Pages (https://ido-bata.github.io/) への静的配信用設定。
// 詳細: docs/release.md, docs/architecture.md
const nextConfig: NextConfig = {
  // 静的書き出し。`next build` の出力が `out/` に生成され、そのまま GitHub Pages に配信できる。
  output: "export",

  // GitHub Pages は URL rewrite を持たないので、`/about` のような
  // 直アクセスは静的書き出しの `/about.html` を見つけられず 404 になる。
  // `trailingSlash: true` を指定すると Next.js が `/about/index.html`
  // を出力し、Pages が `/about/` に直接配信してくれる形になる。
  // 公式 doc: node_modules/next/dist/docs/01-app/03-api-reference/
  //          05-config/01-next-config-js/trailingSlash.md
  // 公式 doc (static-exports 連携):
  //          node_modules/next/dist/docs/01-app/02-guides/static-exports.md
  trailingSlash: true,

  // ルート公開（ido-bata.github.io の organization page）なので basePath は不要。
  // basePath: "/<repo-name>",

  // `output: "export"` では next/image の最適化が動かないため、無効化して静的書き出しを通す。
  // 画像最適化が必要になったら docs/architecture.md#画像最適化の節に従ってカスタムローダーを導入する。
  //
  // `unoptimized: true` でも外部 URL の src は remotePatterns 検証の対象になる
  // (next/image は src 解決時にパターン照合を行うため)。運営者のプロフィール
  // 写真を Twitter から直接貼るために pbs.twimg.com のみ許可する。
  // 公式 doc: node_modules/next/dist/docs/02-pages/04-api-reference/
  //          01-components/image-legacy.md#remote-patterns
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pbs.twimg.com",
        pathname: "/profile_images/**",
      },
    ],
  },

  // Issue #170 / #23 機構変更: サイトは 2 つの root layout (日本語 `(site)`
  // + 英語 `(en)`) に分かれたため、単一 root layout を前提とする route-level
  // `not-found.tsx` ではグローバル 404 を構成できない。Next.js の
  // `global-not-found` convention (installed doc:
  // node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/
  // not-found.md) で `src/app/global-not-found.tsx` をフル HTML ドキュメント
  // として出力する。experimental フラグなので bump 時に挙動を再確認すること。
  experimental: {
    globalNotFound: true,
  },
};

export default withBundleAnalyzer(nextConfig);
