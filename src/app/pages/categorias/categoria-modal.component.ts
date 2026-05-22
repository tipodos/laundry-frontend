import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoriaService } from '../../services/categoria.service';

@Component({
  selector: 'app-categoria-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule,
    MatButtonModule, MatIconModule, MatSnackBarModule
  ],
  template: `
    <div class="modal-container">

      <div class="modal-header">
        <div class="modal-header-left">
          <mat-icon>category</mat-icon>
          <div>
            <h2>{{ editando ? 'Editar Categoría' : 'Nueva Categoría' }}</h2>
            <p>{{ editando ? 'Modifica los datos' : 'Agrega una nueva categoría' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="cerrar()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="modal-body">

        <div class="campo">
          <label>Nombre <span class="requerido">*</span></label>
          <div class="input-icon-wrap">
            <span class="input-icon">🏷️</span>
            <input [(ngModel)]="nombre"
                   placeholder="Ej: Lavandería, Planchado"
                   class="input-field">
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
          {{ editando ? 'Actualizar' : 'Crear Categoría' }}
        </button>
      </div>

    </div>
  `,
  styles: [`
    .modal-container { display: flex; flex-direction: column; }
    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: #e65100; color: white;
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
    .input-icon-wrap:focus-within { border-color: #e65100; }
    .input-icon { padding: 10px 12px; background: #f5f5f5; font-size: 16px; }
    .input-field { flex: 1; padding: 10px 14px; border: none; outline: none; font-size: 14px; }
    .chips-row { display: flex; gap: 8px; }
    .chip { padding: 6px 16px; border: 1.5px solid #ddd; border-radius: 20px; background: white; cursor: pointer; font-size: 13px; transition: all 0.2s; }
    .chip:hover { border-color: #e65100; color: #e65100; }
    .chip-activo { background: #fff3e0; border-color: #e65100; color: #e65100; font-weight: 600; }
    .btn-cancelar { padding: 10px 24px; border: 1.5px solid #ddd; border-radius: 8px; background: white; cursor: pointer; font-size: 14px; }
    .btn-cancelar:hover { background: #f5f5f5; }
    .btn-guardar { display: flex; align-items: center; gap: 6px; padding: 10px 24px; background: #e65100; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn-guardar:hover { background: #bf360c; }
  `]
})
export class CategoriaModalComponent {

  editando = false;
  nombre = '';
  estado = true;
  

  constructor(
    private dialogRef: MatDialogRef<CategoriaModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private categoriaService: CategoriaService,
    private snackBar: MatSnackBar
  ) {
    if (data.categoria) {
      this.editando = true;
      this.nombre = data.categoria.categoria;
      this.estado = data.categoria.estado;
    }
  }

  guardar() {
    if (!this.nombre) {
      this.snackBar.open('El nombre es obligatorio', 'Cerrar', { duration: 3000 });
      return;
    }

    const categoria = { categoria: this.nombre, estado: this.estado };

    if (this.editando && this.data.categoria.id) {
      this.categoriaService.actualizar(this.data.categoria.id, categoria).subscribe({
        next: () => { this.snackBar.open('Categoría actualizada', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al actualizar', 'Cerrar', { duration: 3000 })
      });
    } else {
      this.categoriaService.guardar(categoria).subscribe({
        next: () => { this.snackBar.open('Categoría creada', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al crear', 'Cerrar', { duration: 3000 })
      });
    }
  }

  cerrar() { this.dialogRef.close(false); }
}