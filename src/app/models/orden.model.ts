import { Cliente } from './cliente.model';
import { User } from './user.model';

export interface Orden {
  id?: number;
  cliente: Cliente;
  user: User;
  total: number;
  adelanto?: number;
  fechaRecepcion?: string;
  fechaEntrega?: string;
  estado: number;
}

export interface OrdenDetalle {
  id?: number;
  servicio: any;
  cantidad: number;
  subtotal: number;
  comentario?: string;
}