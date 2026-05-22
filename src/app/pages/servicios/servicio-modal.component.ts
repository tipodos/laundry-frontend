import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatChipsModule } from '@angular/material/chips';
import { ServicioService } from '../../services/servicio.service';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.model';

@Component({
  selector: 'app-servicio-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatIconModule, MatInputModule, MatSnackBarModule, MatChipsModule
  ],
  template: `
    <div class="modal-container">

      <!-- Header -->
      <div class="modal-header">
        <div class="modal-header-left">
          <mat-icon>dry_cleaning</mat-icon>
          <div>
            <h2>{{ editando ? 'Editar Servicio' : 'Crear Servicio' }}</h2>
            <p>{{ editando ? 'Modifica los datos del servicio' : 'Agrega un nuevo producto al catálogo' }}</p>
          </div>
        </div>
        <button mat-icon-button (click)="cerrar()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Body -->
      <div class="modal-body">

        <!-- Nombre -->
        <div class="campo">
          <label>Nombre del Servicio <span class="requerido">*</span></label>
          <input [(ngModel)]="nombre" placeholder="Ej: Lavado de polos" class="input-field">
        </div>

        <!-- Tipo -->
        <div class="campo">
          <label>Tipo de Servicio <span class="requerido">*</span></label>
          <div class="chips-row">
            <button class="chip" [class.chip-activo]="tipo === 'Kilo'"
                    (click)="tipo = 'Kilo'">Kilo</button>
            <button class="chip" [class.chip-activo]="tipo === 'Pieza'"
                    (click)="tipo = 'Pieza'">Pieza</button>
            <button class="chip" [class.chip-activo]="tipo === 'Unidad'"
                    (click)="tipo = 'Unidad'">Unidad</button>
          </div>
        </div>

        <!-- Precio -->
        <div class="campo">
          <label>Precio <span class="requerido">*</span></label>
          <div class="precio-row">
            <span class="precio-prefix">S/</span>
            <input [(ngModel)]="precio" type="number" min="0"
                   placeholder="0.00" class="input-field">
            <span class="precio-suffix">x {{ tipo }}</span>
          </div>
        </div>

        <!-- Descripción -->
        <div class="campo">
          <label>Descripción <span class="opcional">(Opcional)</span></label>
          <textarea [(ngModel)]="descripcion"
                    placeholder="Ej: Para prendas delicadas"
                    class="input-field textarea-field" rows="3"></textarea>
        </div>

        <!-- Categoría -->
        <div class="campo">
          <div class="categoria-header">
            <label>Categoría <span class="requerido">*</span></label>
            <button class="btn-nueva-cat" (click)="mostrarNuevaCat = !mostrarNuevaCat">
              + Nueva Categoría
            </button>
          </div>

          <!-- Nueva categoría inline -->
          <div class="nueva-cat-form" *ngIf="mostrarNuevaCat">
            <input [(ngModel)]="nuevaCatNombre"
                   placeholder="Nombre de la categoría"
                   class="input-field">
            <button class="btn-guardar-cat" (click)="crearCategoria()">
              Guardar
            </button>
          </div>

          <div class="chips-row">
            <button class="chip"
                    *ngFor="let cat of categorias"
                    [class.chip-activo]="categoriaId === cat.id"
                    (click)="categoriaId = cat.id!">
              {{ cat.categoria }}
            </button>
          </div>
        </div>

      </div>

      <!-- Footer -->
      <div class="modal-footer">
        <button class="btn-cancelar" (click)="cerrar()">Cancelar</button>
        <button class="btn-guardar" (click)="guardar()">
          <mat-icon>save</mat-icon>
          {{ editando ? 'Actualizar' : 'Crear Servicio' }}
        </button>
      </div>

    </div>
  `,
  styles: [`
    .modal-container { display: flex; flex-direction: column; max-height: 90vh; }

    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: #00897b; color: white;
    }
    .modal-header-left { display: flex; align-items: center; gap: 12px; }
    .modal-header mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .modal-header h2 { margin: 0; font-size: 18px; }
    .modal-header p { margin: 0; font-size: 12px; opacity: 0.85; }
    .modal-header button { color: white; }

    .modal-body { padding: 24px; overflow-y: auto; flex: 1; }
    .modal-footer {
      display: flex; justify-content: flex-end; gap: 12px;
      padding: 16px 24px; border-top: 1px solid #eee;
    }

    .campo { margin-bottom: 20px; }
    .campo label { display: block; font-size: 13px; font-weight: 600; color: #444; margin-bottom: 8px; }
    .requerido { color: #e53935; }
    .opcional { color: #888; font-weight: 400; }

    .input-field {
      width: 100%; padding: 10px 14px; border: 1.5px solid #ddd;
      border-radius: 8px; font-size: 14px; outline: none;
      transition: border 0.2s; box-sizing: border-box;
    }
    .input-field:focus { border-color: #00897b; }
    .textarea-field { resize: vertical; min-height: 80px; }

    .chips-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .chip {
      padding: 6px 16px; border: 1.5px solid #ddd; border-radius: 20px;
      background: white; cursor: pointer; font-size: 13px;
      transition: all 0.2s;
    }
    .chip:hover { border-color: #00897b; color: #00897b; }
    .chip-activo { background: #e0f2f1; border-color: #00897b; color: #00897b; font-weight: 600; }

    .precio-row { display: flex; align-items: center; gap: 8px; }
    .precio-prefix { font-size: 16px; font-weight: 600; color: #555; }
    .precio-suffix { white-space: nowrap; color: #888; font-size: 13px; background: #f5f5f5; padding: 10px 14px; border-radius: 8px; }

    .categoria-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
    .btn-nueva-cat { background: none; border: none; color: #00897b; cursor: pointer; font-size: 13px; font-weight: 600; }
    .nueva-cat-form { display: flex; gap: 8px; margin-bottom: 12px; }
    .btn-guardar-cat { background: #00897b; color: white; border: none; padding: 8px 16px; border-radius: 8px; cursor: pointer; }

    .btn-cancelar {
      padding: 10px 24px; border: 1.5px solid #ddd; border-radius: 8px;
      background: white; cursor: pointer; font-size: 14px;
    }
    .btn-guardar {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 24px; background: #00897b; color: white;
      border: none; border-radius: 8px; cursor: pointer; font-size: 14px;
    }
    .btn-guardar:hover { background: #00695c; }
    .btn-cancelar:hover { background: #f5f5f5; }
  `]
})
export class ServicioModalComponent implements OnInit {

