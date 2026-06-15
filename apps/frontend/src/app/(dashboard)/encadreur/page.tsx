'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import StatCard from '@/components/ui/StatCard';
import { Users, BookOpen, CheckSquare, BarChart3 } from 'lucide-react';
import Link from 'next/link';

export default function EncadreurDashboard() {
  const [data, setData] = useState<any>(null);
  useEffect(() => { api.get('/dashboard/encadreur').then(r => setData(r.data)); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord — Encadreur</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Mes stagiaires" value={data?.totalStagiaires || 0} icon={Users} color="green" />
        <StatCard title="Cours créés" value={data?.totalCours || 0} icon={BookOpen} color="blue" />
        <StatCard title="Présences aujourd'hui" value={data?.presencesAujourdhui?.find((p: any) => p.statut === 'PRESENT')?._count || 0} icon={CheckSquare} color="purple" />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {[
          { label: 'Gérer les présences', href: '/encadreur/presences', icon: CheckSquare, desc: 'Marquer les présences du jour' },
          { label: 'Voir mes stagiaires', href: '/encadreur/stagiaires', icon: Users, desc: 'Suivi individuel' },
          { label: 'Mes cours', href: '/encadreur/cours', icon: BookOpen, desc: 'Ajouter du contenu pédagogique' },
          { label: 'Évaluations', href: '/encadreur/evaluations', icon: BarChart3, desc: 'Notes et feedback' },
        ].map(({ label, href, icon: Icon, desc }) => (
          <Link key={href} href={href} className="card flex items-center gap-4 hover:border-forest hover:shadow-sm transition-all border">
            <div className="p-3 bg-primary-50 rounded-xl"><Icon size={22} className="text-forest" /></div>
            <div><p className="font-semibold text-gray-900">{label}</p><p className="text-sm text-gray-400">{desc}</p></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
