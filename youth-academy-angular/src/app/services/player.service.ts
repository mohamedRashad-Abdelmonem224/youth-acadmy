import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { AiVerdict, Player } from '../models/player.model';

interface PlayerCustomData {
  img?: string;
  video?: string;
  pos: string;
  team?: string;
}

export interface NewPlayerInput {
  name: string;
  team: string;
  position: string;
  img: string;
  video: string;
  goals: number;
  assists: number;
  matches: number;
}

const API_BASE_URL = 'http://localhost:3500/api';

/** Players that are always shown at the top of the "TOP 10#" view. */
const SPECIAL_NAMES = ['حمزة عبد الكريم', 'بلال عطيه', 'إبراهيم عادل', 'محمد هيثم', 'محمد ابراهيم'];

const NAMES: string[] = [
  'حمزة عبد الكريم', 'بلال عطيه', 'محمد هيثم', 'أحمد حسن', 'عمر فاروق',
  'مصطفى طارق', 'يوسف نبيل', 'علي سعيد', 'محمد خالد', 'حسن جمال',
  'كريم عادل', 'عبدالرحمن فتحي', 'محمود شريف', 'سيف الدين أحمد', 'زياد أشرف',
  'مالك اسامه', 'تامر حسام', 'إبراهيم عادل', 'وليد جمال', 'محمد ابراهيم',
  'كريم سامي', 'ياسين عادل', 'نور طارق', 'أحمد عبد الله', 'محمد شريف',
  'أحمد صلاح', 'إسلام أحمد', 'مروان حسين', 'أدهم محمود', 'سيف مصطفى',
  'عبدالله خالد', 'عمر هشام', 'كريم احمد', 'يوسف أشرف', 'أحمد تامر',
  'محمود أحمد', 'علي محمود', 'حسام عبد الله', 'أحمد ربيع', 'محمد طارق',
  'مصطفى علي', 'يوسف محمود', 'إبراهيم حسن', 'أحمد عبد الرحمن', 'عمر سعيد',
  'محمد علي', 'كريم عبد العزيز', 'سيف أحمد', 'بلال محمود', 'هشام أحمد',
  'عمر مصطفى', 'أحمد يوسف', 'محمد حسام', 'عمرو بيبو', 'علي أحمد',
  'كريم عبد الله', 'مصطفى أحمد', 'يوسف خالد', 'أحمد محمود', 'محمد أشرف',
  'عمر خالد', 'سيف محمود', 'كريم فتحي', 'أحمد حسام', 'بلال أحمد',
  'محمد عادل', 'ياسين أحمد', 'مصطفى هشام', 'عمر عبد الله', 'أحمد خالد'
];

// NOTE: image paths point to `assets/image/...`. Copy your original `image/`
// folder into `src/assets/image/` so these resolve correctly (see README).
const PLAYERS_CUSTOM_DATA: Record<string, PlayerCustomData> = {
  'حمزة عبد الكريم': { img: 'assets/image/حمزه.PNG', video: 'https://youtu.be/lKy60baA1cM', pos: 'ST', team: 'Barcelona' },
  'بلال عطيه': { img: 'assets/image/بلال.PNG', video: 'https://youtu.be/b6Oyprcl5u4', pos: 'CM', team: 'Alahly' },
  'محمد هيثم': { img: 'assets/image/محمد.PNG', video: 'https://youtu.be/xEsoArofozI', pos: 'ST', team: 'National Portugal' },
  'إبراهيم عادل': { img: 'assets/image/ابراهيم عادل.PNG', video: 'https://youtube.com/shorts/UmM3Ggh56Ik', pos: 'CM', team: 'Alahly' },
  'محمد ابراهيم': { img: 'assets/image/محمد ابراهيم.PNG', video: 'https://youtube.com/shorts/LYiUBqNrnGc', pos: 'RB', team: 'Zamalek' },
  'كريم احمد': { img: 'assets/image/كريم احمد.PNG', video: 'https://youtube.com/shorts/hvQYUvKqzqk', pos: 'ST', team: 'Liverpool' },
  'عمرو بيبو': { img: 'assets/image/عمرو بيبو.PNG', video: 'https://youtube.com/shorts/7EvJeAgZY0g', pos: 'ST', team: 'aurawa' },
  'مالك اسامه': { img: 'assets/image/مالك اسامه.PNG', pos: 'gk', team: 'smouha' }
};

@Injectable({ providedIn: 'root' })
export class PlayerService {
  private readonly apiUrl = API_BASE_URL;

  players = signal<Player[]>(this.generatePlayers());
  pendingPlayers = signal<Player[]>(this.loadPending());

  constructor(private http: HttpClient) {}

  private loadPending(): Player[] {
    const raw = localStorage.getItem('pendingPlayers');
    return raw ? JSON.parse(raw) : [];
  }

  private savePending(list: Player[]): void {
    localStorage.setItem('pendingPlayers', JSON.stringify(list));
    this.pendingPlayers.set(list);
  }