  editando = false;
  nombre = '';
  tipo = 'Kilo';
  precio = 0;
  descripcion = '';
  categoriaId = 0;
  categorias: Categoria[] = [];
  mostrarNuevaCat = false;
  nuevaCatNombre = '';

  constructor(
    private dialogRef: MatDialogRef<ServicioModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private servicioService: ServicioService,
    private categoriaService: CategoriaService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.categorias = this.data.categorias || [];
    if (this.data.servicio) {
      this.editando = true;
      const s = this.data.servicio;
      this.nombre = s.nombre;
      this.precio = s.precio;
      this.categoriaId = s.categoria.id;
      this.tipo = s.tipo || 'Kilo';
      this.descripcion = s.descripcion || '';
    }
  }

  crearCategoria() {
    if (!this.nuevaCatNombre) return;
    this.categoriaService.guardar({ categoria: this.nuevaCatNombre, estado: true })
      .subscribe({
        next: (cat) => {
          this.categorias.push(cat);
          this.categoriaId = cat.id!;
          this.mostrarNuevaCat = false;
          this.nuevaCatNombre = '';
        },
        error: () => this.snackBar.open('Error al crear categoría', 'Cerrar', { duration: 3000 })
      });
  }

  guardar() {
    if (!this.nombre || !this.categoriaId || this.precio <= 0) {
      this.snackBar.open('Completa todos los campos requeridos', 'Cerrar', { duration: 3000 });
      return;
    }

    const servicio: any = {
      nombre: this.nombre,
      precio: this.precio,
      estado: true,
      tipo: this.tipo,
      descripcion: this.descripcion,
      categoria: { id: this.categoriaId }
    };

    if (this.editando && this.data.servicio.id) {
      this.servicioService.actualizar(this.data.servicio.id, servicio).subscribe({
        next: () => { this.snackBar.open('Servicio actualizado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al actualizar', 'Cerrar', { duration: 3000 })
      });
    } else {
      this.servicioService.guardar(servicio).subscribe({
        next: () => { this.snackBar.open('Servicio creado', 'Cerrar', { duration: 3000 }); this.dialogRef.close(true); },
        error: () => this.snackBar.open('Error al crear', 'Cerrar', { duration: 3000 })
      });
    }
  }

  cerrar() { this.dialogRef.close(false); }
}