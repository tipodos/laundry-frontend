import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { ClientesComponent } from './pages/clientes/clientes.component';
import { CategoriasComponent } from './pages/categorias/categorias.component';
import { ServiciosComponent } from './pages/servicios/servicios.component';
import { UsuariosComponent } from './pages/usuarios/usuarios.component';
import { OrdenesComponent } from './pages/ordenes/ordenes.component';
import { ReportesComponent } from './pages/reportes/reportes.component';
import { RoleGuard } from './guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  {
    path: '',
    component: LayoutComponent,
    children: [
      { path: 'dashboard',  component: DashboardComponent },
      { path: 'clientes',   component: ClientesComponent },
      { path: 'ordenes',    component: OrdenesComponent },

      // Solo ADMIN
      {
        path: 'categorias',
        component: CategoriasComponent,
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'servicios',
        component: ServiciosComponent,
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'usuarios',
        component: UsuariosComponent,
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] }
      },
      {
        path: 'reportes',
        component: ReportesComponent,
        canActivate: [RoleGuard],
        data: { roles: ['ADMIN'] }
      },
    ]
  },
  { path: '**', redirectTo: 'login' }
];