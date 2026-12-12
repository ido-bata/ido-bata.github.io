import { css, cx } from "@/styled-system/css";
import { Button, type ButtonSize } from "@/components/ui/button";
import { DiscordIcon } from "@/components/ui/DiscordIcon";

export type DiscordJoinButtonProps = {
  href: string;
  label?: string;
  size?: ButtonSize;
  className?: string;
};

/**
 * Discord brand colors. Intentionally hardcoded (not tokenized): the
 * button must read as Discord's own surface in both themes.
 */
const DISCORD_BLURPLE = "#5865F2";
const DISCORD_BLURPLE_HOVER = "#4752C4";
const DISCORD_WHITE = "#FFFFFF";

/** Discord glyph edge length per button size. */
const ICON_SIZE_BY_BUTTON_SIZE: Record<ButtonSize, number> = {
  sm: 16,
  md: 18,
  lg: 18,
};

export function DiscordJoinButton({
  href,
  label = "Discord サーバーに参加",
  size = "md",
  className,
}: DiscordJoinButtonProps) {
  return (
    <Button
      asChild
      variant="solid"
      size={size}
      className={cx(
        css({
          bg: DISCORD_BLURPLE,
          color: DISCORD_WHITE,
          _hover: { bg: DISCORD_BLURPLE_HOVER, color: DISCORD_WHITE },
          _focusVisible: { color: DISCORD_WHITE },
        }),
        className,
      )}
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        <DiscordIcon size={ICON_SIZE_BY_BUTTON_SIZE[size]} />
        <span>{label}</span>
      </a>
    </Button>
  );
}
