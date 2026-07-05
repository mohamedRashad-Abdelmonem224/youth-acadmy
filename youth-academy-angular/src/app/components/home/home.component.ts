import { CommonModule } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { PlayerService } from '../../services/player.service';
import { HeaderComponent } from '../header/header.component';
import { PlayerListComponent } from '../player-list/player-list.component';
import { PlayerProfileComponent } from '../player-profile/player-profile.component';
import { PlayerUploadComponent } from '../player-upload/player-upload.component';
import { AdminReviewComponent } from '../admin-review/admin-review.component';

type ViewMode = 'list' | 'profile' | 'admin';
type ListMode = 'top10' | 'all' | 'filtered';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    PlayerListComponent,
    PlayerProfileComponent,
    PlayerUploadComponent,
    AdminReviewComponent
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  view = signal<ViewMode>('list');
  listMode = signal<ListMode>('top10');
  filterPos = signal('all');
  sectionTitle = signal('TOP 10#');
  selectedPlayerId = signal<number | null>(null);

  players = this.playerService.players;

  visiblePlayers = computed(() => {
    const all = this.players();
    switch (this.listMode()) {
      case 'top10':
        return this.playerService.getTop10(all);
      case 'filtered':
        return all.filter(p => p.position.toUpperCase() === this.filterPos().toUpperCase());
      default:
        return all;
    }
  });

  selectedPlayer = computed(() => {
    const id = this.selectedPlayerId();
    return id === null ? null : this.players().find(p => p.id === id) ?? null;
  });

  isAdmin = computed(() => this.auth.currentUser()?.role === 'admin');
  isPlayer = computed(() => this.auth.currentUser()?.role === 'player');

  constructor(public auth: AuthService, public playerService: PlayerService) {}

  showTop10(): void {
    this.listMode.set('top10');
    this.sectionTitle.set('TOP 10#');
    this.view.set('list');
  }

  showAll(): void {
    this.listMode.set('all');
    this.sectionTitle.set('ALL PLAYERS');
    this.view.set('list');
  }

  filterByPosition(pos: string): void {
    if (pos === 'all') {
      this.showTop10();
      return;
    }
    this.listMode.set('filtered');
    this.filterPos.set(pos);
    this.sectionTitle.set(pos + ' PLAYERS');
    this.view.set('list');
  }

  openPlayer(id: number): void {
    this.selectedPlayerId.set(id);
    this.view.set('profile');
  }

  back(): void {
    this.view.set('list');
    this.selectedPlayerId.set(null);
  }

  toggleAdminReview(): void {
    this.view.set(this.view() === 'admin' ? 'list' : 'admin');
  }

  logout(): void {
    this.auth.logout();
  }
}
