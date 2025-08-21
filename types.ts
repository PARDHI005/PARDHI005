

export enum Role {
  User = 'user',
  Agent = 'agent',
  System = 'system',
  Status = 'status'
}

// A type that represents any valid JSON value
export type JsonValue =
  | string
  | number
  | boolean
  | null
  | { [key: string]: JsonValue }
  | JsonValue[];

export interface FunctionCall {
  name: string;
  args?: Record<string, JsonValue>;
}

export interface FunctionResponse {
  name: string;
  response: Record<string, JsonValue>;
}

export interface Message {
  id: string; // Will be the UUID from Supabase
  created_at?: string; // Timestamp from Supabase
  user_id: string; // Foreign key to auth.users - made required
  role: Role;
  text?: string;
  functionCall?: FunctionCall | null;
  functionResponse?: FunctionResponse | null;
}