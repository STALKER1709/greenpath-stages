'use client';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import StatCard from '@/components/ui/StatCard';
import { BookOpen, CreditCard, CheckSquare, BarChart3, AlertCircle, CheckCircle } from 'lucide-react';
import { formatMontant, formatDate } from '@/lib/utils';
import { POLE_LABELS } from '@/types';
import Link from 'next/link';

export default function StagiaireDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stagiaire').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin" /></div>;

  const { stagiaire, tauxPresence, moyenneNotes, montantRestant, coursCount } = data || {};
  const montantPaye = stagiaire?.montantPaye || 0;
  const montantDu = stagiaire?.montantDu || 50000;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bonjour, {user?.prenom} 👋</h1>
        <p className="text-gray-500 mt-1">
          Pôle {user?.stagiaire?.pole ? POLE_LABELS[user.stagiaire.pole] : ''} — {user?.stagiaire?.etablissement}
        </p>
      </div>

      {stagiaire?.statutPaiement !== 'PAYE' && (
        <div className={`rounded-xl p-4 flex items-start gap-3 ${stagiaire?.statutPaiement === 'NON_PAYE' ? 'bg-red-50 border border-red-200' : 'bg-yellow-50 border border-yellow-200'}`}>
          <AlertCircle size={20} className={stagiaire?.statutPaiement === 'NON_PAYE' ? 'text-red-500 mt-0.5' : 'text-yellow-500 mt-0.5'} />
          <div className="flex-1">
            <p className="font-medium text-sm">
              {stagiaire?.statutPaiement === 'NON_PAYE' ? 'Paiement requis' : `Solde restant : ${formatMontant(montantRestant)}`}
            </p>
            <p className="text-xs mt-0.5 text-gray-600">
              {montantPaye > 0 ? `${formatMontant(montantPaye)} payés sur ${formatMontant(montantDu)}` : `Montant dû : ${formatMontant(montantDu)}`}
            </p>
          </div>
          <Link href="/stagiaire/paiement" className="bg-forest text-white px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap">
            Payer maintenant
          </Link>
        </div>
      )}

      {stagiaire?.statutPaiement === 'PAYE' && (
        <div className="rounded-xl p-4 flex items-center gap-3 bg-green-50 border border-green-200">
          <CheckCircle size={20} className="text-green-600" />
          <p className="text-sm font-medium text-green-800">Paiement complet — {formatMontant(montantDu)} réglés</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Taux de présence" value={`${tauxPresence || 0}%`} icon={CheckSquare} color="green" />
        <StatCard title="Cours disponibles" value={coursCount || 0} subtitle="dans votre pôle" icon={BookOpen} color="blue" />
        <StatCard title="Moyenne générale" value={moyenneNotes ? `${moyenneNotes}/20` : 'N/A'} icon={BarChart3} color="purple" />
        <StatCard title="Montant payé" value={formatMontant(montantPaye)} subtitle={`sur ${formatMontant(montantDu)}`} icon={CreditCard} color={stagiaire?.statutPaiement === 'PAYE' ? 'green' : 'yellow'} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Mon Profil de Stagiaire</h3>
          <div className="space-y-3">
            {[
              { label: 'Statut', value: stagiaire?.statut || 'EN_ATTENTE' },
              { label: 'Pôle', value: stagiaire?.pole ? POLE_LABELS[stagiaire.pole] : '-' },
              { label: 'Établissement', value: stagiaire?.etablissement || '-' },
              { label: 'Niveau', value: stagiaire?.niveau || '-' },
              { label: 'Période', value: 'Juillet – Septembre 2025' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between text-sm">
                <span className="text-gray-500">{label}</span>
                <span className="font-medium text-gray-900">{value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Accès rapide</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Mes cours', href: '/stagiaire/cours', icon: BookOpen, color: 'bg-blue-50 text-blue-600' },
              { label: 'Paiement', href: '/stagiaire/paiement', icon: CreditCard, color: 'bg-green-50 text-green-600' },
              { label: 'Mes projets', href: '/stagiaire/projets', icon: CheckSquare, color: 'bg-purple-50 text-purple-600' },
              { label: 'Attestation', href: '/stagiaire/attestation', icon: BarChart3, color: 'bg-amber-50 text-amber-600' },
            ].map(({ label, href, icon: Icon, color }) => (
              <Link key={href} href={href} className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-forest hover:shadow-sm transition-all">
                <div className={`p-2 rounded-lg ${color}`}><Icon size={20} /></div>
                <span className="text-sm font-medium text-gray-700">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
