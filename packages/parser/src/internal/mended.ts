import {
  createElement,
  createText,
  getAttributes,
  getChildren,
  getTagName,
  isXmlText,
  TEXT_KEY,
  type XmlDocument,
  type XmlElement,
  type XmlReadReport,
} from "@xmlez/adapter";

import { ENUMERATIONS } from "./enumerations.js";

type OnReport = (report: XmlReadReport) => void;

/** What stands for something that every information or area needs, when it is not there. */
const NEEDED: ReadonlyMap<string, readonly (readonly [name: string, value: string])[]> = new Map([
  [
    "info",
    [
      ["event", ""],
      ["urgency", "Unknown"],
      ["severity", "Unknown"],
      ["certainty", "Unknown"],
    ],
  ],
  ["area", [["areaDesc", ""]]],
]);

const localName = (element: XmlElement): string => getTagName(element).replace(/^.*:/, "");

const textOf = (element: XmlElement): string =>
  getChildren(element)
    .map((node) => (isXmlText(node) ? String(node[TEXT_KEY]) : ""))
    .join("");

/** The value of CAP that is meant by `text`, or `undefined` when none is. */
function meant(name: string, text: string, values: readonly string[]): string | undefined {
  const plain = text.trim().toLowerCase();
  // The standard wants this value of CAP 1.0 to be read so.
  return name === "certainty" && plain === "very likely"
    ? "Likely"
    : (values.find((value) => value.toLowerCase() === plain) ??
        (values.includes("Unknown") ? "Unknown" : undefined));
}

/** `element` with the value of CAP that is meant, or as it is when that is not known. */
function withValue(
  element: XmlElement,
  path: string,
  values: readonly string[],
  onReport: OnReport,
): XmlElement {
  const text = textOf(element);
  const value = meant(localName(element), text, values);
  if (value === undefined || value === text) {
    return element;
  }
  onReport({ reason: "invalid", path, message: `"${text.trim()}" is read as "${value}"` });
  return createElement(getTagName(element), getAttributes(element), [createText(value)]);
}

/** The elements that `parent` needs and does not have. */
function missingIn(parent: XmlElement, path: string, onReport: OnReport): readonly XmlElement[] {
  const names = new Set(
    getChildren(parent).flatMap((node) => (isXmlText(node) ? [] : [localName(node)])),
  );
  const prefix = /^.*:/.exec(getTagName(parent))?.[0] ?? "";
  return (NEEDED.get(localName(parent)) ?? [])
    .filter(([name]) => !names.has(name))
    .map(([name, value]) => {
      onReport({
        reason: "invalid",
        path: `${path}/${name}`,
        message: `is missing, and is read as "${value}"`,
      });
      return createElement(`${prefix}${name}`, {}, [createText(value)]);
    });
}

/** `element` and all in it that is of CAP, mended. */
function mendedElement(element: XmlElement, path: string, onReport: OnReport): XmlElement {
  const values = ENUMERATIONS.get(localName(element));
  if (values !== undefined) {
    return withValue(element, path, values, onReport);
  }
  const counts = new Map<string, number>();
  const children = getChildren(element).map((node) => {
    if (isXmlText(node)) {
      return node;
    }
    const name = localName(node);
    const index = counts.get(name) ?? 0;
    counts.set(name, index + 1);
    const isOneOfMany = ["info", "area", "category", "responseType"].includes(name);
    const isRead = isOneOfMany || ENUMERATIONS.has(name);
    return isRead
      ? mendedElement(node, `${path}/${name}${isOneOfMany ? `[${index}]` : ""}`, onReport)
      : node;
  });
  return createElement(getTagName(element), getAttributes(element), [
    ...children,
    ...missingIn(element, path, onReport),
  ]);
}

/**
 * `document` with small mistakes mended, so that a warning is not lost for one: the generated parser
 * leaves out a whole `<info>` when its severity is not one of CAP. Each is told to `onReport`.
 */
export function mended([root]: XmlDocument, onReport: OnReport): XmlDocument {
  return [mendedElement(root, "/alert", onReport)];
}
