import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ClienteService } from '../../services/cliente.service';

@Component({
  selector: 'app-cliente-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatButtonModule, MatIconModule, MatSnackBarModule
  ],
  template: `
    <div class="modal-container">

      <div class="modal-header">
        <div class="modal-header-left">
          <mat-icon>person</mat-icon>
          <div>
            <h2>{{ editando ? 'Editar Cliente' : 'Nuevo Cliente' }}</h2>
            <p>{{ editando ? 'Modifica los datos del cliente' : 'Registra un nuevo cliente' }}</p>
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
          <label>DNI <span class="opcional">(Opcional)</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">🪪</span>
            <input [(ngModel)]="dni" placeholder="Ej: 12345678"
                   maxlength="8" class="input-field">
          </div>
        </div>

        <div class="campo">
          <label>Celular <span class="opcional">(Opcional)</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">📱</span>
            <input [(ngModel)]="celular" placeholder="Ej: 987654321"
                   maxlength="9" class="input-field">
          </div>
        </div>

      </div>

      <div class="modal-footer">
        <button class="btn-cancelar" (click)="cerrar()">Cancelar</button>
        <button class="btn-guardar" (click)="guardar()">
          <mat-icon>save</mat-icon>
          {{ editando ? 'Actualizar' : 'Registrar Cliente' }}
        </button>
      </div>

    </div>
  `,
  styles: [`
    .modal-container { display: flex; flex-direction: column; }

    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: #1565c0; color: white;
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
    .opcional { color: #888; font-weight: 400; }

    .input-icon-wrap { display: flex; align-items: center; border: 1.5px solid #ddd; border-radius: 8px; overflow: hidden; transition: border 0.2s; }
    .input-icon-wrap:focus-within { border-color: #1565c0; }
    .input-icon { padding: 10px 12px; background: #f5f5f5; font-size: 16px; }
    .input-field { flex: 1; padding: 10px 14px; border: none; outline: none; font-size: 14px; }

    .btn-cancelar { padding: 10px 24px; border: 1.5px solid #ddd; border-radius: 8px; background: white; cursor: pointer; font-size: 14px; }
    .btn-cancelar:hover { background: #f5f5f5; }
    .btn-guardar { display: flex; align-items: center; gap: 6px; padding: 10px 24px; background: #1565c0; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn-guardar:hover { background: #0d47a1; }
  `]
})
export class ClienteModalComponent {

  editando = false;
  nombre = '';
  dni = '';
  celular = '';

  constructor(
    private dialogRef: MatDialogRef<ClienteModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private clienteService: ClienteService,
    private snackBar: MatSnackBar
  ) {
    if (data.cliente) {
      this.editando = true;
      this.nombre = data.cliente.nombre;
      this.dni = data.cliente.dni || '';
      this.celular = data.cliente.celular || '';
    }
  }

  guardar() {
    if (!this.nombre) {
      this.snackBar.open('El nombre es obligatorio', 'Cerrar', { duration: 3000 });
      return;
    }

    const cliente = { nombre: this.nombre, dni: this.dni, celular: this.celular };

    if (this.editando && this.data.cliente.id) {
      this.clienteService.actualizar(this.data.cliente.id, cliente).subscribe({
        next: () => { this.snackBar.open('Cliente actualizado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al actualizar', 'Cerrar', { duration: 3000 })
      });
    } else {
      this.clienteService.guardar(cliente).subscribe({
        next: () => { this.snackBar.open('Cliente registrado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al registrar', 'Cerrar', { duration: 3000 })
      });
    }
  }

  cerrar() { this.dialogRef.close(false); }
}