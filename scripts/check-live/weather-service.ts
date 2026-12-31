/**
 * Compares the alerts in force with the list of the National Weather Service. Its JSON is used, since it
 * has 500 alerts with their references at once, and CAP only one.
 */
import { setTimeout as wait } from "node:timers/promises";

import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";
import { alertsInForce } from "@cap-alerts-ts/lifecycle";

const API = "https://api.weather.gov/alerts";
/** How the history is read. Its pages have the newest alerts first. */
interface Paging {
  readonly limit: number;
  readonly pages: number;
}

const PAGING: Paging = { limit: 500, pages: 4 };
/** The server can skip alerts between two pages, so these end at other alerts. */
const OTHER_PAGING: Paging = { limit: 400, pages: 5 };
/** Longer than the 5 seconds for which the server gives the same list again. */
const PAUSE_MS = 10_000;

/** The part of an alert in the JSON that matters here. */
interface Properties {
  readonly id: string;
  readonly sender: string;
  readonly sent: string;
  readonly status: Alert["status"];
  readonly messageType: Alert["msgType"];
  readonly event: string;
  readonly response: NonNullable<AlertInfo["responseType"]>[number];
  readonly expires: string;
  readonly references: readonly {
    readonly sender: string;
    readonly identifier: string;
    readonly sent: string;
  }[];
  readonly parameters: Readonly<Record<string, readonly string[]>>;
}

export interface AlertList {
  readonly features: readonly { readonly properties: Properties }[];
  readonly pagination?: { readonly next?: string };
}

/** The alerts that are in only one of the two lists, by their identifiers. */
export interface Differences {
  /** How many alerts of the agency were compared. */
  readonly compared: number;
  readonly missing: readonly string[];
  readonly extra: readonly string[];
}

/** The alert of `properties`, as it is in CAP. */
function alertOf({ properties }: AlertList["features"][number]): Alert {
  const { id, sender, sent, status, messageType, event, response, expires } = properties;
  const info: AlertInfo = {
    category: ["Met"],
    event,
    responseType: [response],
    urgency: "Unknown",
    severity: "Unknown",
    certainty: "Unknown",
    expires,
    parameter: Object.entries(properties.parameters).flatMap(([valueName, values]) =>
      values.map((value) => ({ valueName, value })),
    ),
  };
  const references = properties.references
    .map((each) => `${each.sender},${each.identifier},${each.sent}`)
    .join(" ");
  return {
    kind: "alert",
    identifier: id,
    sender,
    sent,
    status,
    msgType: messageType,
    scope: "Public",
    references,
    info: [info],
  };
}

/**
 * The alerts that are in only one of the two: in the list `active` of the agency, or in what this
 * library finds in `history` at `at`. It is also given those of `active`, since the history can lack
 * some, and still has to find that they are in force.
 */
export function differences(
  active: AlertList,
  history: AlertList["features"],
  at: Date,
): Differences {
  const oldest = Math.min(...history.map(({ properties }) => Date.parse(properties.sent)));
  const byId = new Map([...history, ...active.features].map((each) => [each.properties.id, each]));
  const all = [...byId.values()]
    .map(alertOf)
    .filter(({ sent }) => Date.parse(sent) <= at.getTime());
  // The agency also lists tests, and for some minutes the message that an event is canceled. Of alerts
  // older than the history, nothing can be told.
  const expected = active.features
    .map(({ properties }) => properties)
    .filter(
      ({ status, response, sent }) =>
        status === "Actual" && response !== "AllClear" && Date.parse(sent) > oldest,
    );
  const found = alertsInForce(all, at).filter(({ sent }) => Date.parse(sent) > oldest);
  const [theirs, ours] = [
    new Set(expected.map(({ id }) => id)),
    new Set(found.map(({ identifier }) => identifier)),
  ];
  return {
    compared: theirs.size,
    missing: [...theirs].filter((id) => !ours.has(id)),
    extra: [...ours].filter((id) => !theirs.has(id)),
  };
}

type Get = (url: string, accept: string) => Promise<string>;

async function readNow(get: Get, { limit, pages }: Paging): Promise<Differences> {
  const json = async (url: string): Promise<AlertList> =>
    JSON.parse(await get(url, "application/geo+json")) as AlertList;
  const at = new Date();
  const active = await json(`${API}/active`);
  const history: AlertList["features"][number][] = [];
  let next: string | undefined = `${API}?limit=${limit}`;
  for (let page = 0; page < pages && next !== undefined; page += 1) {
    // Each page has the link to the one after it.
    const list: AlertList = await json(next);
    history.push(...list.features);
    next = list.pagination?.next;
  }
  return differences(active, history, at);
}

/**
 * Compares with the list as it is now. `get` gets a document. When something differs, it compares once
 * more after a `pause`, and gives what differs both times: an alert that is replaced between two
 * requests is in only one of the lists for a moment.
 */
export async function compareNow(
  get: Get,
  pause: () => Promise<void> = () => wait(PAUSE_MS),
): Promise<Differences> {
  const first = await readNow(get, PAGING);
  if (first.missing.length + first.extra.length === 0) {
    return first;
  }
  await pause();
  const { compared, missing, extra } = await readNow(get, OTHER_PAGING);
  return {
    compared,
    missing: missing.filter((id) => first.missing.includes(id)),
    extra: extra.filter((id) => first.extra.includes(id)),
  };
}
