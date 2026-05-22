import { Categoria } from './categoria.model';

export interface Servicio {
  id?: number;
  nombre: string;
  precio: number;
  estado: boolean;
  categoria: Categoria;
}