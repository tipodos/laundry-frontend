import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { ClienteService } from '../../services/cliente.service';
import { Cliente } from '../../models/cliente.model';
import { ClienteModalComponent } from './cliente-modal.component';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-clientes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatCardModule,
    MatSnackBarModule, MatDialogModule, MatTooltipModule
  ],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent implements OnInit {

  clientes: Cliente[] = [];
  columnas = ['nombre', 'dni', 'celular', 'acciones'];
  busqueda = '';

  get clientesFiltrados(): Cliente[] {
    return this.clientes.filter(c =>
      c.nombre.toLowerCase().includes(this.busqueda.toLowerCase()) ||
      (c.dni && c.dni.includes(this.busqueda))
    );
  }

  constructor(
    private clienteService: ClienteService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() { this.cargarClientes(); }

  cargarClientes() {
    this.clienteService.listar().subscribe({
      next: (data) => { this.clientes = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar clientes')
    });
  }

  abrirModal(cliente?: Cliente) {
    const dialogRef = this.dialog.open(ClienteModalComponent, {
      width: '460px',
      disableClose: true,
      data: { cliente: cliente || null }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargarClientes();
    });
  }

  eliminar(id: number) {
    if (confirm('¿Eliminar este cliente? Si tiene órdenes no se podrá eliminar.')) {
      this.clienteService.eliminar(id).subscribe({
        next: () => {
          this.mostrarMensaje('Cliente eliminado');
          this.cargarClientes();
        },
        error: (err) => {
          this.mostrarMensaje('❌ No se puede eliminar, el cliente tiene órdenes');
        }
      });
    }
  }

  mostrarMensaje(msg: string) {
    this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
  }
}