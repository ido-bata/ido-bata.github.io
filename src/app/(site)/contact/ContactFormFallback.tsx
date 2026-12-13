import { css, cx } from "@/styled-system/css";
import { stack } from "@/styles/recipes";
import { CONTACT_CHANNELS, CONTACT_FORM, type ContactFormCopy } from "@/content/contact";
import { DiscordIcon } from "@/components/ui/DiscordIcon";

/**
 * NO-ENDPOINT mode for the contact form section (issue #43).
 *
 * Rendered instead of `ContactForm` when
 * `NEXT_PUBLIC_CONTACT_FORM_ENDPOINT` is not configured at build time
 * (`src/lib/env.ts` treats unset / invalid values as unconfigured).
 * It is deliberately honest: it says the form is not available in
 * this deployment and routes visitors to the channels that always
 * work — Discord and public GitHub Issues. It makes **no network
 * calls** and ships no client JS, so the site never silently posts
 * visitor data to an unapproved third party.
 *
 * Server component (no "use client"): the fallback must work without
 * JavaScript, since it is the path shown when no submission backend
 * exists at all.
 */
export function ContactFormFallback({
  discordHref,
  copy = CONTACT_FORM,
}: {
  discordHref?: string;
  copy?: ContactFormCopy;
}) {
  const issues = CONTACT_CHANNELS.find((channel) => channel.id === "github-issues");
  const fallback = copy.fallback;

  return (
    <div className={cx(stack({ gap: 4 }))}>
      <p
        role="status"
        aria-live="polite"
        className={css({
          fontSize: "sm",
          color: "fg.muted",
          lineHeight: "relaxed",
        })}
      >
        {fallback.note}
      </p>

      <ul
        className={css({
          display: "grid",
          gap: "3",
          gridTemplateColumns: { base: "1fr", md: "repeat(2, 1fr)" },
          listStyle: "none",
          padding: 0,
          margin: 0,
        })}
      >
        <li
          className={css({
            bg: "bg.canvas",
            border: "1px solid",
            borderColor: "border",
            borderRadius: "lg",
            padding: "4",
          })}
        >
          <h3
            className={css({
              display: "flex",
              alignItems: "center",
              gap: "2",
              fontSize: "sm",
              fontWeight: "bold",
              color: "fg.DEFAULT",
            })}
          >
            <DiscordIcon size={16} />
            {fallback.discordTitle}
          </h3>
          <p
            className={css({
              fontSize: "sm",
              color: "fg.muted",
              lineHeight: "relaxed",
              margin: 0,
              marginTop: "1",
            })}
          >
            {fallback.discordDescription}
          </p>
          {discordHref ? (
            <a
              href={discordHref}
              className={css({
                display: "inline-flex",
                alignItems: "center",
                marginTop: "3",
                fontSize: "sm",
                fontWeight: "medium",
                color: "fg.DEFAULT",
                textDecoration: "underline",
                textDecorationColor: "border",
                _hover: { color: "accent.DEFAULT" },
              })}
            >
              {fallback.discordCta}
            </a>
          ) : (
            <p className={css({ fontSize: "sm", color: "fg.subtle", marginTop: "3" })}>
              {fallback.discordPending}
            </p>
          )}
        </li>

        {issues ? (
          <li
            className={css({
              bg: "bg.canvas",
              border: "1px solid",
              borderColor: "border",
              borderRadius: "lg",
              padding: "4",
            })}
          >
            <h3 className={css({ fontSize: "sm", fontWeight: "bold", color: "fg.DEFAULT" })}>
              {fallback.issuesTitle}
            </h3>
            <p
              className={css({
                fontSize: "sm",
                color: "fg.muted",
                lineHeight: "relaxed",
                margin: 0,
                marginTop: "1",
              })}
            >
              {fallback.issuesDescription}
            </p>
            {issues.href ? (
              <a
                href={issues.href}
                className={css({
                  display: "inline-flex",
                  alignItems: "center",
                  marginTop: "3",
                  fontSize: "sm",
                  fontWeight: "medium",
                  color: "fg.DEFAULT",
                  textDecoration: "underline",
                  textDecorationColor: "border",
                  _hover: { color: "accent.DEFAULT" },
                })}
              >
                {fallback.issuesCta}
              </a>
            ) : null}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
