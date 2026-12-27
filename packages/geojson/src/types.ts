/** Shared public types of @cap-alerts-ts/geojson. */
import type { Alert, AlertInfo } from "@cap-alerts-ts/cap12";
import type { MultiPolygon, Polygon } from "geojson";

/** The geometry of an area. */
export type Shape = Polygon | MultiPolygon;

/** A code that an alert has for its area. */
export interface AreaCode {
  /** The kind of the code, such as `UGC`, `SAME`, `EMMA_ID` or `NUTS3`. */
  readonly kind: string;
  readonly code: string;
}

/** Something that is not in the result. */
export interface ToGeoJsonReport {
  /** Where it is, such as `alerts[0].info[0].area[2]`. */
  readonly path: string;
  /** What is wrong with it, for people. */
  readonly message: string;
}

/** The options of {@link alertsToGeoJson}. */
export interface ToGeoJsonOptions {
  /**
   * The languages that are wanted, the best one first, such as `["fr", "en"]`. `en` fits `en-GB` too,
   * and `en-US` fits it when there is nothing better.
   *
   * @defaultValue `[]`: the one that the alert has first.
   */
  readonly languages?: readonly string[];
  /**
   * Gives the shape of a code, or `undefined` for one that it does not know. It is asked for all codes
   * of an area that has no shape itself, and what it gives is put together. Many alerts have the same
   * area in codes of several kinds: give the shapes of one kind only.
   *
   * @defaultValue None: such an area is a feature without a geometry.
   */
  readonly shapeOf?: (code: AreaCode) => Shape | undefined;
  /**
   * Is called for each area without a shape, and for each polygon, circle or code that is left out.
   *
   * @defaultValue None: they are left out without a sign.
   */
  readonly onReport?: (report: ToGeoJsonReport) => void;
}

/** Values by their name. A name can have several ones. */
export type Values = Readonly<Record<string, readonly string[]>>;

/**
 * The properties of a feature: what the alert says about one area, in one language. What the alert does
 * not say is not there. The times are as the alert writes them.
 */
export interface AlertProperties
  extends
    Pick<Alert, "identifier" | "sender" | "sent" | "status" | "msgType" | "scope">,
    Pick<
      AlertInfo,
      | "category"
      | "event"
      | "responseType"
      | "urgency"
      | "severity"
      | "certainty"
      | "effective"
      | "onset"
      | "expires"
      | "senderName"
      | "headline"
      | "description"
      | "instruction"
      | "web"
      | "contact"
    > {
  /** The language of the texts. It is `en-US` when the alert names none, as the standard has it. */
  readonly language: string;
  /** What the area is called. Not there when the alert has no area. */
  readonly areaDesc?: string;
  /** The height of the area over the sea, in feet, or its lowest one when there is a ceiling. */
  readonly altitudeFtMsl?: number;
  readonly ceilingFtMsl?: number;
  /** The codes of the area, by their kind. */
  readonly geocodes?: Values;
  /** What the agency adds, by its name. */
  readonly parameters?: Values;
  /** The codes of the event, by their kind. */
  readonly eventCodes?: Values;
}
