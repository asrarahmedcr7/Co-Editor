import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { SocketService } from '../../services/socket.service';
@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  username = '';
  password = '';
  isLoading = false;

  constructor(private router: Router, 
    private authService: AuthService, 
    private socketService: SocketService) {
    
  }

  onSubmit() {
    console.log(this.username, this.password)
    if(this.username != '' && this.password != '') {
      this.isLoading = true;
      const creds = {username: this.username, password: this.password};
      this.authService.login(creds).subscribe({
        next: (response: any) => {
          console.log(response);
          this.isLoading = false;
          if(response.success == true) {
            localStorage.setItem("jwt_token", response.token);
            localStorage.setItem("userId", response.userId);
            localStorage.setItem("username", response.username);
            this.socketService.connectSocket(response.token);
            // this.socketService.sendMessage('create', "helloo Sockett");
            this.router.navigateByUrl("/home");
          }
          else {
            window.alert("Incorrect Password");
          }
        }
      }) 
    }
  }
}
