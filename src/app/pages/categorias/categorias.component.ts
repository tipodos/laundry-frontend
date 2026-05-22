import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { CategoriaService } from '../../services/categoria.service';
import { Categoria } from '../../models/categoria.model';
import { CategoriaModalComponent } from './categoria-modal.component';

@Component({
  selector: 'app-categorias',
  standalone: true,
  imports: [
    CommonModule, MatTableModule, MatButtonModule, MatIconModule,
    MatCardModule, MatSnackBarModule, MatDialogModule, MatTooltipModule
  ],
  templateUrl: './categorias.component.html',
  styleUrl: './categorias.component.css'
})
export class CategoriasComponent implements OnInit {

  categorias: Categoria[] = [];
  columnas = ['categoria', 'estado', 'acciones'];

  constructor(
    private categoriaService: CategoriaService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.cargarCategorias(); }

  cargarCategorias() {
    this.categoriaService.listar().subscribe({
      next: (data) => { this.categorias = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar categorías')
    });
  }

  abrirModal(categoria?: Categoria) {
    const dialogRef = this.dialog.open(CategoriaModalComponent, {
      width: '420px',
      disableClose: true,
      data: { categoria: categoria || null }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargarCategorias();
    });
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar esta categoría?')) {
      this.categoriaService.eliminar(id).subscribe({
        next: () => { this.mostrarMensaje('Categoría eliminada'); this.cargarCategorias(); },
        error: () => this.mostrarMensaje('❌ No se puede eliminar, tiene servicios asociados')
      });
    }
  }

  mostrarMensaje(msg: string) {
    this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
  }
}