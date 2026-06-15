import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
  return format(new Date(date), 'dd MMMM yyyy', { locale: fr });
}

export function formatMontant(montant: number) {
  return new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF' }).format(montant);
}

export function getInitiales(prenom: string, nom: string) {
  return `${prenom[0]}${nom[0]}`.toUpperCase();
}

export function getMentionColor(mention: string) {
  const colors: Record<string, string> = {
    'Très Bien': 'text-green-600 bg-green-50',
    'Bien': 'text-blue-600 bg-blue-50',
    'Assez Bien': 'text-yellow-600 bg-yellow-50',
    'Passable': 'text-orange-600 bg-orange-50',
    'Insuffisant': 'text-red-600 bg-red-50',
  };
  return colors[mention] || 'text-gray-600 bg-gray-50';
}
