'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import StatCard from '@/components/ui/StatCard';
import { Users, CreditCard, TrendingUp, Award } from 'lucide-react';
import { formatMontant } from '@/lib/utils';
import { POLE_LABELS, Pole } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#2d6a4f', '#52b788', '#95d5b2', '#b7e4c7'];

export default function CoordinateurDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/coordinateur').then(r => setData(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin" /></div>;

  const poleData = data?.parPole?.map((p: any) => ({ name: POLE_LABELS[p.pole as Pole] || p.pole, value: p._count })) || [];
  const objectif = 4000000;
  const progression = Math.min(Math.round(((data?.totalRecettes || 0) / objectif) * 100), 100);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord — Coordinateur</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total stagiaires" value={data?.totalStagiaires || 0} subtitle={`objectif: 80`} icon={Users} color="green" />
        <StatCard title="Recettes encaissées" value={formatMontant(data?.totalRecettes || 0)} subtitle={`objectif: ${formatMontant(objectif)}`} icon={CreditCard} color="blue" />
        <StatCard title="Taux de remplissage" value={`${data?.tauxRemplissage || 0}%`} icon={TrendingUp} color="purple" />
        <StatCard title="Attestations" value="—" subtitle="à délivrer en fin de session" icon={Award} color="yellow" />
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Progression vers l'objectif financier</h3>
          <span className="text-sm font-medium text-forest">{progression}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
          <div className="h-full bg-gradient-to-r from-forest to-primary-400 rounded-full transition-all duration-500" style={{ width: `${progression}%` }} />
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span>{formatMontant(data?.totalRecettes || 0)} encaissés</span>
          <span>Objectif : {formatMontant(objectif)}</span>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Répartition par pôle</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={poleData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {poleData.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4">Répartition par établissement</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data?.parEtablissement?.map((e: any) => ({ name: e.etablissement, count: e._count })) || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#2d6a4f" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
