import { Role } from './role.model';

export interface User {
  id?: number;
  nombre: string;
  usuario: string;
  password?: string;
  estado: boolean;
  role: Role;
}