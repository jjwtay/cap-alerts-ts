import type { Alert } from "@cap-alerts-ts/cap12";
import { XmlDataError } from "@xmlez/adapter";
import { describe, expect, expectTypeOf, it } from "vitest";

import { ADAPTERS, adapter } from "../../parser/tests/helpers/adapters.js";
import { type Feed, type FeedEntry, NotAFeedError, parseFeed } from "../src/index.js";

const CAP = "urn:oasis:names:tc:emergency:cap:1.2";
const atom = (entries: string) =>
  `<feed xmlns="http://www.w3.org/2005/Atom" xmlns:cap="${CAP}"><title>Alerts</title>
  <updated>2026-01-01T06:05:00Z</updated><link rel="self" href="https://w.example/feed"/>${entries}</feed>`;
const rss = (items: string) =>
  `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:cap="${CAP}"><channel>
  <title>Alerts</title><link>https://w.example</link><pubDate>Thu, 01 Jan 2026 06:05:00 GMT</pubDate>${items}</channel></rss>`;
const alertIn = (prefix: string, severity = "Severe") =>
  `<alert><identifier>a.1</identifier><sender>w@w.example</sender><sent>2026-01-01T06:00:00-00:00</sent>
  <status>Actual</status><msgType>Alert</msgType><scope>Public</scope><info><category>Met</category><event>Snow</event>
  <urgency>Expected</urgency><severity>${severity}</severity><certainty>Likely</certainty></info></alert>`.replaceAll(
    /<(\/?)(\w)/g,
    `<$1${prefix}$2`,
  );

function read(xml: string): Feed & { readonly reports: readonly string[] } {
  const reports: string[] = [];
  const feed = parseFeed(xml, adapter, {
    onReport: ({ path, message }) => reports.push(`${path}: ${message}`),
  });
  return { ...feed, reports };
}
const linksOf = (xml: string) => read(xml).entries.map(({ link }) => link);

describe.each(ADAPTERS)("parseFeed with %s", (_, each) => {
  it("reads Atom", () => {
    const entry = `<entry><id>urn:1</id><title>
      Snow &amp; ice</title><updated>2026-01-01T06:00:00Z</updated>
      <link rel="related" href="https://w.example/map"/><link href="https://w.example/?area=1"/>
      <link type="application/cap+xml" href="https://w.example/1?a=b&amp;c=d"/><cap:event>Snow</cap:event></entry>`;
    expect(parseFeed(atom(entry), each)).toEqual({
      title: "Alerts",
      updated: "2026-01-01T06:05:00Z",
      entries: [
        {
          id: "urn:1",
          title: "Snow & ice",
          updated: "2026-01-01T06:00:00Z",
          link: "https://w.example/1?a=b&c=d",
        },
      ],
    });
  });

  it("reads RSS", () => {
    const item = `<item><title><![CDATA[Snow & ice]]></title><link>
      https://w.example/1.xml </link><guid isPermaLink="false">1</guid>
      <atom:link rel="self" href="https://w.example/self"/><pubDate>Thu, 01 Jan 2026 06:00:00 GMT</pubDate></item>`;
    expect(parseFeed(rss(item), each)).toEqual({
      title: "Alerts",
      updated: "Thu, 01 Jan 2026 06:05:00 GMT",
      entries: [
        {
          id: "1",
          title: "Snow & ice",
          updated: "Thu, 01 Jan 2026 06:00:00 GMT",
          link: "https://w.example/1.xml",
        },
      ],
    });
  });

  it("reads the alerts in a feed, with the prefixes that the feed declares", () => {
    const { entries } = parseFeed(rss(`<item><guid>1</guid>${alertIn("cap:")}</item>`), each);
    expect(entries).toMatchObject([
      { id: "1", alert: { kind: "alert", identifier: "a.1", info: [{ severity: "Severe" }] } },
    ]);
  });

  it("reads a feed without entries, as when nothing is in force", () => {
    expect(parseFeed(atom(""), each).entries).toEqual([]);
    expect(parseFeed(rss(""), each).entries).toEqual([]);
  });
});

const enclosure = (type: string) => `<enclosure type="${type}" url="https://w.example/file"/>`;

