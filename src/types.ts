export type Conf = "Confirmed" | "Likely" | "Lead";

export interface PersonPhoto {
  kind: "portrait" | "headstone";
  file: string;
  caption: string;
  credit: string;
  sourceUrl: string;
}

export interface Person {
  id: string;
  name: string;
  short: string;
  branch: string;
  branchLabel: string;
  relation: string;
  conf: Conf;
  living?: boolean;
  born?: string;
  birthPlace?: string;
  died?: string;
  deathPlace?: string;
  places?: string;
  spouse?: string;
  spouseOf?: string;
  parents?: string;
  story?: string;
  docs?: string[];
  siblings?: string[];
  note?: string;
  sources?: string[];
  photo?: PersonPhoto;
}

export interface Union {
  a: string;
  b?: string;
  children: string[];
  line?: string;
  lead?: boolean;
  conf?: Conf;
}

export interface Doc {
  label: string;
  file?: string;
}

export interface Stop {
  place: string;
  when: string;
  note?: string;
}

export interface PathRoute {
  id: string;
  branch: string;
  title: string;
  people: string[];
  stops: Stop[];
}

export interface FamilyEvent {
  year: number;
  when: string;
  branch: string;
  kind: string;
  text: string;
  people: string[];
  photo?: string;
}

export interface StorySource {
  label: string;
  url?: string;
}

export interface Story {
  id: string;
  title: string;
  image?: string;
  imageCaption?: string;
  paragraphs: string[];
  sources: StorySource[];
  branches: string[];
}

export interface Treasure {
  file: string;
  title: string;
  year: number;
  branch: string;
  caption: string;
}

export interface MysteryAsk {
  question: string;
  detail: string;
}

export interface FamilyConfig {
  id: string;
  label: string;
  color: string;
  memberIds: string[];
}

export interface OriginSource {
  label: string;
  url?: string;
}

export interface OriginEntry {
  name: string;
  place: string;
  conf: Conf;
  note?: string;
  sources?: OriginSource[];
  /** Grandparent surname branch ids, matching `families[].id`. */
  branches?: string[];
  /** Single-branch fallback when `branches` is omitted. */
  branch?: string;
}

export interface SiteConfig {
  title: string;
  subtitle: string;
  eyebrow: string;
  description: string;
  homePersonId: string;
  families: FamilyConfig[];
  generationLabels: Record<string, string>;
  treeIntro: string;
  footer: string;
  mapCenter: [number, number];
  mapZoom: number;
  places: Record<string, [number, number]>;
  origins?: OriginEntry[];
}

export interface PeopleFile {
  people: Person[];
  unions: Union[];
  docs: Record<string, Doc>;
  paths: PathRoute[];
  openQuestions?: { branch: string; text: string }[];
  note?: string;
}

export interface MysteriesFile {
  intro: string;
  asks: MysteryAsk[];
  note?: string;
}
