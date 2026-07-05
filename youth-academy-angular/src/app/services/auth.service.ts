import { Injectable, signal } from '@angular/core';
import { User, UserRole } from '../models/user.model';

export interface AuthResult {
  success: boolean;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Currently logged-in user, or null if nobody is logged in. */
  currentUser = signal<User | null>(this.loadCurrentUser());

  private loadCurrentUser(): User | null {
    const raw = localStorage.getItem('currentUser');
    return raw ? JSON.parse(raw) : null;
  }

  private getUsers(): User[] {
    const raw = localStorage.getItem('users');
    return raw ? JSON.parse(raw) : [];
  }

  private saveUsers(users: User[]): void {
    localStorage.setItem('users', JSON.stringify(users));
  }

  register(username: string, password: string, role: UserRole): AuthResult {
    if (!username || !password) {
      return { success: false, message: 'Enter data' };
    }

    const users = this.getUsers();
    if (users.find(u => u.username === username)) {
      return { success: false, message: 'User exists' };
    }

    users.push({ username, password, role });
    this.saveUsers(users);
    return { success: true, message: 'Account created ✔' };
  }

  login(username: string, password: string): AuthResult {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    if (!user) {
      return { success: false, message: 'Wrong login' };
    }

    this.currentUser.set(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
    return { success: true, message: `Welcome ${user.username}` };
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.currentUser.set(null);
  }
}
