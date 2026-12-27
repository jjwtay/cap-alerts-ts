import type { AlertInfo } from "@cap-alerts-ts/cap12";
import { XmlDataError } from "@xmlez/adapter";
import { describe, expect, it } from "vitest";

import { parseAlert } from "../src/index.js";
import { ADAPTERS, adapter } from "./helpers/adapters.js";

const INFO =
  "<category>Met</category><event>Snow</event><urgency>Expected</urgency><severity>Severe</severity><certainty>Likely</certainty>";
const alertWith = (info: string, status = "Actual") =>
  `<c:alert xmlns:c="urn:oasis:names:tc:emergency:cap:1.2"><identifier>a</identifier><sender>s</sender><sent>t</sent>
  <status>${status}</status><msgType>Alert</msgType><scope>Public</scope><info>${info}</info></c:alert>`.replaceAll(
    /<(\/?)(?!c:|\/)(\w)/g,
    "<$1c:$2",
  );

function read(xml: string, each = adapter): { info: AlertInfo | undefined; reports: string[] } {
  const reports: string[] = [];
  const { info } = parseAlert(xml, each, {
    onReport: ({ path, message }) => reports.push(`${path}: ${message}`),
  });
  return { info: info?.[0], reports };
}

describe("a warning with a small mistake is not lost", () => {
  it.each(ADAPTERS)("when a value has other spaces or capitals, with %s", (_, each) => {
    const { info, reports } = read(
      alertWith(INFO.replace("Severe", "\n severe ").replace("Met", "MET"), " actual"),
      each,
    );
    expect(info).toMatchObject({ severity: "Severe", category: ["Met"], urgency: "Expected" });
    expect(reports).toHaveLength(3);
    expect(reports).toContainEqual(
      expect.stringMatching(/^\/alert\/info\[0\]\/severity: .*"severe".*"Severe"/),
    );
  });

  it("when a value is not one of CAP: it is then unknown", () => {
    const { info, reports } = read(alertWith(INFO.replace("Expected", "Soon")));
    expect(info).toMatchObject({ event: "Snow", urgency: "Unknown", severity: "Severe" });
    expect(reports).toEqual([expect.stringMatching(/^\/alert\/info\[0\]\/urgency: .*"Soon"/)]);
  });

  it("when a value is missing, or empty", () => {
    const { info, reports } = read(
      alertWith(INFO.replace(/<certainty.*/, "").replace(">Severe<", "><")),
    );
    expect(info).toMatchObject({ severity: "Unknown", certainty: "Unknown" });
    expect(reports).toHaveLength(2);
  });

  it("when it has the likelihood of CAP 1.0, which is that of the standard", () => {
    const { info } = read(alertWith(INFO.replace("Likely", "Very Likely")));
    expect(info?.certainty).toBe("Likely");
  });

  it("when an event or an area has no name", () => {
    const area = "<area><polygon>1,1 2,2 3,1 1,1</polygon></area>";
    const { info, reports } = read(alertWith(INFO.replace(/<event.*?event>/, "") + area));
    expect(info).toMatchObject({
      event: "",
      area: [{ areaDesc: "", polygon: [expect.any(String)] }],
    });
    expect(reports).toHaveLength(2);
  });

  it("leaves a right alert as it is, and never guesses whether one is real", () => {
    expect(read(alertWith(INFO)).reports).toEqual([]);
    expect(() => parseAlert(alertWith(INFO, "Real"), adapter)).toThrow(/status/);
  });

  it("throws for each when that is wanted", () => {
    for (const info of [INFO.replace("Severe", "severe"), INFO.replace(/<certainty.*/, "")]) {
      expect(() => parseAlert(alertWith(info), adapter, { errors: "throw" })).toThrow(XmlDataError);
    }
  });
});
