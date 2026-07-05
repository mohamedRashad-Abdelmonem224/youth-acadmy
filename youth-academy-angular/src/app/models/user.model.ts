export type UserRole = 'coach' | 'scout' | 'player' | 'viewer' | 'admin';

export interface User {
  username: string;
  password: string;
  role: UserRole;
}
