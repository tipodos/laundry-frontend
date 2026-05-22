import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginRequest, LoginResponse } from '../models/auth.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = `${environment.apiUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request);
  }

  guardarSesion(response: LoginResponse): void {
    localStorage.setItem('token', response.token);
    localStorage.setItem('usuario', response.usuario);
    localStorage.setItem('nombre', response.nombre);
    localStorage.setItem('role', response.role);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  obtenerNombre(): string | null {
    return localStorage.getItem('nombre');
  }

  obtenerRole(): string | null {
    return localStorage.getItem('role');
  }

  estaLogueado(): boolean {
    return this.obtenerToken() !== null;
  }

  cerrarSesion(): void {
    localStorage.clear();
  }
}