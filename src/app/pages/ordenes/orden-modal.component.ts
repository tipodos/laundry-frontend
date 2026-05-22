import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { OrdenService } from '../../services/orden.service';
import { Cliente } from '../../models/cliente.model';
import { Servicio } from '../../models/servicio.model';

@Component({
  selector: 'app-orden-modal',
  standalone: true,
  imports: [
    CommonModule, FormsModule, MatDialogModule, MatButtonModule,
    MatIconModule, MatSnackBarModule, MatDividerModule
  ],
  template: `
    <div class="modal-container">

      <div class="modal-header">
        <div class="modal-header-left">
          <mat-icon>receipt_long</mat-icon>
          <div>
            <h2>Nueva Orden</h2>
            <p>Registra una nueva orden de servicio</p>
          </div>
        </div>
        <button mat-icon-button (click)="cerrar()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="modal-body">

        <div class="seccion">
          <h4 class="seccion-titulo">👤 Datos del Cliente</h4>
          <div class="form-row">

            <div class="campo flex-grow">
              <label>Cliente <span class="requerido">*</span></label>
              <select [(ngModel)]="clienteIdSeleccionado" class="input-field">
                <option [value]="0" disabled>-- Selecciona un cliente --</option>
                <option *ngFor="let c of clientes" [value]="c.id">
                  {{ c.nombre }} {{ c.dni ? '- ' + c.dni : '' }}
                </option>
              </select>
            </div>

            <div class="campo">
              <label>Adelanto (S/)</label>
              <div class="input-prefix-wrap">
                <span class="prefix">S/</span>
                <input [(ngModel)]="adelanto" type="number" min="0"
                       class="input-field" placeholder="0.00">
              </div>
            </div>

          </div>
        </div>

        <mat-divider></mat-divider>

        <div class="seccion">
          <h4 class="seccion-titulo">🧺 Agregar Servicios</h4>
          <div class="form-row">

            <div class="campo flex-grow">
              <label>Servicio</label>
              <select [(ngModel)]="servicioIdSeleccionado" class="input-field">
                <option [value]="0" disabled>-- Selecciona --</option>
                <option *ngFor="let s of servicios" [value]="s.id">
                  {{ s.nombre }} — S/ {{ s.precio }}
                </option>
              </select>
            </div>

            <div class="campo cantidad-campo">
              <label>Cantidad</label>
              <input [(ngModel)]="cantidad" type="number" min="1" class="input-field">
            </div>

            <div class="campo flex-grow">
              <label>Comentario</label>
              <input [(ngModel)]="comentario" class="input-field"
                     placeholder="Ej: mancha difícil">
            </div>

            <button class="btn-agregar" (click)="agregarDetalle()">
              <mat-icon>add</mat-icon> Agregar
            </button>

          </div>

          <div class="detalles-lista" *ngIf="detallesNuevos.length > 0">
            <div class="detalle-item" *ngFor="let d of detallesNuevos; let i = index">
              <div class="detalle-info">
                <span class="detalle-icono">🧺</span>
                <div>
                  <strong>{{ d.servicio.nombre }}</strong>
                  <span class="detalle-comentario" *ngIf="d.comentario">
                    — {{ d.comentario }}
                  </span>
                </div>
              </div>
              <div class="detalle-right">
                <span class="badge-cantidad">x{{ d.cantidad }}</span>
                <span class="detalle-precio">S/ {{ d.subtotal }}</span>
                <button class="btn-quitar" (click)="quitarDetalle(i)">
                  <mat-icon>remove_circle</mat-icon>
                </button>
              </div>
            </div>

            <div class="resumen-box">
              <div class="resumen-row">
                <span>Subtotal</span>
                <span>S/ {{ calcularTotal() }}</span>
              </div>
              <div class="resumen-row">
                <span>Adelanto</span>
                <span>- S/ {{ adelanto || 0 }}</span>
              </div>
              <mat-divider></mat-divider>
              <div class="resumen-row resumen-total">
                <span>Saldo a pagar</span>
                <span>S/ {{ calcularTotal() - (adelanto || 0) }}</span>
              </div>
            </div>
          </div>

          <div class="empty-detalles" *ngIf="detallesNuevos.length === 0">
            <span>🛒</span>
            <p>Agrega servicios a la orden</p>
          </div>

        </div>

      </div>

      <!-- Acciones post-guardar -->
      <div class="acciones-post" *ngIf="mostrarAcciones">
        <div class="divider-texto">✅ Orden guardada — ¿Qué deseas hacer?</div>
        <div class="acciones-botones">
          <button class="btn-ticket"
                  (click)="imprimirTicket(ordenGuardada, detallesGuardados)">
            🖨️ Imprimir Ticket
          </button>
          <button class="btn-whatsapp"
                  (click)="enviarWhatsApp(ordenGuardada, detallesGuardados)">
            💬 Enviar WhatsApp
          </button>
          <button class="btn-cerrar-ok" (click)="dialogRef.close(true)">
            ✅ Cerrar
          </button>
        </div>
      </div>

      <div class="modal-footer" *ngIf="!mostrarAcciones">
        <button class="btn-cancelar" (click)="cerrar()">Cancelar</button>
        <button class="btn-guardar"
                (click)="guardarOrden()"
                [disabled]="detallesNuevos.length === 0 || !clienteIdSeleccionado">
          <mat-icon>save</mat-icon> Guardar Orden
        </button>
      </div>

    </div>
  `,
  styles: [`
    .modal-container { display: flex; flex-direction: column; max-height: 90vh; }

    .modal-header {
      display: flex; justify-content: space-between; align-items: center;
      padding: 20px 24px; background: #1565c0; color: white; flex-shrink: 0;
    }
    .modal-header-left { display: flex; align-items: center; gap: 12px; }
    .modal-header mat-icon { font-size: 32px; width: 32px; height: 32px; }
    .modal-header h2 { margin: 0; font-size: 18px; }
    .modal-header p { margin: 0; font-size: 12px; opacity: 0.85; }
    .modal-header button { color: white; }

    .modal-body { padding: 0; overflow-y: auto; flex: 1; }
    .modal-footer {
      display: flex; justify-content: flex-end; gap: 12px;
      padding: 16px 24px; border-top: 1px solid #eee; flex-shrink: 0;
    }

    .seccion { padding: 20px 24px; }
    .seccion-titulo { margin: 0 0 16px; font-size: 14px; font-weight: 600; color: #555; }

    .form-row { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; }
    .campo { display: flex; flex-direction: column; gap: 6px; }
    .campo label { font-size: 13px; font-weight: 600; color: #444; }
    .flex-grow { flex: 1; min-width: 160px; }
    .cantidad-campo { width: 90px; }
    .requerido { color: #e53935; }

    .input-field {
      padding: 10px 14px; border: 1.5px solid #ddd; border-radius: 8px;
      font-size: 14px; outline: none; width: 100%; box-sizing: border-box;
      transition: border 0.2s;
    }
    .input-field:focus { border-color: #1565c0; }

    .input-prefix-wrap { display: flex; align-items: center; border: 1.5px solid #ddd; border-radius: 8px; overflow: hidden; }
    .input-prefix-wrap:focus-within { border-color: #1565c0; }
    .prefix { padding: 10px 10px; background: #f5f5f5; font-weight: 600; color: #555; }
    .input-prefix-wrap .input-field { border: none; border-radius: 0; }

    .btn-agregar {
      display: flex; align-items: center; gap: 4px;
      padding: 10px 16px; background: #1565c0; color: white;
      border: none; border-radius: 8px; cursor: pointer;
      font-size: 14px; white-space: nowrap; height: 42px;
    }
    .btn-agregar:hover { background: #0d47a1; }

    .detalles-lista { margin-top: 16px; background: #f8f9fa; border-radius: 8px; padding: 12px; }
    .detalle-item {
      display: flex; justify-content: space-between; align-items: center;
      padding: 10px 12px; background: white; border-radius: 8px;
      margin-bottom: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }
    .detalle-info { display: flex; align-items: center; gap: 10px; }
    .detalle-icono { font-size: 20px; }
    .detalle-comentario { color: #888; font-size: 12px; }
    .detalle-right { display: flex; align-items: center; gap: 10px; }
    .badge-cantidad { background: #e3f2fd; color: #1565c0; padding: 2px 10px; border-radius: 12px; font-size: 13px; }
    .detalle-precio { font-weight: 700; color: #2e7d32; min-width: 65px; text-align: right; }
    .btn-quitar { background: none; border: none; cursor: pointer; color: #e53935; display: flex; align-items: center; }

    .resumen-box { background: white; border-radius: 8px; padding: 12px 16px; margin-top: 12px; }
    .resumen-row { display: flex; justify-content: space-between; padding: 6px 0; color: #555; font-size: 14px; }
    .resumen-total { font-size: 17px; font-weight: 700; color: #1565c0; padding-top: 10px; }

    .empty-detalles { text-align: center; padding: 24px; color: #bbb; }
    .empty-detalles span { font-size: 32px; }
    .empty-detalles p { margin: 8px 0 0; }

    .btn-cancelar { padding: 10px 24px; border: 1.5px solid #ddd; border-radius: 8px; background: white; cursor: pointer; font-size: 14px; }
    .btn-cancelar:hover { background: #f5f5f5; }
    .btn-guardar {
      display: flex; align-items: center; gap: 6px;
      padding: 10px 24px; background: #1565c0; color: white;
      border: none; border-radius: 8px; cursor: pointer; font-size: 14px;
    }
    .btn-guardar:hover { background: #0d47a1; }
    .btn-guardar:disabled { background: #90caf9; cursor: not-allowed; }

    .acciones-post {
      padding: 16px 24px; background: #e8f5e9; border-top: 1px solid #eee; flex-shrink: 0;
    }
    .divider-texto { text-align: center; font-weight: 600; color: #2e7d32; margin-bottom: 12px; }
    .acciones-botones { display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }
    .btn-ticket { padding: 10px 20px; background: #1565c0; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn-whatsapp { padding: 10px 20px; background: #25d366; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn-cerrar-ok { padding: 10px 20px; background: #2e7d32; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 14px; }
  `]
})
export class OrdenModalComponent implements OnInit {

