import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  usuario = '';
  password = '';
  cargando = false;
  error = '';
  ocultarPassword = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login() {
    if (!this.usuario || !this.password) {
      this.error = 'Ingresa usuario y contraseña';
      return;
    }

    this.cargando = true;
    this.error = '';

    this.authService.login({ usuario: this.usuario, password: this.password })
      .subscribe({
        next: (response) => {
          this.authService.guardarSesion(response);
          this.router.navigate(['/dashboard']);
        },
        error: () => {
          this.error = 'Usuario o contraseña incorrectos';
          this.cargando = false;
        }
      });
  }
}