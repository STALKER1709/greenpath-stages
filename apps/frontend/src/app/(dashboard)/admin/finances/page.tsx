'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { formatMontant } from '@/lib/utils';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function FinancesPage() {
  const [stats, setStats] = useState<any>(null);
  useEffect(() => { api.get('/paiements/stats').then(r => setStats(r.data)); }, []);

  const scenarios = [
    { label: 'Scénario 80 étudiants', recettes: 4000000, depenses: 2580000, color: 'bg-blue-500' },
    { label: 'Scénario 90 étudiants', recettes: 4500000, depenses: 2580000, color: 'bg-green-500' },
    { label: 'Scénario 100 étudiants', recettes: 5000000, depenses: 2580000, color: 'bg-purple-500' },
  ];

  const depenses = [
    { name: 'Ressources Humaines', montant: 585000 },
    { name: 'Communication', montant: 350000 },
    { name: 'Logistique', montant: 435000 },
    { name: 'Mobilier', montant: 960000 },
    { name: 'Imprévus', montant: 250000 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Analyse Financière</h1>

      <div className="grid md:grid-cols-3 gap-4">
        {scenarios.map(s => (
          <div key={s.label} className="card">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">{s.label}</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Recettes</span><span className="font-medium text-green-600">{formatMontant(s.recettes)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Dépenses</span><span className="font-medium text-red-600">{formatMontant(s.depenses)}</span></div>
              <div className="flex justify-between pt-2 border-t"><span className="font-semibold">Bénéfice net</span><span className="font-bold text-forest">{formatMontant(s.recettes - s.depenses)}</span></div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Répartition des dépenses</h2>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={depenses} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
            <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 12 }} />
            <Tooltip formatter={(v: any) => formatMontant(v)} />
            <Bar dataKey="montant" fill="#2d6a4f" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {stats && (
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Recettes réelles par méthode de paiement</h2>
          <div className="space-y-3">
            {stats.parMethode?.map((m: any) => (
              <div key={m.methode} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{m.methode?.replace(/_/g, ' ')}</span>
                <div className="text-right">
                  <p className="font-semibold">{formatMontant(m._sum?.montant || 0)}</p>
                  <p className="text-xs text-gray-400">{m._count} transactions</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-4 border-t flex justify-between">
            <span className="font-bold">Total encaissé</span>
            <span className="font-bold text-2xl text-forest">{formatMontant(stats.totalRecettes || 0)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
