import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Orden, OrdenDetalle } from '../models/orden.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OrdenService {

  private apiUrl = `${environment.apiUrl}/ordenes`;

  constructor(private http: HttpClient) {}

  listar(): Observable<Orden[]> {
    return this.http.get<Orden[]>(this.apiUrl);
  }

  listarPorEstado(estado: number): Observable<Orden[]> {
    return this.http.get<Orden[]>(`${this.apiUrl}/estado/${estado}`);
  }

  buscarPorId(id: number): Observable<Orden> {
    return this.http.get<Orden>(`${this.apiUrl}/${id}`);
  }

  listarDetalles(ordenId: number): Observable<OrdenDetalle[]> {
    return this.http.get<OrdenDetalle[]>(`${this.apiUrl}/${ordenId}/detalles`);
  }

  cambiarEstado(id: number, estado: number): Observable<Orden> {
    return this.http.patch<Orden>(`${this.apiUrl}/${id}/estado?estado=${estado}`, {});
  }

  guardarCompleto(orden: any, detalles: any[]): Observable<any> {
    const body = { orden, detalles };
    return this.http.post<any>(this.apiUrl, body);
  }
}