  /** Converts a YouTube watch/shorts/short-link URL into an embeddable URL. */
  getEmbedUrl(url: string): string {
    if (!url) return '';
    let videoId = '';
    if (url.includes('shorts/')) videoId = url.split('shorts/')[1].split('?')[0].trim();
    else if (url.includes('youtu.be/')) videoId = url.split('youtu.be/')[1].split('?')[0].trim();
    else if (url.includes('v=')) videoId = url.split('v=')[1].split('&')[0].trim();
    return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
  }

  private rating(seed: number): number[] {
    return [60 + (seed % 7), 63 + (seed % 9), 66 + (seed % 11), 70 + (seed % 13), 75 + (seed % 17)];
  }

  private createPlayerAvatar(name: string, index: number): string {
    const knownImage = PLAYERS_CUSTOM_DATA[name]?.img;
    if (knownImage) return knownImage;

    const initials = name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0] || '')
      .join('')
      .toUpperCase() || 'P';

    const colors = ['#0f766e', '#2563eb', '#dc2626', '#7c3aed', '#b45309'];
    const background = colors[index % colors.length];
    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
        <rect width="400" height="400" rx="24" fill="${background}"/>
        <circle cx="200" cy="150" r="90" fill="rgba(255,255,255,0.18)"/>
        <path d="M145 245c18-40 92-44 110 0v80H145z" fill="#f8fafc" opacity="0.9"/>
        <circle cx="200" cy="145" r="52" fill="#f8fafc"/>
        <text x="200" y="280" text-anchor="middle" font-family="Arial, sans-serif" font-size="48" font-weight="700" fill="#ffffff">${initials}</text>
      </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  private generatePlayers(): Player[] {
    return NAMES.map((name, i) => {
      const seed = i * 13 + 7;
      const custom: PlayerCustomData = PLAYERS_CUSTOM_DATA[name] || {
        img: this.createPlayerAvatar(name, i),
        video: 'https://www.youtube.com/embed/5PSNL1qE6VY',
        pos: ['ST', 'CM', 'CB', 'GK'][i % 4],
        team: 'Youth Academy'
      };

      return {
        id: i,
        name,
        position: custom.pos,
        team: custom.team || 'Youth Academy',
        img: custom.img || 'https://via.placeholder.com/400',
        video: this.getEmbedUrl(custom.video || ''),
        stats: {
          goals: Math.floor(Math.random() * 20),
          assists: Math.floor(Math.random() * 12),
          matches: 20 + Math.floor(Math.random() * 20),
          injuries: Math.floor(Math.random() * 4)
        },
        rating: this.rating(seed)
      };
    });
  }

  /** Same scouting heuristic as the original app. */
  ai(p: Player): AiVerdict {
    if (SPECIAL_NAMES.includes(p.name)) {
      return { text: '🔥 First Team Player', cls: 'good' };
    }
    const score = p.rating[4] + p.stats.goals * 2 + p.stats.assists * 1.5 - p.stats.injuries * 5;
    if (score >= 110) return { text: '🔥 First Team Ready', cls: 'good' };
    if (score >= 85) return { text: '⚖ Rotation Player', cls: 'mid' };
    return { text: '🌱 Needs Development', cls: 'bad' };
  }

  getTop10(all: Player[]): Player[] {
    const special = all.filter(p => SPECIAL_NAMES.includes(p.name));
    const rest = [...all]
      .filter(p => !SPECIAL_NAMES.includes(p.name))
      .sort((a, b) => b.rating[4] - a.rating[4])
      .slice(0, 10 - special.length);
    return [...special, ...rest];
  }

  submitNewPlayer(data: NewPlayerInput): Observable<Player> {
    const p: Player = {
      id: Date.now(),
      name: data.name,
      team: data.team || 'Youth Academy',
      position: data.position,
      img: data.img || this.createPlayerAvatar(data.name, 0),
      video: this.getEmbedUrl(data.video),
      stats: { goals: data.goals || 0, assists: data.assists || 0, matches: data.matches || 0, injuries: 0 },
      rating: [60, 65, 70, 75, 80],
      status: 'pending'
    };

    const payload = {
      name: p.name,
      team: p.team,
      position: p.position,
      img: p.img,
      video: data.video,
      stats: p.stats,
      rating: p.rating,
      status: p.status
    };

    return this.http.post<{ status: string; data: Record<string, any> }>(this.apiUrl, payload).pipe(
      tap(() => this.savePending([...this.pendingPlayers(), p])),
      map(() => p)
    );
  }

  approvePending(id: number): void {
    const pending = this.pendingPlayers();
    const p = pending.find(x => x.id === id);
    if (!p) return;
    this.players.set([...this.players(), { ...p, status: 'approved' }]);
    this.savePending(pending.filter(x => x.id !== id));
  }

  rejectPending(id: number): void {
    this.savePending(this.pendingPlayers().filter(x => x.id !== id));
  }
}
