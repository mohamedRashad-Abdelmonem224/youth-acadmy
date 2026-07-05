import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-admin-review',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './admin-review.component.html',
  styleUrl: './admin-review.component.css'
})
export class AdminReviewComponent {
  constructor(public playerService: PlayerService) {}

  approve(id: number): void {
    this.playerService.approvePending(id);
  }

  reject(id: number): void {
    this.playerService.rejectPending(id);
  }
}
