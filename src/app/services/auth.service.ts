import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = "http://localhost:8080/api/auth";
  private token_key = "jwt_token";
  /**
   *
   */
  constructor(private httpClient: HttpClient) {
    
  }

  register(userData: {username: string, password: string, email: string }){
    return this.httpClient.post(`${this.apiUrl}/register`, {username: userData.username, password: userData.password, email: userData.email})
  }

  login(credentials: {username: string, password: string}) {
    return this.httpClient.post<{token: string}>(`${this.apiUrl}/login`, {username: credentials.username, password: credentials.password});
  }

  getToken(): string | null {
    return localStorage.getItem(this.token_key);
  }

  logout() {
    localStorage.removeItem(this.token_key);
  }

}
