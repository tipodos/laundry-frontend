import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { ServicioService } from '../../services/servicio.service';
import { CategoriaService } from '../../services/categoria.service';
import { Servicio } from '../../models/servicio.model';
import { Categoria } from '../../models/categoria.model';
import { ServicioModalComponent } from './servicio-modal.component';

@Component({
  selector: 'app-servicios',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatCardModule, MatSnackBarModule,
    MatSlideToggleModule, MatSelectModule, MatDialogModule, MatChipsModule
  ],
  templateUrl: './servicios.component.html',
  styleUrl: './servicios.component.css'
})
export class ServiciosComponent implements OnInit {

  servicios: Servicio[] = [];
  categorias: Categoria[] = [];
  columnas = ['nombre', 'categoria', 'tipo', 'precio', 'estado', 'acciones'];

  constructor(
    private servicioService: ServicioService,
    private categoriaService: CategoriaService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargarServicios();
    this.cargarCategorias();
  }

  cargarServicios() {
    this.servicioService.listar().subscribe({
      next: (data) => { this.servicios = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar servicios')
    });
  }

  cargarCategorias() {
    this.categoriaService.listarActivos().subscribe({
      next: (data) => { this.categorias = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar categorías')
    });
  }

  abrirModal(servicio?: Servicio) {
    const dialogRef = this.dialog.open(ServicioModalComponent, {
      width: '520px',
      disableClose: true,
      data: { servicio: servicio || null, categorias: this.categorias }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargarServicios();
    });
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar este servicio?')) {
      this.servicioService.eliminar(id).subscribe({
        next: () => { this.mostrarMensaje('Servicio eliminado'); this.cargarServicios(); },
        error: () => this.mostrarMensaje('Error al eliminar')
      });
    }
  }

  mostrarMensaje(msg: string) {
    this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
  }
}