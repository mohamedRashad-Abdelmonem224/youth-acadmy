import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Player } from '../../models/player.model';
import { PlayerService } from '../../services/player.service';

// Chart.js is loaded globally via a <script> tag in src/index.html,
// same as in the original HTML page.
declare const Chart: any;

@Component({
  selector: 'app-player-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './player-profile.component.html',
  styleUrl: './player-profile.component.css'
})
export class PlayerProfileComponent implements AfterViewInit, OnChanges {
  @Input({ required: true }) player!: Player;
  @Output() back = new EventEmitter<void>();

  @ViewChild('chartCanvas') chartCanvas?: ElementRef<HTMLCanvasElement>;
  private chart: any;

  constructor(public playerService: PlayerService, private sanitizer: DomSanitizer) {}

  ngAfterViewInit(): void {
    this.renderChart();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['player'] && this.chartCanvas) {
      this.renderChart();
    }
  }

  aiText(): string {
    return this.playerService.ai(this.player).text;
  }

  safeVideoUrl(): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(this.player.video);
  }

  private renderChart(): void {
    if (!this.chartCanvas || typeof Chart === 'undefined') return;
    if (this.chart) this.chart.destroy();
    this.chart = new Chart(this.chartCanvas.nativeElement, {
      type: 'line',
      data: {
        labels: ['2022', '2023', '2024', '2025', '2026'],
        datasets: [{ label: 'التقييم', data: this.player.rating, borderColor: 'red', tension: 0.4 }]
      }
    });
  }
}
