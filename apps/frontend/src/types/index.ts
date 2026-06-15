export type Role = 'SUPER_ADMIN' | 'COORDINATEUR' | 'ENCADREUR' | 'ASSISTANT_ADMIN' | 'STAGIAIRE';
export type Pole = 'GENIE_LOGICIEL' | 'SYSTEMES_RESEAUX' | 'SOFTWARE_ENGINEERING';
export type StatutInscription = 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE' | 'ACTIF' | 'DIPLOME';
export type StatutPaiement = 'NON_PAYE' | 'PARTIELLEMENT_PAYE' | 'PAYE' | 'EN_ATTENTE_VALIDATION';
export type MethodePaiement = 'MTN_MOBILE_MONEY' | 'ORANGE_MONEY' | 'VIREMENT_BANCAIRE' | 'ESPECES';

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  role: Role;
  avatar?: string;
  langue: string;
  actif: boolean;
  stagiaire?: Stagiaire;
  encadreur?: Encadreur;
}

export interface Stagiaire {
  id: string;
  userId: string;
  pole: Pole;
  etablissement: string;
  niveau: string;
  statut: StatutInscription;
  statutPaiement: StatutPaiement;
  montantDu: number;
  montantPaye: number;
  noteFinale?: number;
  mention?: string;
  encadreur?: Encadreur;
  user?: User;
}

export interface Encadreur {
  id: string;
  userId: string;
  pole: Pole;
  specialite?: string;
  user?: User;
}

export interface Paiement {
  id: string;
  stagiaireId: string;
  montant: number;
  methode: MethodePaiement;
  statut: 'EN_ATTENTE' | 'VALIDE' | 'ECHEC' | 'REMBOURSE';
  transactionId?: string;
  tranche: number;
  createdAt: string;
}

export interface Cours {
  id: string;
  titre: string;
  description?: string;
  pole: Pole;
  semaine: number;
  ordre: number;
  ressources: Ressource[];
  encadreur?: Encadreur;
}

export interface Ressource {
  id: string;
  titre: string;
  type: string;
  url: string;
  taille?: string;
}

export interface Presence {
  id: string;
  stagiaireId: string;
  date: string;
  statut: 'PRESENT' | 'ABSENT' | 'RETARD' | 'EXCUSE';
  motif?: string;
}

export interface Evaluation {
  id: string;
  titre: string;
  type: string;
  baremeNote: number;
  semaine?: number;
}

export interface Attestation {
  id: string;
  numero: string;
  dateDelivrance: string;
  dateDebut: string;
  dateFin: string;
  pole: Pole;
  noteFinale?: number;
  mention?: string;
  qrCode?: string;
}

export interface Notification {
  id: string;
  titre: string;
  message: string;
  type: string;
  lu: boolean;
  createdAt: string;
}

export const POLE_LABELS: Record<Pole, string> = {
  GENIE_LOGICIEL: 'Génie Logiciel',
  SYSTEMES_RESEAUX: 'Systèmes & Réseaux',
  SOFTWARE_ENGINEERING: 'Software Engineering',
};

export const ETABLISSEMENTS = ['IAI Cameroun', 'ISSAM', 'Université SIANTOU', 'ISESTMA', 'Autre'];

export const METHODE_PAIEMENT_LABELS: Record<MethodePaiement, string> = {
  MTN_MOBILE_MONEY: 'MTN Mobile Money',
  ORANGE_MONEY: 'Orange Money',
  VIREMENT_BANCAIRE: 'Virement Bancaire',
  ESPECES: 'Espèces',
};
