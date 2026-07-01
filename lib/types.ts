export interface User {
  id: string;
  username: string;
  full_name: string;
  email: string;
  work_role: WorkRole;
  is_admin: boolean;
  created_at: string;
}

export interface Shift {
  id: string;
  user_id: string;
  date: string;
  start_time: string;
  end_time: string;
  work_role: WorkRole;
  notes: string | null;
  created_at: string;
  user?: Pick<User, "id" | "full_name" | "username">;
}

export type WorkRole = "kokket" | "disken" | "servitor";

export interface ShiftFormData {
  date: string;
  start_time: string;
  end_time: string;
  work_role: WorkRole;
  notes?: string;
}

export interface SessionPayload {
  userId: string;
  username: string;
  isAdmin: boolean;
  iat: number;
  exp: number;
}
