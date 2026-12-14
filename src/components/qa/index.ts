/**
 * Public entry point for the site Q&A feature (issue #57, ADR-0005).
 *
 * Mount `<QaBot />` (see the mounting contract in `QaBot.tsx`) — the
 * coordinator wires it into `/faq`; it is not mounted by default.
 */
export { QaBot, type QaBotProps } from "./QaBot";
