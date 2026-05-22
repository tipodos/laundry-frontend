import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartData, Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend, BarController, DoughnutController } from 'chart.js';

Chart.register(
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  BarController,
  DoughnutController
);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, MatCardModule, MatIconModule, MatButtonModule,
    MatDividerModule, MatTableModule, RouterLink, BaseChartDirective
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {

  stats: any = {
    totalClientes: 0,
    ordenesRecibidas: 0,
    ordenesProceso: 0,
    ordenesListas: 0,
    ordenesEntregadas: 0,
    totalOrdenes: 0,
    ingresoTotal: 0,
    saldoPendiente: 0,
    ultimasOrdenes: [],
    ordenesPorDia: []
  };

  cargando = true;
  columnasUltimas = ['id', 'cliente', 'total', 'estado'];

  estados: any = {
    1: { label: 'Recibido',   class: 'badge-recibido' },
    2: { label: 'En Proceso', class: 'badge-proceso' },
    3: { label: 'Listo',      class: 'badge-listo' },
    4: { label: 'Entregado',  class: 'badge-entregado' }
  };

  donaData: ChartData<'doughnut'> = {
    labels: ['Recibido', 'En Proceso', 'Listo', 'Entregado'],
    datasets: [{
      data: [0, 0, 0, 0],
      backgroundColor: ['#1565c0', '#f57c00', '#2e7d32', '#546e7a'],
      borderWidth: 0
    }]
  };

  donaOpciones: ChartConfiguration<'doughnut'>['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' }
    }
  };

  barrasData: ChartData<'bar'> = {
    labels: [],
    datasets: [
      {
        label: 'Órdenes',
        data: [],
        backgroundColor: '#1565c0',
        borderRadius: 6
      },
      {
        label: 'Ingresos (S/)',
        data: [],
        backgroundColor: '#2e7d32',
        borderRadius: 6
      }
    ]
  };

  barrasOpciones: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'top' }
    },
    scales: {
      y: { beginAtZero: true }
    }
  };

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.cargarEstadisticas(); }

  cargarEstadisticas() {
    this.cargando = true;
    this.http.get<any>(`${environment.apiUrl}/dashboard`).subscribe({
      next: (data) => {
        this.stats = data;

        this.donaData = {
          ...this.donaData,
          datasets: [{
            data: [
              data.ordenesRecibidas,
              data.ordenesProceso,
              data.ordenesListas,
              data.ordenesEntregadas
            ],
            backgroundColor: ['#1565c0', '#f57c00', '#2e7d32', '#546e7a'],
            borderWidth: 0
          }]
        };

        this.barrasData = {
          ...this.barrasData,
          labels: data.ordenesPorDia.map((d: any) => d.dia),
          datasets: [
            {
              label: 'Órdenes',
              data: data.ordenesPorDia.map((d: any) => d.cantidad),
              backgroundColor: '#1565c0',
              borderRadius: 6
            },
            {
              label: 'Ingresos (S/)',
              data: data.ordenesPorDia.map((d: any) => d.ingresos),
              backgroundColor: '#2e7d32',
              borderRadius: 6
            }
          ]
        };

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: () => this.cargando = false
    });
  }
}