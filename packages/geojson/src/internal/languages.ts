import type { AlertInfo } from "@cap-alerts-ts/cap12";

/** An information of an alert, and its place among them. */
export interface PlacedInfo {
  readonly info: AlertInfo;
  readonly index: number;
}

/** The language of `info`. The standard has one for when none is named. */
export const languageOf = ({ language = "" }: AlertInfo): string => language.trim() || "en-US";

const primary = (language: string): string => language.toLowerCase().split("-")[0] ?? "";

/** The one of `languages` that is wanted most, or the first. */
function best(languages: readonly string[], wanted: readonly string[]): string | undefined {
  for (const each of wanted) {
    const found =
      languages.find((language) => language.toLowerCase() === each.toLowerCase()) ??
      languages.find((language) => primary(language) === primary(each));
    if (found !== undefined) {
      return found;
    }
  }
  return languages[0];
}

/** All of `info` that is the same in every language. */
function keyOf(info: AlertInfo): string {
  const { category, urgency, severity, certainty, onset, expires, area = [] } = info;
  const areas = area.map(({ polygon, circle, geocode, altitude, ceiling }) => [
    polygon,
    circle,
    geocode,
    altitude,
    ceiling,
  ]);
  return JSON.stringify([category, urgency, severity, certainty, onset, expires, areas]);
}

/**
 * `infos` without those that say the same as another one in another language. The language is chosen
 * for each group that says the same, so that what is only there in one language stays.
 */
export function inOneLanguage(
  infos: readonly AlertInfo[],
  wanted: readonly string[],
): readonly PlacedInfo[] {
  const groups = new Map<string, readonly PlacedInfo[]>();
  for (const [index, info] of infos.entries()) {
    const key = keyOf(info);
    groups.set(key, [...(groups.get(key) ?? []), { info, index }]);
  }
  return [...groups.values()]
    .flatMap((group) => {
      const all = group.map(({ info }) => languageOf(info));
      const countOf = (language: string): number => all.filter((each) => each === language).length;
      const most = Math.max(...all.map(countOf));
      // One that says less than another could hide something.
      const language = best(
        all.filter((each) => countOf(each) === most),
        wanted,
      );
      return group.filter(({ info }) => languageOf(info) === language);
    })
    .toSorted((a, b) => a.index - b.index);
}
