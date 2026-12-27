/**
 * Reads alerts that are in force now from public agencies, and fails when something in them is not read,
 * is not the same after writing it, when an area with a shape does not become one, or when the alerts in force are not those that the
 * National Weather Service lists.
 *
 * It is not a part of `npm run check`, so that an agency being down never blocks a change. Run it with
 * `npm run check:live`, which builds the packages first.
 */
import process from "node:process";
import { isDeepStrictEqual } from "node:util";

import { alertsToGeoJson } from "@cap-alerts-ts/geojson";
import { buildAlert, parseAlert } from "@cap-alerts-ts/parser";
import { saxAdapter } from "@xmlez/adapter-sax";

import { compareNow } from "./check-live/weather-service.ts";

/** Feeds of agencies that write CAP in their own way. */
const FEEDS = [
  ["National Weather Service, United States", "https://api.weather.gov/alerts/active"],
  ["MeteoAlarm, Germany", "https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-germany"],
  ["MeteoAlarm, Spain", "https://feeds.meteoalarm.org/feeds/meteoalarm-legacy-atom-spain"],
  ["INMET, Brazil", "https://apiprevmet3.inmet.gov.br/avisos/rss"],
] as const;

const TIMEOUT_MS = 20_000;
/** How many alerts of a feed are read. */
const MOST = 8;
const SHOWN = 10;

async function get(url: string, accept: string): Promise<string> {
  const headers = { accept, "user-agent": "cap-check" };
  const response = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} for ${url}`);
  }
  return response.text();
}

/** The links to alerts in a feed. `@cap-alerts-ts/feed` is to do this. */
function linksIn(feed: string): readonly string[] {
  if (!/<(?:feed|rss)\b/.test(feed)) {
    throw new Error("the answer is not a feed");
  }
  const entries = feed.split(/<(?:entry|item)\b/).slice(1);
  const links = entries.flatMap((entry) => {
    const typed = /<link\b(?=[^>]*application\/cap\+xml)[^>]*href="([^"]+)"/.exec(entry);
    const link = typed ?? /href="([^"]+\.cap)"/.exec(entry) ?? /<link>\s*([^<\s]+)/.exec(entry);
    return link?.[1] === undefined ? [] : [link[1].replaceAll("&amp;", "&")];
  });
  // A feed can be empty when nothing is in force.
  if (entries.length > 0 && links.length === 0) {
    throw new Error(`no links in ${entries.length} entries`);
  }
  return [...new Set(links)].slice(0, MOST);
}

/** What is wrong with the alert at `url`. */
async function problemsOf(url: string): Promise<readonly string[]> {
  const problems: string[] = [];
  const alert = parseAlert(await get(url, "application/cap+xml, */*"), saxAdapter, {
    onReport: ({ path, message }) => problems.push(`${path}: ${message}`),
  });
  if (!isDeepStrictEqual(parseAlert(buildAlert(alert, saxAdapter), saxAdapter), alert)) {
    problems.push("is not the same after writing it");
  }
  const { features } = alertsToGeoJson([alert], {
    onReport: ({ path, message }) => {
      if (message !== "has no shape") {
        problems.push(`${path}: ${message}`);
      }
    },
  });
  if (features.length === 0 && alert.info !== undefined) {
    problems.push("has no features");
  }
  return problems.map((problem) => `${url} ${problem}`);
}

async function check(name: string, feed: string): Promise<boolean> {
  try {
    const links = linksIn(await get(feed, "application/atom+xml, */*;q=0.1"));
    const problems = (await Promise.all(links.map(problemsOf))).flat();
    console.log(`${name}: ${links.length} alerts, ${problems.length} problems`);
    for (const problem of problems.slice(0, SHOWN)) {
      console.log(`  ${problem}`);
    }
    return problems.length === 0;
  } catch (error) {
    console.log(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

async function checkInForce(): Promise<boolean> {
  try {
    const { compared, missing, extra } = await compareNow(get);
    console.log(`In force: ${compared} compared, ${missing.length} missing, ${extra.length} extra`);
    for (const id of [...missing, ...extra].slice(0, SHOWN)) {
      console.log(`  ${id}`);
    }
    return compared > 0 && missing.length + extra.length === 0;
  } catch (error) {
    console.log(`In force: ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
}

const results = await Promise.all([
  ...FEEDS.map(([name, feed]) => check(name, feed)),
  checkInForce(),
]);
if (results.includes(false)) {
  process.exitCode = 1;
}
