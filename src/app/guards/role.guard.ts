import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const rolesPermitidos: string[] = route.data['roles'];
    const rolUsuario = this.authService.obtenerRole();

    if (!rolUsuario) {
      this.router.navigate(['/login']);
      return false;
    }

    if (rolesPermitidos.includes(rolUsuario)) {
      return true;
    }

    this.router.navigate(['/dashboard']);
    return false;
  }
}