  clientes: Cliente[] = [];
  servicios: Servicio[] = [];
  clienteIdSeleccionado: number = 0;
  adelanto: number = 0;
  detallesNuevos: any[] = [];
  servicioIdSeleccionado: number = 0;
  cantidad: number = 1;
  comentario: string = '';
  ordenGuardada: any = null;
  detallesGuardados: any[] = [];
  mostrarAcciones = false;

  constructor(
    public dialogRef: MatDialogRef<OrdenModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private ordenService: OrdenService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.clientes = this.data.clientes || [];
    this.servicios = this.data.servicios || [];
  }

  agregarDetalle() {
    if (!this.servicioIdSeleccionado || this.cantidad <= 0) {
      this.snackBar.open('Selecciona un servicio y cantidad válida', 'Cerrar', { duration: 3000 });
      return;
    }
    const servicio = this.servicios.find(s => s.id === Number(this.servicioIdSeleccionado));
    if (!servicio) return;

    const existe = this.detallesNuevos.findIndex(d => d.servicio.id === servicio.id);
    if (existe >= 0) {
      this.detallesNuevos[existe].cantidad += this.cantidad;
      this.detallesNuevos[existe].subtotal = Number(servicio.precio) * this.detallesNuevos[existe].cantidad;
    } else {
      this.detallesNuevos.push({
        servicio,
        cantidad: this.cantidad,
        subtotal: Number(servicio.precio) * this.cantidad,
        comentario: this.comentario
      });
    }

    this.servicioIdSeleccionado = 0;
    this.cantidad = 1;
    this.comentario = '';
  }

