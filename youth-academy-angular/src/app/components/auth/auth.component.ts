import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { UserRole } from '../../models/user.model';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './auth.component.html',
  styleUrl: './auth.component.css'
})
export class AuthComponent {
  username = '';
  password = '';
  role: UserRole = 'coach';

  constructor(private auth: AuthService) {}

  register(): void {
    const result = this.auth.register(this.username, this.password, this.role);
    alert(result.message);
  }

  login(): void {
    const result = this.auth.login(this.username, this.password);
    alert(result.message);
  }
}
