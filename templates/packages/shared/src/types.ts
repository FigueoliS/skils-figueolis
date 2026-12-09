import type { Permission } from "./permissions";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  roleName?: string;
  permissions: Permission[];
  active: boolean;
  emailVerified?: boolean;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
