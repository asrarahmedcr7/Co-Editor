import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { EditorComponent } from './components/editor/editor.component';
import { AuthGuard } from './guards/auth.guard';
import { HomeComponent } from './components/home/home.component';

export const routes: Routes = [ 
    {path: "login", component: LoginComponent}, 
    {path: "register", component: RegisterComponent}, 
    {path: "home", component: HomeComponent, canActivate: [AuthGuard]},
    {path: "editor", component: EditorComponent, canActivate: [AuthGuard]},
    {path: "", redirectTo: "/login", pathMatch: 'full'}
];
