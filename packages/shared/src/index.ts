export type Role = 'SUPER_ADMIN' | 'COORDINATEUR' | 'ENCADREUR' | 'ASSISTANT_ADMIN' | 'STAGIAIRE';
export type Pole = 'GENIE_LOGICIEL' | 'SYSTEMES_RESEAUX' | 'SOFTWARE_ENGINEERING';
export type StatutInscription = 'EN_ATTENTE' | 'ACCEPTE' | 'REFUSE' | 'ACTIF' | 'DIPLOME';
export type StatutPaiement = 'NON_PAYE' | 'PARTIELLEMENT_PAYE' | 'PAYE' | 'EN_ATTENTE_VALIDATION';
export type MethodePaiement = 'MTN_MOBILE_MONEY' | 'ORANGE_MONEY' | 'VIREMENT_BANCAIRE' | 'ESPECES';

export const POLE_LABELS: Record<Pole, string> = {
  GENIE_LOGICIEL: 'Génie Logiciel',
  SYSTEMES_RESEAUX: 'Systèmes & Réseaux',
  SOFTWARE_ENGINEERING: 'Software Engineering',
};

export const ETABLISSEMENTS = ['IAI Cameroun', 'ISSAM', 'Université SIANTOU', 'ISESTMA', 'Autre'];

export const MONTANT_STAGE = 50000;
export const MONTANT_TRANCHE_1 = 30000;
export const MONTANT_TRANCHE_2 = 20000;
export const OBJECTIF_STAGIAIRES = 80;
export const OBJECTIF_RECETTES = 4000000;
