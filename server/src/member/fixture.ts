/**
 * Contract-fixture member content (issue #33).
 *
 * The real member-only content payload is UNDECIDED; until it exists the
 * authorized endpoint returns this clearly-marked placeholder so the
 * endpoint contract (401 without a session / 200 with one) is exercised
 * end-to-end without shipping any real member data. ADR-0004: 静的 export
 * には限定情報を焼き込まない — this fixture only ever leaves the BFF at
 * request time behind a valid session; it is never baked into the site.
 */

export type MemberContentFixture = {
  fixture: true;
  notice: string;
  content: {
    title: string;
    body: string;
  };
};

export const MEMBER_CONTENT_FIXTURE: MemberContentFixture = {
  fixture: true,
  notice:
    "これは契約確認用の仮コンテンツ (fixture) です。実際のメンバー限定コンテンツは未定のため、ダミーデータを返しています。/ Placeholder content for endpoint-contract verification only — the real member-only payload is undecided (issue #33).",
  content: {
    title: "メンバー限定コンテンツ (fixture)",
    body: "このペイロードは実データではありません。BFF 認可経路 (セッション必須) の動作確認用のダミーです。",
  },
};
