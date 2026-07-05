export interface PlayerStats {
  goals: number;
  assists: number;
  matches: number;
  injuries: number;
}

export interface Player {
  id: number;
  name: string;
  position: string;
  team: string;
  img: string;
  video: string;
  stats: PlayerStats;
  rating: number[];
  status?: 'pending' | 'approved';
}

export interface AiVerdict {
  text: string;
  cls: 'good' | 'mid' | 'bad';
}
