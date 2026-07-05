import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Player } from '../../models/player.model';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-list.component.html',
  styleUrl: './player-list.component.css'
})
export class PlayerListComponent {
  @Input() players: Player[] = [];
  @Output() select = new EventEmitter<number>();

  constructor(public playerService: PlayerService) {}

  ai(p: Player) {
    return this.playerService.ai(p);
  }

  getBackgroundImage(p: Player): string {
    const imagePath = p.img;
    return imagePath ? `url("${encodeURI(imagePath)}")` : 'none';
  }
}
