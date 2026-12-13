import type { Metadata } from "next";
import { css, cx } from "@/styled-system/css";
import { container, grid, section, stack } from "@/styles/recipes";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { DiscordIcon } from "@/components/ui/DiscordIcon";
import { DISCORD_INVITE } from "@/lib/env";
import { CONTACT_CHANNELS, CONTACT_FORM_STUB } from "@/content/contact";

export const metadata: Metadata = {
  title: "お問い合わせ",
  description:
    "ido-bata コミュニティへのお問い合わせ。Discord サーバが基本の窓口です。サイトやプロジェクトに関する不具合は GitHub Issues でも受け付けています。",
};

/**
 * /contact — contact channels.
 *
 * Static-safe boundary (spec `docs/spec/site-expansion-0-6-0.md` §B2,
 * issue #43): the Discord server is the primary channel; public GitHub
 * Issues cover site / project feedback. The form below is a
 * NON-SUBMITTING stub — it exists so that activating an external form
 * service (account / registration approval pending on the operations
 * side, see `src/content/contact.ts`) is a data change, not a redesign.
 * The honeypot input is wired per CONTACT_FORM_STUB but the submit
 * button stays disabled until a real endpoint exists.
 *
 * Refs: issue #43.
 */
export default function ContactPage() {
  const invite = DISCORD_INVITE;

  return (
    <main id="main" tabIndex={-1} className={cx(container({ size: "content" }))}>
      <Breadcrumb items={[{ href: "/", label: "ホーム" }, { label: "お問い合わせ" }]} />

      <section aria-labelledby="contact-heading" className={cx(section({ variant: "flow" }))}>
        <div className={cx(grid({ cols: 12, gap: 6 }))}>
          <div className={cx(stack({ gap: 4 }), css({ gridColumn: { base: "1", md: "span 7" } }))}>
            <p
              className={css({
                fontSize: "xs",
                fontWeight: "medium",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                color: "fg.muted",
              })}
            >
              Contact
            </p>
            <h1
              id="contact-heading"
              className={css({
                fontSize: { base: "3xl", md: "4xl" },
                fontWeight: "bold",
                lineHeight: "tight",
                letterSpacing: "-0.02em",
                color: "fg.DEFAULT",
              })}
            >
              お問い合わせ
            </h1>
            <p
              className={css({
                fontSize: "md",
                color: "fg.muted",
                lineHeight: "relaxed",
                maxW: "48ch",
              })}
            >
              ご質問・ご相談・参加のご挨拶は、Discord
              サーバが基本の窓口です。サイトやプロジェクトに関する不具合は GitHub Issues
              でも受け付けています。
            </p>
          </div>
        </div>
      </section>

      <section aria-label="連絡先" className={cx(section({ variant: "flow" }))}>
        <ul
          className={cx(
            css({
              display: "grid",
              gap: "5",
              gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" },
              listStyle: "none",
              padding: 0,
              margin: 0,
            }),
          )}
        >
          {CONTACT_CHANNELS.map((channel) => {
            const href = channel.id === "discord" ? invite : channel.href;
            return (
              <li
                key={channel.id}
                className={cx(
                  stack({ gap: 2 }),
                  css({
                    bg: "bg.subtle",
                    borderRadius: "lg",
                    padding: { base: "5", md: "6" },
                    gridColumn: channel.primary ? { base: "1", md: "span 2" } : undefined,
                  }),
                )}
              >
                <h2
                  className={css({
                    display: "flex",
                    alignItems: "center",
                    gap: "2",
                    fontSize: "lg",
                    fontWeight: "bold",
                    color: "fg.DEFAULT",
                  })}
                >
                  {channel.id === "discord" ? <DiscordIcon size={20} /> : null}
                  {channel.title}
                  {channel.primary ? (
                    <span
                      className={css({
                        fontSize: "xs",
                        fontWeight: "medium",
                        paddingX: "2",
                        paddingY: "0.5",
                        borderRadius: "full",
                        bg: "accent.DEFAULT",
                        color: "accent.fg",
                      })}
                    >
                      基本
                    </span>
                  ) : null}
                </h2>
                <p
                  className={css({
                    fontSize: "md",
                    color: "fg.muted",
                    lineHeight: "relaxed",
                    margin: 0,
                  })}
                >
                  {channel.description}
                </p>
                {href ? (
                  <div className={css({ marginTop: "2" })}>
                    {channel.id === "discord" ? (
                      <a
                        href={href}
                        className={css({
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "2",
                          height: "10",
                          paddingX: "4",
                          fontSize: "sm",
                          fontWeight: "medium",
                          borderRadius: "full",
                          bg: "accent.DEFAULT",
                          color: "accent.fg",
                          textDecoration: "none",
                          _hover: { bg: "accent.700" },
                        })}
                      >
                        <DiscordIcon size={16} />
                        Discord サーバに参加
                      </a>
                    ) : (
                      <a
                        href={href}
                        className={css({
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "2",
                          height: "10",
                          paddingX: "4",
                          fontSize: "sm",
                          fontWeight: "medium",
                          borderRadius: "full",
                          bg: "bg.canvas",
                          color: "fg.DEFAULT",
                          border: "1px solid",
                          borderColor: "border",
                          textDecoration: "none",
                          _hover: { bg: "bg.muted" },
                        })}
                      >
                        Issues を開く
                      </a>
                    )}
                  </div>
                ) : (
                  <p className={css({ fontSize: "sm", color: "fg.subtle", margin: 0 })}>
                    招待リンクは準備中です。
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="contact-form-heading" className={cx(section({ variant: "flow" }))}>
        <form
          className={cx(
            stack({ gap: 4 }),
            css({
              bg: "bg.subtle",
              borderRadius: "lg",
              padding: { base: "5", md: "6" },
              maxWidth: "640px",
            }),
          )}
        >
          <h2
            id="contact-form-heading"
            className={css({ fontSize: "lg", fontWeight: "bold", color: "fg.DEFAULT" })}
          >
            {CONTACT_FORM_STUB.title}
          </h2>
          <p
            role="status"
            className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed", margin: 0 })}
          >
            {CONTACT_FORM_STUB.statusNote}
          </p>

          {CONTACT_FORM_STUB.fields.map((field) => (
            <div key={field.id} className={cx(stack({ gap: 1 }))}>
              <label
                htmlFor={field.id}
                className={css({ fontSize: "sm", fontWeight: "medium", color: "fg.DEFAULT" })}
              >
                {field.label}
              </label>
              {field.type === "textarea" ? (
                <textarea
                  id={field.id}
                  name={field.name}
                  required={field.required}
                  disabled
                  rows={5}
                  className={css({
                    width: "100%",
                    padding: "3",
                    fontSize: "md",
                    color: "fg.DEFAULT",
                    bg: "bg.canvas",
                    border: "1px solid",
                    borderColor: "border",
                    borderRadius: "md",
                    opacity: 0.7,
                  })}
                />
              ) : (
                <input
                  id={field.id}
                  name={field.name}
                  type={field.type}
                  required={field.required}
                  disabled
                  className={css({
                    width: "100%",
                    height: "10",
                    paddingX: "3",
                    fontSize: "md",
                    color: "fg.DEFAULT",
                    bg: "bg.canvas",
                    border: "1px solid",
                    borderColor: "border",
                    borderRadius: "md",
                    opacity: 0.7,
                  })}
                />
              )}
            </div>
          ))}

          {/* Honeypot: hidden from users and assistive tech, bots fill it. */}
          <div
            aria-hidden="true"
            className={css({
              position: "absolute",
              width: "1px",
              height: "1px",
              overflow: "hidden",
              clipPath: "inset(50%)",
              whiteSpace: "nowrap",
            })}
          >
            <label htmlFor={CONTACT_FORM_STUB.honeypot.name}>
              {CONTACT_FORM_STUB.honeypot.label}
            </label>
            <input
              id={CONTACT_FORM_STUB.honeypot.name}
              name={CONTACT_FORM_STUB.honeypot.name}
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <button
            type="submit"
            disabled
            aria-disabled="true"
            className={css({
              alignSelf: "flex-start",
              display: "inline-flex",
              alignItems: "center",
              height: "10",
              paddingX: "4",
              fontSize: "sm",
              fontWeight: "medium",
              borderRadius: "full",
              bg: "bg.muted",
              color: "fg.subtle",
              border: "1px solid",
              borderColor: "transparent",
              cursor: "not-allowed",
            })}
          >
            {CONTACT_FORM_STUB.submitLabel}
          </button>

          <p
            className={css({ fontSize: "sm", color: "fg.muted", lineHeight: "relaxed", margin: 0 })}
          >
            送信内容のお取り扱いについては
            <a
              href={CONTACT_FORM_STUB.privacy.href}
              className={css({
                color: "fg.DEFAULT",
                textDecoration: "underline",
                textDecorationColor: "border",
                _hover: { color: "accent.DEFAULT" },
              })}
            >
              {CONTACT_FORM_STUB.privacy.label}
            </a>
            をご確認ください。
          </p>
        </form>
      </section>
    </main>
  );
}
