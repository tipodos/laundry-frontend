import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UsuarioService } from '../../services/usuario.service';
import { Role } from '../../models/role.model';

@Component({
  selector: 'app-usuario-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatButtonModule, MatIconModule, MatSnackBarModule
  ],
  template: `
    <div class="modal-container">

      <div class="modal-header">
        <div class="modal-header-left">
          <mat-icon>manage_accounts</mat-icon>
          <div>
            <h2>{{ editando ? 'Editar Usuario' : 'Nuevo Usuario' }}</h2>
            <p>{{ editando ? 'Modifica los datos del usuario' : 'Registra un nuevo usuario al sistema' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="cerrar()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="modal-body">

        <div class="campo">
          <label>Nombre completo <span class="requerido">*</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">👤</span>
            <input [(ngModel)]="nombre" placeholder="Ej: Juan Pérez" class="input-field">
          </div>
        </div>

        <div class="campo">
          <label>Usuario <span class="requerido">*</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">🔑</span>
            <input [(ngModel)]="usuario" placeholder="Ej: juan123"
                   [disabled]="editando" class="input-field">
          </div>
        </div>

        <div class="campo" *ngIf="!editando">
          <label>Contraseña <span class="requerido">*</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">🔒</span>
            <input [(ngModel)]="password"
                   [type]="verPassword ? 'text' : 'password'"
                   placeholder="Mínimo 6 caracteres" class="input-field">
            <span class="input-icon toggle-pass"
                  (click)="verPassword = !verPassword">
              {{ verPassword ? '🙈' : '👁️' }}
            </span>
          </div>
        </div>

        <div class="campo">
          <label>Rol <span class="requerido">*</span></label>
          <div class="chips-row">
            <button class="chip"
                    *ngFor="let r of roles"
                    [class.chip-activo]="roleId === r.id"
                    (click)="roleId = r.id!">
              {{ r.role }}
            </button>
          </div>
        </div>

        <div class="campo">
          <label>Estado</label>
          <div class="chips-row">
            <button class="chip" [class.chip-activo]="estado === true"
                    (click)="estado = true">✅ Activo</button>
            <button class="chip" [class.chip-activo]="estado === false"
                    (click)="estado = false">❌ Inactivo</button>
          </div>
        </div>

      </div>

      <div class="modal-footer">
        <button class="btn-cancelar" (click)="cerrar()">Cancelar</button>
        <button class="btn-guardar" (click)="guardar()">
          <mat-icon>save</mat-icon>
          {{ editando ? 'Actualizar' : 'Crear Usuario' }}
        </button>
      </div>

    </div>
  `,
  styles: [`
    .modal-container { display: flex; flex-direction: column; }
    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: #6a1b9a; color: white;
    }
    .modal-header-left { display: flex; align-items: center; gap: 12px; }
    .modal-header mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .modal-header h2 { margin: 0; font-size: 18px; }
    .modal-header p { margin: 0; font-size: 12px; opacity: 0.85; }
    .modal-header button { color: white; }
    .modal-body { padding: 24px; }
    .modal-footer {
      display: flex; justify-content: flex-end; gap: 12px;
      padding: 16px 24px; border-top: 1px solid #eee;
    }
    .campo { margin-bottom: 20px; }
    .campo label { display: block; font-size: 13px; font-weight: 600; color: #444; margin-bottom: 8px; }
    .requerido { color: #e53935; }
    .input-icon-wrap { display: flex; align-items: center; border: 1.5px solid #ddd; border-radius: 8px; overflow: hidden; transition: border 0.2s; }
    .input-icon-wrap:focus-within { border-color: #6a1b9a; }
    .input-icon { padding: 10px 12px; background: #f5f5f5; font-size: 16px; }
    .toggle-pass { cursor: pointer; }
    .input-field { flex: 1; padding: 10px 14px; border: none; outline: none; font-size: 14px; }
    .chips-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .chip { padding: 6px 16px; border: 1.5px solid #ddd; border-radius: 20px; background: white; cursor: pointer; font-size: 13px; transition: all 0.2s; }
    .chip:hover { border-color: #6a1b9a; color: #6a1b9a; }
    .chip-activo { background: #f3e5f5; border-color: #6a1b9a; color: #6a1b9a; font-weight: 600; }
    .btn-cancelar { padding: 10px 24px; border: 1.5px solid #ddd; border-radius: 8px; background: white; cursor: pointer; font-size: 14px; }
    .btn-cancelar:hover { background: #f5f5f5; }
    .btn-guardar { display: flex; align-items: center; gap: 6px; padding: 10px 24px; background: #6a1b9a; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn-guardar:hover { background: #4a148c; }
  `]
})
export class UsuarioModalComponent implements OnInit {

  editando = false;
  nombre = '';
  usuario = '';
  password = '';
  roleId = 0;
  estado = true;
  verPassword = false;
  roles: Role[] = [];

  constructor(
    private dialogRef: MatDialogRef<UsuarioModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private usuarioService: UsuarioService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.roles = this.data.roles || [];
    if (this.data.usuario) {
      this.editando = true;
      this.nombre = this.data.usuario.nombre;
      this.usuario = this.data.usuario.usuario;
      this.roleId = this.data.usuario.role.id;
      this.estado = this.data.usuario.estado;
    }
  }

  guardar() {
    if (!this.nombre || !this.usuario) {
      this.snackBar.open('Nombre y usuario son obligatorios', 'Cerrar', { duration: 3000 });
      return;
    }
    if (!this.editando && !this.password) {
      this.snackBar.open('La contraseña es obligatoria', 'Cerrar', { duration: 3000 });
      return;
    }
    if (!this.roleId) {
      this.snackBar.open('Selecciona un rol', 'Cerrar', { duration: 3000 });
      return;
    }

    const user: any = {
      nombre: this.nombre,
      usuario: this.usuario,
      password: this.password,
      estado: this.estado,
      role: { id: this.roleId }
    };

    if (this.editando && this.data.usuario.id) {
      this.usuarioService.actualizar(this.data.usuario.id, user).subscribe({
        next: () => { this.snackBar.open('Usuario actualizado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al actualizar', 'Cerrar', { duration: 3000 })
      });
    } else {
      this.usuarioService.guardar(user).subscribe({
        next: () => { this.snackBar.open('Usuario creado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al crear', 'Cerrar', { duration: 3000 })
      });
    }
  }

  cerrar() { this.dialogRef.close(false); }
}