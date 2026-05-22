import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatChipsModule } from '@angular/material/chips';
import { OrdenService } from '../../services/orden.service';
import { ClienteService } from '../../services/cliente.service';
import { ServicioService } from '../../services/servicio.service';
import { Orden, OrdenDetalle } from '../../models/orden.model';
import { Cliente } from '../../models/cliente.model';
import { Servicio } from '../../models/servicio.model';
import { OrdenModalComponent } from './orden-modal.component';

@Component({
  selector: 'app-ordenes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatTableModule, MatButtonModule,
    MatIconModule, MatInputModule, MatCardModule, MatSnackBarModule,
    MatSelectModule, MatTooltipModule, MatDividerModule,
    MatDialogModule, MatChipsModule
  ],
  templateUrl: './ordenes.component.html',
  styleUrl: './ordenes.component.css'
})
export class OrdenesComponent implements OnInit {

  ordenes: Orden[] = [];
  clientes: Cliente[] = [];
  servicios: Servicio[] = [];
  detallesOrden: OrdenDetalle[] = [];

  columnas = ['id', 'cliente', 'total', 'adelanto', 'saldo', 'fechaRecepcion', 'estado', 'acciones'];
  mostrarDetalles = false;
  ordenSeleccionada: any = null;

  filtroEstado: number = 0;
  filtroBusqueda: string = '';

  estados = [
    { valor: 1, label: 'Recibido',   color: 'estado-recibido' },
    { valor: 2, label: 'En Proceso', color: 'estado-proceso'  },
    { valor: 3, label: 'Listo',      color: 'estado-listo'    },
    { valor: 4, label: 'Entregado',  color: 'estado-entregado'},
  ];

  get ordenesFiltradas(): Orden[] {
    return this.ordenes.filter(o => {
      const matchEstado = this.filtroEstado === 0 || o.estado === this.filtroEstado;
      const matchBusqueda = this.filtroBusqueda === '' ||
        o.cliente.nombre.toLowerCase().includes(this.filtroBusqueda.toLowerCase()) ||
        o.id?.toString().includes(this.filtroBusqueda);
      return matchEstado && matchBusqueda;
    });
  }

  constructor(
    private ordenService: OrdenService,
    private clienteService: ClienteService,
    private servicioService: ServicioService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.cargarOrdenes();
    this.cargarClientes();
    this.cargarServicios();
  }

  cargarOrdenes() {
    this.ordenService.listar().subscribe({
      next: (data) => { this.ordenes = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar órdenes')
    });
  }

  cargarClientes() {
    this.clienteService.listar().subscribe({
      next: (data) => { this.clientes = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar clientes')
    });
  }

  cargarServicios() {
    this.servicioService.listarActivos().subscribe({
      next: (data) => { this.servicios = data; this.cdr.detectChanges(); },
      error: () => this.mostrarMensaje('Error al cargar servicios')
    });
  }

  abrirModal() {
    const dialogRef = this.dialog.open(OrdenModalComponent, {
      width: '680px',
      maxHeight: '90vh',
      disableClose: true,
      data: { clientes: this.clientes, servicios: this.servicios }
    });
    dialogRef.afterClosed().subscribe(result => {
      if (result) this.cargarOrdenes();
    });
  }

  verDetalles(orden: Orden) {
    this.ordenSeleccionada = orden;
    this.ordenService.listarDetalles(orden.id!).subscribe({
      next: (data) => { this.detallesOrden = data; this.mostrarDetalles = true; },
      error: () => this.mostrarMensaje('Error al cargar detalles')
    });
  }

  cambiarEstado(id: number, estado: number) {
    this.ordenService.cambiarEstado(id, estado).subscribe({
      next: () => { this.mostrarMensaje('Estado actualizado'); this.cargarOrdenes(); },
      error: () => this.mostrarMensaje('Error al cambiar estado')
    });
  }

  calcularSaldo(orden: Orden): number {
    return Number(orden.total) - Number(orden.adelanto || 0);
  }

  obtenerEstado(valor: number) {
    return this.estados.find(e => e.valor === valor) || this.estados[0];
  }

  cerrarDetalles() { this.mostrarDetalles = false; }

  mostrarMensaje(msg: string) {
    this.snackBar.open(msg, 'Cerrar', { duration: 3000 });
  }
}