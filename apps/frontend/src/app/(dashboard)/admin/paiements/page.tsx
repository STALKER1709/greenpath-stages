'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatMontant, formatDate } from '@/lib/utils';
import { Search } from 'lucide-react';
import Badge from '@/components/ui/Badge';

export default function AdminPaiements() {
  const [stagiaires, setStagiaires] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('');
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    Promise.all([
      api.get('/stagiaires', { params: { search, statut: filterStatut, limit: 100 } }),
      api.get('/paiements/stats'),
    ]).then(([s, p]) => { setStagiaires(s.data.stagiaires); setStats(p.data); }).finally(() => setLoading(false));
  }, [search, filterStatut]);

  const validerPaiement = async (id: string) => {
    try {
      await api.put(`/paiements/${id}/valider`);
      toast.success('Paiement validé');
    } catch { toast.error('Erreur validation'); }
  };

  const statutBadge = (statut: string) => {
    const map: Record<string, any> = {
      PAYE: { label: 'Payé', variant: 'success' as const },
      PARTIELLEMENT_PAYE: { label: 'Partiel', variant: 'warning' as const },
      NON_PAYE: { label: 'Non payé', variant: 'danger' as const },
    };
    const s = map[statut] || { label: statut, variant: 'default' as const };
    return <Badge label={s.label} variant={s.variant} />;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Gestion des Paiements</h1>

      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total encaissé', value: formatMontant(stats.totalRecettes), color: 'text-green-600' },
            { label: 'Entièrement payés', value: stats.stagiairesPayes, color: 'text-green-600' },
            { label: 'Paiement partiel', value: stats.stagiairesPartiels, color: 'text-yellow-600' },
            { label: 'Non payés', value: stats.stagiairesNonPayes, color: 'text-red-600' },
          ].map(s => (
            <div key={s.label} className="card text-center">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="card">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Rechercher un stagiaire..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="input sm:w-48" value={filterStatut} onChange={e => setFilterStatut(e.target.value)}>
            <option value="">Tous les statuts</option>
            <option value="PAYE">Payé</option>
            <option value="PARTIELLEMENT_PAYE">Partiel</option>
            <option value="NON_PAYE">Non payé</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-12"><div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="pb-3 pr-4">Stagiaire</th>
                  <th className="pb-3 pr-4">Établissement</th>
                  <th className="pb-3 pr-4">Payé</th>
                  <th className="pb-3 pr-4">Statut</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {stagiaires.map((s: any) => (
                  <tr key={s.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 pr-4">
                      <p className="font-medium">{s.user?.prenom} {s.user?.nom}</p>
                      <p className="text-xs text-gray-400">{s.user?.telephone}</p>
                    </td>
                    <td className="py-3 pr-4 text-gray-600">{s.etablissement}</td>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{formatMontant(s.montantPaye)}</p>
                      <p className="text-xs text-gray-400">/ {formatMontant(s.montantDu)}</p>
                    </td>
                    <td className="py-3 pr-4">{statutBadge(s.statutPaiement)}</td>
                    <td className="py-3">
                      <button onClick={() => {}} className="text-xs text-forest hover:underline">Voir détail</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