  quitarDetalle(index: number) {
    this.detallesNuevos.splice(index, 1);
  }

  calcularTotal(): number {
    return this.detallesNuevos.reduce((acc, d) => acc + Number(d.subtotal), 0);
  }

  guardarOrden() {
    if (!this.clienteIdSeleccionado) {
      this.snackBar.open('Selecciona un cliente', 'Cerrar', { duration: 3000 });
      return;
    }
    if (this.detallesNuevos.length === 0) {
      this.snackBar.open('Agrega al menos un servicio', 'Cerrar', { duration: 3000 });
      return;
    }

    const clienteNombre = this.clientes.find(c => c.id === Number(this.clienteIdSeleccionado))?.nombre;

    const orden = {
      cliente: { id: Number(this.clienteIdSeleccionado) },
      user: { id: 1 },
      adelanto: this.adelanto,
      total: this.calcularTotal(),
      estado: 1,
      fechaRecepcion: new Date().toISOString()
    };

    const detalles = this.detallesNuevos.map(d => ({
      servicio: { id: d.servicio.id },
      cantidad: d.cantidad,
      subtotal: d.subtotal,
      comentario: d.comentario
    }));

    this.ordenService.guardarCompleto(orden, detalles).subscribe({
      next: (ordenCreada) => {
        this.ordenGuardada = {
          ...ordenCreada,
          clienteNombre,
          adelanto: this.adelanto,
          total: this.calcularTotal()
        };
        this.detallesGuardados = [...this.detallesNuevos];
        this.mostrarAcciones = true;
        this.cdr.detectChanges();
        this.snackBar.open('✅ Orden creada correctamente', 'Cerrar', { duration: 3000 });
      },
      error: () => this.snackBar.open('Error al crear orden', 'Cerrar', { duration: 3000 })
    });
  }

