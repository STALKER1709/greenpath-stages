'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, BookOpen, Users, CreditCard, ClipboardList,
  Award, Calendar, BarChart3, Bell, Settings, LogOut, ChevronRight, Leaf
} from 'lucide-react';

const navItems = {
  STAGIAIRE: [
    { label: 'Tableau de bord', href: '/stagiaire', icon: LayoutDashboard },
    { label: 'Mes Cours', href: '/stagiaire/cours', icon: BookOpen },
    { label: 'Mes Projets', href: '/stagiaire/projets', icon: ClipboardList },
    { label: 'Paiement', href: '/stagiaire/paiement', icon: CreditCard },
    { label: 'Mon Attestation', href: '/stagiaire/attestation', icon: Award },
  ],
  ENCADREUR: [
    { label: 'Tableau de bord', href: '/encadreur', icon: LayoutDashboard },
    { label: 'Mes Stagiaires', href: '/encadreur/stagiaires', icon: Users },
    { label: 'Présences', href: '/encadreur/presences', icon: ClipboardList },
    { label: 'Évaluations', href: '/encadreur/evaluations', icon: BarChart3 },
    { label: 'Cours', href: '/encadreur/cours', icon: BookOpen },
  ],
  COORDINATEUR: [
    { label: 'Tableau de bord', href: '/coordinateur', icon: LayoutDashboard },
    { label: 'Stagiaires', href: '/coordinateur/stagiaires', icon: Users },
    { label: 'Planning', href: '/coordinateur/planning', icon: Calendar },
    { label: 'Attestations', href: '/coordinateur/attestations', icon: Award },
    { label: 'Rapports', href: '/coordinateur/rapports', icon: BarChart3 },
  ],
  ASSISTANT_ADMIN: [
    { label: 'Tableau de bord', href: '/admin', icon: LayoutDashboard },
    { label: 'Inscriptions', href: '/admin/users', icon: Users },
    { label: 'Paiements', href: '/admin/paiements', icon: CreditCard },
    { label: 'Finances', href: '/admin/finances', icon: BarChart3 },
  ],
  SUPER_ADMIN: [
    { label: 'Tableau de bord', href: '/admin', icon: LayoutDashboard },
    { label: 'Utilisateurs', href: '/admin/users', icon: Users },
    { label: 'Paiements', href: '/admin/paiements', icon: CreditCard },
    { label: 'Finances', href: '/admin/finances', icon: BarChart3 },
    { label: 'Paramètres', href: '/admin/settings', icon: Settings },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const items = navItems[user?.role as keyof typeof navItems] || [];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-forest-dark text-white flex flex-col z-40">
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center">
            <Leaf size={20} className="text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">GreenPath</h1>
            <p className="text-white/60 text-xs">Stages Académiques</p>
          </div>
        </div>
      </div>

      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center text-sm font-semibold">
            {user?.prenom?.[0]}{user?.nom?.[0]}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{user?.prenom} {user?.nom}</p>
            <p className="text-white/60 text-xs truncate">{user?.email}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + '/');
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                    active ? 'bg-white/20 text-white font-medium' : 'text-white/70 hover:bg-white/10 hover:text-white'
                  )}
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.label}</span>
                  {active && <ChevronRight size={14} />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="p-4 border-t border-white/10 space-y-1">
        <Link href="/notifications" className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:bg-white/10 hover:text-white transition-colors">
          <Bell size={18} />
          <span>Notifications</span>
        </Link>
        <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:bg-red-500/20 hover:text-red-300 transition-colors">
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
