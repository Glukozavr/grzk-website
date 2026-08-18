/**
 * GAMES_LIST — drop the fuller list here when Viktor supplies it.
 * Keep each entry as a plain object; the grid renders however many are here.
 */
export interface GameEntry {
  title: string;
  tag?: string;
}

export const games: GameEntry[] = [
  { title: "Tyranny" },
  { title: "Metaphor: ReFantazio" },
  { title: "SAND: Raiders of Sophie" },
  { title: "The Blood of Dawnwalker", tag: "most hyped" },
];
