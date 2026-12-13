import type { Metadata } from "next";
import Link from "next/link";
import { css, cx } from "@/styled-system/css";
import { container, section, stack } from "@/styles/recipes";
import { Button } from "@/components/ui/button";

/**
 * Offline fallback page (Issue #61).
 *
 * `public/sw.js` serves this page (precached at install) when a
 * navigation fails both the network and the cache. Utility page —
 * intentionally not in the sitemap and kept light (no images, no data
 * fetches) so it always loads from the cache.
 */
export const metadata: Metadata = {
  title: "オフラインです",
  description: "ネットワークに接続していないため、このページを表示できません。",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <section className={cx(section({ variant: "flow" }))}>
        <div className={cx(stack({ gap: 4 }))}>
          <p
            className={css({
              fontSize: "xs",
              color: "fg.muted",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            })}
          >
            Offline
          </p>
          <h1
            className={css({
              fontSize: { base: "2xl", md: "3xl" },
              fontWeight: "semibold",
              lineHeight: "tight",
              color: "fg.DEFAULT",
            })}
          >
            オフラインです
          </h1>
          <p className={css({ color: "fg.muted", lineHeight: "relaxed", maxW: "48ch" })}>
            ネットワークに接続していないため、このページを表示できませんでした。
            すでに見たページや、サイトの一部はオフラインでも表示できます。
            接続を回復してから、もう一度お試しください。
          </p>
          <div>
            <Button asChild variant="outline" size="md">
              <Link href="/">トップへ戻る</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
