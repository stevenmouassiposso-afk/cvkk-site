import { fr } from "./fr";
import { en } from "./en";
export const dictionaries = { fr, en };
export type Locale = keyof typeof dictionaries;
// English institutional page copy requires editorial validation before enabling publication.
export const publishedLocales: Locale[] = ["fr"];
export const plannedEducationalLocales = ["ln", "sw"] as const;
