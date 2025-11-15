import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  username = '';
  email = '';
  password = '';

  constructor(private authService: AuthService, private router: Router) {

  }

  onSubmit() {
    if (this.username && this.email && this.password) {
      this.authService.register({username: this.username, password: this.password, email: this.email}).subscribe(
        {
          next: (response: any) => {
            console.log(response);
            if(response.success == true) {
              this.router.navigateByUrl("/editor");
            }
          },
          error: (err) => {
            console.log(err);
          }
        }
      )
    } else {
      alert('Please fill in all fields');
    }
  }
}
