import type { AlertArea, AlertColors } from "../types.js";

/** The colors by the words of the agencies, in their languages. */
const WORDS: ReadonlyMap<string | undefined, keyof AlertColors> = new Map([
  ["red", "red"],
  ["rouge", "red"],
  ["rojo", "red"],
  ["orange", "orange"],
  ["naranja", "orange"],
  ["yellow", "yellow"],
  ["jaune", "yellow"],
  ["amarillo", "yellow"],
  ["green", "green"],
  ["vert", "green"],
  ["verde", "green"],
]);

/** How an agency gives its color: the name of the parameter, and where the word is in it. */
const LEVELS: readonly (readonly [name: RegExp, wordOf: (value: string) => string | undefined])[] =
  [
    // MeteoAlarm, as `2; yellow; Moderate`.
    [/^awareness_level$/, (value) => value.split(";")[1]],
    // Canada. The number is a version.
    [/^layer:EC-MSC-SMC:[\d.]+:Colour$/, (value) => value],
    // Spain.
    [/^AEMET-Meteoalerta nivel$/, (value) => value],
  ];

/** Has a color as `#FFFE00`, in Brazil and in Trinidad and Tobago. */
const HEX_PARAMETER = "ColorRisk";

/** The color that the agency gives to an alert, or `undefined`. */
export function agencyColor(
  { parameters = {} }: AlertArea,
  colors: AlertColors,
): string | undefined {
  for (const [name, [value = ""]] of Object.entries(parameters)) {
    if (name === HEX_PARAMETER && /^#[\da-f]{6}$/i.test(value)) {
      return value;
    }
    const word = LEVELS.find(([pattern]) => pattern.test(name))?.[1](value);
    const color = WORDS.get(word?.trim().toLowerCase());
    if (color !== undefined) {
      return colors[color];
    }
  }
  return undefined;
}
