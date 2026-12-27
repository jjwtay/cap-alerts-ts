import type { Alert, AlertInfo, AlertInfoArea } from "@cap-alerts-ts/cap12";

import type { AlertProperties, Values } from "../types.js";
import { languageOf } from "./languages.js";

type Pairs = readonly { readonly valueName: string; readonly value: string }[];

function valuesOf(pairs: Pairs = []): Values | undefined {
  const values = new Map<string, readonly string[]>();
  for (const { valueName, value } of pairs) {
    values.set(valueName, [...(values.get(valueName) ?? []), value]);
  }
  return values.size === 0 ? undefined : Object.fromEntries(values);
}

const TEXTS = [
  "effective",
  "onset",
  "expires",
  "senderName",
  "headline",
  "description",
  "instruction",
  "web",
  "contact",
] as const;

/** The texts of `info` that are there and not empty. */
const textsOf = (info: AlertInfo): Pick<AlertInfo, (typeof TEXTS)[number]> =>
  Object.fromEntries(TEXTS.flatMap((name) => (info[name] ? [[name, info[name]]] : [])));

/** The properties of the feature of `area`, without those that the alert does not have. */
export function propertiesOf(
  alert: Alert,
  info: AlertInfo,
  area: AlertInfoArea | undefined,
): AlertProperties {
  const { identifier, sender, sent, status, msgType, scope } = alert;
  const { category, event, responseType, urgency, severity, certainty } = info;
  const [geocodes, parameters, eventCodes] = [
    valuesOf(area?.geocode),
    valuesOf(info.parameter),
    valuesOf(info.eventCode),
  ];
  return {
    identifier,
    sender,
    sent,
    status,
    msgType,
    scope,
    language: languageOf(info),
    category,
    event,
    ...(responseType && { responseType }),
    urgency,
    severity,
    certainty,
    ...textsOf(info),
    ...(area && { areaDesc: area.areaDesc }),
    ...(area?.altitude !== undefined && { altitudeFtMsl: area.altitude }),
    ...(area?.ceiling !== undefined && { ceilingFtMsl: area.ceiling }),
    ...(geocodes && { geocodes }),
    ...(parameters && { parameters }),
    ...(eventCodes && { eventCodes }),
  };
}
