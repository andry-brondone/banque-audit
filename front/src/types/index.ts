type utilisateur = {
  username: string;
  nomComplet: string;
};
export interface Client {
  numCompte: string;
  nomclient: string;
  solde: number;
}

export interface Retrait {
  numRetrait: number;
  numCompte: string;
  numCheque: string;
  nomclient: string;
  soldeInitial: number;
  montant: number;
  soldeApres: number;
}

export interface AuditEntry {
  id: number;
  typeAction: "INSERT" | "UPDATE" | "DELETE";
  dateAction: string;
  numRetrait: number;
  numCompte: string | null;
  nomclient: string | null;
  montantAncien: number | null;
  montantNouv: number | null;
  utilisateur: utilisateur | null;
}

export interface Stats {
  total_insert: number;
  total_update: number;
  total_delete: number;
}

export interface RetraitForm {
  numCompte: string;
  numCheque: string;
  montant: string;
}

export interface ClientForm {
  numCompte: string;
  nomclient: string;
  solde: string;
}

export interface AppUser {
  id: number;
  username: string;
  nomComplet: string;
  role: "admin" | "user";
  actif: number;
  createdAt: string;
}

export interface UserForm {
  username: string;
  nomComplet: string;
  password: string;
  role: "admin" | "user";
  actif: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}
