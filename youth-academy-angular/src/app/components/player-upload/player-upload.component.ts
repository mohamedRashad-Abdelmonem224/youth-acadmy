import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PlayerService } from '../../services/player.service';

@Component({
  selector: 'app-player-upload',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './player-upload.component.html',
  styleUrl: './player-upload.component.css'
})
export class PlayerUploadComponent {
  name = '';
  team = '';
  goals: number | null = null;
  assists: number | null = null;
  matches: number | null = null;
  position = '';
  img = '';
  video = '';

  constructor(private playerService: PlayerService) {}

  submit(): void {
    if (!this.name) {
      alert('برجاء إدخال الاسم');
      return;
    }

    this.playerService.submitNewPlayer({
      name: this.name,
      team: this.team,
      position: this.position,
      img: this.img,
      video: this.video,
      goals: this.goals ?? 0,
      assists: this.assists ?? 0,
      matches: this.matches ?? 0
    }).subscribe({
      next: () => {
        alert('تم الإرسال بنجاح! أرقامك في انتظار موافقة الأدمن.');
        this.reset();
      },
      error: (err) => {
        console.error(err);
        alert('حدث خطأ أثناء إرسال البيانات. حاول مرة أخرى.');
      }
    });
  }

  private reset(): void {
    this.name = '';
    this.team = '';
    this.img = '';
    this.video = '';
    this.position = '';
    this.goals = null;
    this.assists = null;
    this.matches = null;
  }
}
