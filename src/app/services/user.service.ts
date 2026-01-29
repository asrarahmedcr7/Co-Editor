import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

interface UserDTO  {
  username: string,
  email: string
}

@Injectable({
  providedIn: 'root'
})

export class UserService {

  private url: string = 'http://localhost:8080/api/users'

  constructor(private http: HttpClient) { }

  getAllUsers() {
    return this.http.get<UserDTO[]>(`${this.url}/all-users`);
  }

}
