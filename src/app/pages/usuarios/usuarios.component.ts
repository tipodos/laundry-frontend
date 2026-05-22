import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UsuarioService } from '../../services/usuario.service';
import { RoleService } from '../../services/role.service';
import { User } from '../../models/user.model';
import { UsuarioModalComponent } from './usuario-modal.component';

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatCardModule, MatSnackBarModule,
    MatDialogModule, MatTooltipModule
  ],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.css'
})
export class UsuariosComponent implements OnInit {

  usuarios: User[] = [];
  roles: any[] = [];
  columnas = ['nombre', 'usuario', 'role', 'estado', 'acciones'];

  constructor(
    private usuarioService: UsuarioService,
    private roleService: RoleService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargarUsuarios();
    this.cargarRoles();
  }

  cargarUsuarios() {
    this.usuarioService.listar().subscribe({
      next: (data) => { this.usuarios = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar usuarios')
    });
  }

  cargarRoles() {
    this.roleService.listar().subscribe({
      next: (data) => { this.roles = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar roles')
    });
  }

  abrirModal(usuario?: User) {
    const dialogRef = this.dialog.open(UsuarioModalComponent, {
      width: '460px',
      disableClose: true,
      data: { usuario: usuario || null, roles: this.roles }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargarUsuarios();
    });
  }

  eliminar(id: number) {
  if (confirm('¿Eliminar este usuario?')) {
    this.usuarioService.eliminar(id).subscribe({
      next: () => { this.mostrarMensaje('Usuario eliminado'); this.cargarUsuarios(); },
      error: () => this.mostrarMensaje('❌ No se puede eliminar, tiene órdenes registradas')
    });
  }
}

  mostrarMensaje(msg: string) {
    this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
  }
}