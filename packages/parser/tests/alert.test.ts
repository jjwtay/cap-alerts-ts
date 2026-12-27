import type { Alert } from "@cap-alerts-ts/cap12";
import { type XmlReadReport, XmlDataError } from "@xmlez/adapter";
import { describe, expect, expectTypeOf, it } from "vitest";

import { buildAlert, NotCap12Error, parseAlert } from "../src/index.js";
import { ADAPTERS, adapter } from "./helpers/adapters.js";

const CAP = "urn:oasis:names:tc:emergency:cap:1.2";
const HEAD = `<identifier>a.1</identifier><sender>w@example.com</sender><sent>2026-01-01T00:00:00-00:00</sent>
  <status>Actual</status><msgType>Alert</msgType><scope>Public</scope>`;
const INFO = `<info><language>en</language><category>Met</category><event>Snow &amp; ice</event>
  <urgency>Expected</urgency><severity>Severe</severity><certainty>Likely</certainty>
  <area><areaDesc>Hills</areaDesc><polygon>1,2 3,4 5,6 1,2</polygon>
  <geocode><valueName>UGC</valueName><value>X1</value></geocode></area></info>`;
const alertWith = (content: string) => `<alert xmlns="${CAP}">${content}</alert>`;
const prefixed = (xml: string) =>
  xml.replaceAll(/<(\/?)(\w)/g, "<$1cap:$2").replace("xmlns=", "xmlns:cap=");

const ALERT = {
  kind: "alert",
  identifier: "a.1",
  sender: "w@example.com",
  sent: "2026-01-01T00:00:00-00:00",
  status: "Actual",
  msgType: "Alert",
  scope: "Public",
  info: [
    {
      language: "en",
      category: ["Met"],
      event: "Snow & ice",
      urgency: "Expected",
      severity: "Severe",
      certainty: "Likely",
      area: [
        {
          areaDesc: "Hills",
          polygon: ["1,2 3,4 5,6 1,2"],
          geocode: [{ valueName: "UGC", value: "X1" }],
        },
      ],
    },
  ],
};

describe("parseAlert", () => {
  it.each(ADAPTERS)("reads an alert, also with prefixes, with %s", (_, each) => {
    const alert = parseAlert(alertWith(HEAD + INFO), each);
    expectTypeOf(alert).toEqualTypeOf<Alert>();
    expect(alert).toEqual(ALERT);
    expect(parseAlert(prefixed(alertWith(HEAD + INFO)), each)).toEqual(ALERT);
  });

  it("reads elements in another order, and an alert without any information", () => {
    expect(parseAlert(alertWith(INFO + HEAD), adapter)).toEqual(ALERT);
    expect(parseAlert(alertWith(HEAD), adapter)).not.toHaveProperty("info");
  });

  it("reports what it leaves out, or throws for it", () => {
    const reports: XmlReadReport[] = [];
    const onReport = (report: XmlReadReport) => reports.push(report);
    const xml = alertWith(
      `${HEAD}${INFO.replace(">Met<", ">Meteo<").replace("</info>", "<extra/></info>")}`,
    );
    expect(parseAlert(xml, adapter, { onReport })).toMatchObject({ identifier: "a.1" });
    expect(reports.length).toBeGreaterThanOrEqual(2);
    expect(() => parseAlert(xml, adapter, { errors: "throw" })).toThrow(XmlDataError);
  });

  it("keeps an empty element, as the document has it", () => {
    const xml = alertWith(HEAD + INFO.replace("<urgency>", "<onset/><urgency>"));
    expect(parseAlert(xml, adapter).info?.[0]).toHaveProperty("onset", "");
  });

  it("says when a document is of another version, or no alert", () => {
    const old = alertWith(HEAD).replace("cap:1.2", "cap:1.1");
    expect(() => parseAlert(old, adapter)).toThrow(NotCap12Error);
    expect(() => parseAlert(old, adapter)).toThrow(/cap:1\.1/);
    expect(() => parseAlert("<html/>", adapter)).toThrow(NotCap12Error);
    expect(() => parseAlert(`<feed xmlns="http://www.w3.org/2005/Atom"/>`, adapter)).toThrow(
      XmlDataError,
    );
  });
});

describe("buildAlert", () => {
  it.each(ADAPTERS)("writes an alert that reads the same, with %s", (_, each) => {
    const alert = parseAlert(alertWith(HEAD + INFO), each);
    const xml = buildAlert(alert, each);
    expect(xml).toMatch(/^<alert [^>]*xmlns="urn:oasis:names:tc:emergency:cap:1\.2"/);
    expect(parseAlert(xml, each)).toEqual(alert);
  });
});
