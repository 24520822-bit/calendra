export interface AuthUser {
  id: number;
  name: string;
}

export interface LoginResult {
  user: AuthUser;
  token: string;
}
