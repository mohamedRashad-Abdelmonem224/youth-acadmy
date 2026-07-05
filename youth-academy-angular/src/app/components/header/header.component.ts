import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  @Input() isAdmin = false;

  @Output() top10 = new EventEmitter<void>();
  @Output() all = new EventEmitter<void>();
  @Output() filter = new EventEmitter<string>();
  @Output() adminReview = new EventEmitter<void>();

  onFilterChange(value: string): void {
    this.filter.emit(value);
  }
}