describe("the link of an entry", () => {
  it("is the one to an alert, wherever it is", () => {
    const page = '<link rel="alternate" type="text/html" href="https://w.example/page"/>';
    const cap = '<link rel="alternate" type="application/cap+xml" href="https://w.example/cap"/>';
    const image = '<link rel="enclosure" type="image/png" href="https://w.example/png"/>';
    const xml = '<link type="application/xml" href="https://w.example/xml"/>';
    const plain = '<link rel="alternate" href="https://w.example/plain"/>';
    const entries = [page + image + cap, image + plain, plain + xml, page].map(
      (links) => `<entry>${links}</entry>`,
    );
    expect(linksOf(atom(entries.join("")))).toEqual([
      "https://w.example/cap",
      "https://w.example/plain",
      "https://w.example/xml",
      undefined,
    ]);
  });

  it("is in RSS that of a CAP enclosure first, and the guid when there is no other", () => {
    const link = "<link>https://w.example/page</link>";
    const items = [
      link + enclosure("application/cap+xml"),
      link + enclosure("image/png"),
      "<guid>https://w.example/guid</guid>",
      '<guid isPermaLink="false">https://w.example/guid</guid>',
      "<link/><guid>12</guid>",
    ].map((content) => `<item>${content}</item>`);
    expect(linksOf(rss(items.join("")))).toEqual([
      "https://w.example/file",
      "https://w.example/page",
      "https://w.example/guid",
      undefined,
      undefined,
    ]);
  });
});

describe("what is not as it should be", () => {
  it("keeps and reports an entry with neither a link nor an alert", () => {
    const { entries, reports } = read(atom("<entry><title>Snow</title></entry>"));
    expect(entries).toEqual([{ title: "Snow" }]);
    expect(reports).toEqual(["entries[0]: has no link and no alert"]);
  });

  it("reports what is wrong in an alert, and mends it as parseAlert does", () => {
    const { entries, reports } = read(rss(`<item>${alertIn("cap:", "severe")}</item>`));
    expect(entries[0]?.alert?.info?.[0]?.severity).toBe("Severe");
    expect(reports).toEqual([expect.stringMatching(/^entries\[0\]\/alert\/info\[0\]\/severity: /)]);
  });

  it("keeps the other entries, and the link, when an alert cannot be read", () => {
    const old = alertIn("").replace(
      "<alert>",
      '<alert xmlns="urn:oasis:names:tc:emergency:cap:1.1">',
    );
    const broken = alertIn("cap:").replace("Actual", "Real");
    const items = [
      `<link>https://w.example/1</link>${old}`,
      `<link>https://w.example/2</link>${broken}`,
      alertIn("cap:"),
    ].map((content) => `<item>${content}</item>`);
    const { entries, reports } = read(rss(items.join("")));
    expect(entries).toMatchObject([
      { link: "https://w.example/1" },
      { link: "https://w.example/2" },
      { alert: { identifier: "a.1" } },
    ]);
    expect(entries[0]).not.toHaveProperty("alert");
    expect(reports).toEqual([
      expect.stringMatching(/^entries\[0\]\/alert: cannot be read: .*cap:1\.1/),
      expect.stringMatching(/^entries\[1\]\/alert\/status: /),
      expect.stringMatching(/^entries\[1\]\/alert: cannot be read: /),
    ]);
  });

  it("reads an alert in the content of an entry, with its own namespace, and Atom with a prefix", () => {
    const own = alertIn("").replace("<alert>", `<alert xmlns="${CAP}">`);
    const xml = `<a:feed xmlns:a="http://www.w3.org/2005/Atom"><a:entry><a:id>1</a:id><a:content type="text/xml">${own}</a:content></a:entry></a:feed>`;
    expect(read(xml).entries).toMatchObject([{ id: "1", alert: { identifier: "a.1" } }]);
  });

  it.each(["<html><body/></html>", `<alert xmlns="${CAP}"/>`, "<feed/>"])(
    "throws for %s, which is no feed",
    (xml) => {
      expect(() => parseFeed(xml, adapter)).toThrow(NotAFeedError);
      expect(() => parseFeed(xml, adapter)).toThrow(XmlDataError);
    },
  );
});

it("types the alert of an entry", () => {
  expectTypeOf<FeedEntry["alert"]>().toEqualTypeOf<Alert | undefined>();
  expectTypeOf(parseFeed).returns.toEqualTypeOf<Feed>();
});