  imprimirTicket(orden: any, detalles: any[]) {
    const fecha = new Date().toLocaleDateString('es-PE');
    const hora = new Date().toLocaleTimeString('es-PE');

    const filas = detalles.map(d => `
      <tr>
        <td>${d.servicio.nombre}</td>
        <td style="text-align:center">${d.cantidad}</td>
        <td style="text-align:right">S/ ${d.subtotal}</td>
      </tr>
      ${d.comentario ? `<tr><td colspan="3" style="color:#888;font-size:11px;padding-top:0">↳ ${d.comentario}</td></tr>` : ''}
    `).join('');

    const contenido = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Courier New', monospace; width: 80mm; padding: 8px; font-size: 12px; }
          .centro { text-align: center; }
          .titulo { font-size: 16px; font-weight: bold; margin: 8px 0 2px; }
          .subtitulo { font-size: 11px; color: #555; margin-bottom: 8px; }
          .divider { border-top: 1px dashed #000; margin: 6px 0; }
          table { width: 100%; border-collapse: collapse; }
          th { font-size: 11px; border-bottom: 1px solid #000; padding: 4px 0; text-align: left; }
          td { padding: 3px 0; font-size: 12px; }
          .saldo-row { font-size: 13px; color: #c62828; }
          .footer { text-align: center; font-size: 10px; color: #888; margin-top: 8px; }
        </style>
      </head>
      <body>
        <div class="centro">
          <div class="titulo">🧺 LAVANDERÍA</div>
          <div class="subtitulo">Sistema de Gestión</div>
        </div>
        <div class="divider"></div>
        <div><strong>Ticket #${orden.id || 'NUEVO'}</strong></div>
        <div>Fecha: ${fecha} ${hora}</div>
        <div>Cliente: <strong>${orden.clienteNombre}</strong></div>
        <div class="divider"></div>
        <table>
          <thead>
            <tr>
              <th>Servicio</th>
              <th style="text-align:center">Cant.</th>
              <th style="text-align:right">Precio</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
        <div class="divider"></div>
        <table>
          <tr>
            <td>Subtotal:</td>
            <td style="text-align:right">S/ ${orden.total}</td>
          </tr>
          <tr>
            <td>Adelanto:</td>
            <td style="text-align:right">S/ ${orden.adelanto || 0}</td>
          </tr>
          <tr class="saldo-row">
            <td><strong>Saldo:</strong></td>
            <td style="text-align:right"><strong>S/ ${Number(orden.total) - Number(orden.adelanto || 0)}</strong></td>
          </tr>
        </table>
        <div class="divider"></div>
        <div class="centro footer">
          ¡Gracias por su preferencia!<br>
          Vuelva pronto 😊
        </div>
      </body>
      </html>
    `;

    const ventana = window.open('', '_blank', 'width=320,height=600');
    if (ventana) {
      ventana.document.write(contenido);
      ventana.document.close();
      setTimeout(() => ventana.print(), 500);
    }
  }

  enviarWhatsApp(orden: any, detalles: any[]) {
    const fecha = new Date().toLocaleDateString('es-PE');

    const servicios = detalles.map(d =>
      `• ${d.servicio.nombre} x${d.cantidad} = S/ ${d.subtotal}`
    ).join('\n');

    const saldo = Number(orden.total) - Number(orden.adelanto || 0);

    const mensaje = `
🧺 *LAVANDERÍA - Ticket #${orden.id || 'NUEVO'}*
📅 Fecha: ${fecha}
👤 Cliente: ${orden.clienteNombre}

*Servicios:*
${servicios}

💰 Total: S/ ${orden.total}
✅ Adelanto: S/ ${orden.adelanto || 0}
⚠️ Saldo: S/ ${saldo}

_Gracias por su preferencia_ 😊
    `.trim();

    const mensajeCodificado = encodeURIComponent(mensaje);
    const celular = this.clientes.find(c => c.id === Number(this.clienteIdSeleccionado))?.celular;

    const url = celular
      ? `https://wa.me/51${celular}?text=${mensajeCodificado}`
      : `https://wa.me/?text=${mensajeCodificado}`;

    window.open(url, '_blank');
  }

  cerrar() { this.dialogRef.close(false); }
}