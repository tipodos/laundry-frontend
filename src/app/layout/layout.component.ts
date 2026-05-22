import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [
    CommonModule, RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatListModule,
    MatIconModule, MatButtonModule
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css'
})
export class LayoutComponent {

  menuAdmin = [
    { label: 'Dashboard',  icon: 'dashboard',       ruta: '/dashboard' },
    { label: 'Clientes',   icon: 'people',           ruta: '/clientes' },
    { label: 'Órdenes',    icon: 'receipt_long',     ruta: '/ordenes' },
    { label: 'Categorías', icon: 'category',         ruta: '/categorias' },
    { label: 'Servicios',  icon: 'dry_cleaning',     ruta: '/servicios' },
    { label: 'Usuarios',   icon: 'manage_accounts',  ruta: '/usuarios' },
    { label: 'Reportes',   icon: 'assessment',       ruta: '/reportes' },
  ];

  menuEmpleado = [
    { label: 'Dashboard', icon: 'dashboard',   ruta: '/dashboard' },
    { label: 'Clientes',  icon: 'people',      ruta: '/clientes' },
    { label: 'Órdenes',   icon: 'receipt_long', ruta: '/ordenes' },
  ];

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  get menuItems() {
    return this.esAdmin() ? this.menuAdmin : this.menuEmpleado;
  }

  esAdmin(): boolean {
    return this.authService.obtenerRole() === 'ADMIN';
  }

  obtenerNombre(): string {
    return this.authService.obtenerNombre() || 'Usuario';
  }

  obtenerRole(): string {
    return this.authService.obtenerRole() || '';
  }

  cerrarSesion() {
    this.authService.cerrarSesion();
    this.router.navigate(['/login']);
  }
}