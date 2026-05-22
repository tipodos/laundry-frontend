import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatCardModule, MatButtonModule,
    MatIconModule, MatInputModule, MatTableModule,
    MatSnackBarModule, MatDividerModule
  ],
  templateUrl: './reportes.component.html',
  styleUrl: './reportes.component.css'
})
export class ReportesComponent {

  fechaInicio: string = '';
  fechaFin: string = '';
  reporte: any = null;
  cargando = false;
  columnas = ['id', 'cliente', 'total', 'adelanto', 'saldo', 'fecha', 'estado'];

  estados: any = {
    1: 'Recibido',
    2: 'En Proceso',
    3: 'Listo',
    4: 'Entregado'
  };

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  buscar() {
    if (!this.fechaInicio || !this.fechaFin) {
      this.snackBar.open('Selecciona las fechas', 'Cerrar', { duration: 3000 });
      return;
    }

    this.cargando = true;
    const inicio = new Date(this.fechaInicio + 'T00:00:00').toISOString();
    const fin = new Date(this.fechaFin + 'T23:59:59').toISOString();

    this.http.get<any>(`${environment.apiUrl}/reportes/ordenes?inicio=${inicio}&fin=${fin}`)
      .subscribe({
        next: (data) => {
          this.reporte = data;
          this.cargando = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.snackBar.open('Error al generar reporte', 'Cerrar', { duration: 3000 });
          this.cargando = false;
        }
      });
  }

  getSaldo(orden: any): number {
    return Number(orden.total) - Number(orden.adelanto || 0);
  }

  exportarExcel() {
    if (!this.reporte) return;

    const datos = this.reporte.ordenes.map((o: any) => ({
      '#': o.id,
      'Cliente': o.cliente.nombre,
      'Total (S/)': o.total,
      'Adelanto (S/)': o.adelanto || 0,
      'Saldo (S/)': this.getSaldo(o),
      'Fecha': new Date(o.fechaRecepcion).toLocaleDateString('es-PE'),
      'Estado': this.estados[o.estado]
    }));

    const ws = XLSX.utils.json_to_sheet(datos);
    const wb = XLSX.utils.book_new();

    ws['!cols'] = [
      { wch: 6 }, { wch: 25 }, { wch: 12 },
      { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 12 }
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Órdenes');

    const resumen = [
      { 'Concepto': 'Total Órdenes',   'Valor': this.reporte.totalOrdenes },
      { 'Concepto': 'Ingreso Total',   'Valor': `S/ ${this.reporte.ingresoTotal}` },
      { 'Concepto': 'Adelantos',       'Valor': `S/ ${this.reporte.adelantosTotal}` },
      { 'Concepto': 'Saldo Pendiente', 'Valor': `S/ ${this.reporte.saldoPendiente}` },
    ];
    const ws2 = XLSX.utils.json_to_sheet(resumen);
    XLSX.utils.book_append_sheet(wb, ws2, 'Resumen');

    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveAs(new Blob([buf]), `reporte_${this.fechaInicio}_${this.fechaFin}.xlsx`);
  }

  exportarPDF() {
    if (!this.reporte) return;

    const contenido = this.generarHTMLReporte();
    const ventana = window.open('', '_blank');
    if (ventana) {
      ventana.document.write(contenido);
      ventana.document.close();
      ventana.print();
    }
  }

  generarHTMLReporte(): string {
    const filas = this.reporte.ordenes.map((o: any) => `
      <tr>
        <td>#${o.id}</td>
        <td>${o.cliente.nombre}</td>
        <td>S/ ${o.total}</td>
        <td>S/ ${o.adelanto || 0}</td>
        <td>S/ ${this.getSaldo(o)}</td>
        <td>${new Date(o.fechaRecepcion).toLocaleDateString('es-PE')}</td>
        <td>${this.estados[o.estado]}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>Reporte de Órdenes</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; }
          h1 { color: #1565c0; text-align: center; }
          .subtitulo { text-align: center; color: #888; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th { background: #1565c0; color: white; padding: 10px; text-align: left; }
          td { padding: 8px 10px; border-bottom: 1px solid #eee; }
          tr:nth-child(even) { background: #f5f5f5; }
          .resumen { display: flex; gap: 20px; justify-content: flex-end; }
          .resumen-item { background: #e3f2fd; padding: 12px 20px; border-radius: 8px; text-align: center; }
          .resumen-item strong { display: block; font-size: 20px; color: #1565c0; }
          .resumen-item span { font-size: 12px; color: #555; }
        </style>
      </head>
      <body>
        <h1>🧺 Sistema Lavandería</h1>
        <p class="subtitulo">
          Reporte del ${this.fechaInicio} al ${this.fechaFin}
        </p>
        <table>
          <thead>
            <tr>
              <th>#</th><th>Cliente</th><th>Total</th>
              <th>Adelanto</th><th>Saldo</th><th>Fecha</th><th>Estado</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
        <div class="resumen">
          <div class="resumen-item">
            <strong>${this.reporte.totalOrdenes}</strong>
            <span>Órdenes</span>
          </div>
          <div class="resumen-item">
            <strong>S/ ${this.reporte.ingresoTotal}</strong>
            <span>Ingreso Total</span>
          </div>
          <div class="resumen-item">
            <strong>S/ ${this.reporte.saldoPendiente}</strong>
            <span>Saldo Pendiente</span>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}