import {
  createElement,
  getAttributes,
  getChildren,
  getTagName,
  isXmlText,
  TEXT_KEY,
  type XmlElement,
} from "@xmlez/adapter";

/** The namespaces that count for an element, as the attributes that declare them. */
export type Scope = Readonly<Record<string, string>>;

/** An element with the namespaces that count for it. */
export interface Node {
  readonly element: XmlElement;
  readonly scope: Scope;
  /** Its name without the prefix. */
  readonly name: string;
  /** Empty when it has none. */
  readonly namespace: string;
}

/** `element` in a place where `outer` counts. */
export function nodeOf(element: XmlElement, outer: Scope = {}): Node {
  const declared = Object.entries(getAttributes(element)).filter(([name]) =>
    /^xmlns(?::|$)/.test(name),
  );
  const scope = { ...outer, ...Object.fromEntries(declared) };
  const [name = "", prefix] = getTagName(element).split(":").toReversed();
  const namespace = scope[prefix === undefined ? "xmlns" : `xmlns:${prefix}`] ?? "";
  return { element, scope, name, namespace };
}

/** The elements in `node`. */
export const childrenOf = ({ element, scope }: Node): readonly Node[] =>
  getChildren(element).flatMap((child) => (isXmlText(child) ? [] : [nodeOf(child, scope)]));

/** The elements in `node` with this name, in the same namespace as `node`. */
export const childrenNamed = (node: Node, name: string): readonly Node[] =>
  childrenOf(node).filter((child) => child.name === name && child.namespace === node.namespace);

export const attributeOf = ({ element }: Node, name: string): string | undefined =>
  getAttributes(element)[name]?.trim();

/** The text of `node`, or `undefined` when it is empty. */
export function textOf({ element }: Node): string | undefined {
  const texts = getChildren(element).map((child) =>
    isXmlText(child) ? String(child[TEXT_KEY]) : "",
  );
  return texts.join("").trim() || undefined;
}

/** The first text of the elements in `node` with one of `names`, the best name first. */
export const textIn = (node: Node, ...names: readonly string[]): string | undefined =>
  names
    .flatMap((name) => childrenNamed(node, name))
    .map(textOf)
    .find((text) => text !== undefined);

/** The element of `node` as a document of its own, with all namespaces that count for it. */
export const standaloneOf = ({ element, scope }: Node): XmlElement =>
  createElement(getTagName(element), { ...scope, ...getAttributes(element) }, getChildren(element));
