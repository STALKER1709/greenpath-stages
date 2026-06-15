'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import StatCard from '@/components/ui/StatCard';
import { Users, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import { formatMontant, formatDate } from '@/lib/utils';

export default function AdminDashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/dashboard/admin').then(r => setData(r.data)); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord — Administration</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total inscrits" value={data?.totalStagiaires || 0} icon={Users} color="green" />
        <StatCard title="Recettes totales" value={formatMontant(data?.totalRecettes || 0)} icon={CreditCard} color="blue" />
        <StatCard title="Paiements complets" value={data?.paiements?.payes || 0} icon={CheckCircle} color="green" />
        <StatCard title="En attente" value={(data?.paiements?.partiels || 0) + (data?.paiements?.nonPayes || 0)} icon={AlertCircle} color="yellow" />
      </div>
      {data?.recentPaiements?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Derniers paiements</h2>
          <div className="space-y-3">
            {data.recentPaiements.slice(0, 8).map((p: any) => (
              <div key={p.id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div>
                  <p className="text-sm font-medium">{p.stagiaire?.user?.prenom} {p.stagiaire?.user?.nom}</p>
                  <p className="text-xs text-gray-400">{formatDate(p.createdAt)} • {p.methode?.replace(/_/g, ' ')}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm">{formatMontant(p.montant)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.statut === 'VALIDE' ? 'bg-green-100 text-green-800' : p.statut === 'EN_ATTENTE' ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                    {p.statut}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
