'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Cours } from '@/types';
import { BookOpen, FileText, Video, Download, ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CoursPage() {
  const [cours, setCours] = useState<Cours[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    api.get('/cours').then(r => setCours(r.data)).finally(() => setLoading(false));
  }, []);

  const coursParSemaine = cours.reduce((acc, c) => {
    if (!acc[c.semaine]) acc[c.semaine] = [];
    acc[c.semaine].push(c);
    return acc;
  }, {} as Record<number, Cours[]>);

  const typeIcon = (type: string) => {
    if (type === 'video') return <Video size={14} />;
    if (type === 'pdf') return <FileText size={14} />;
    return <Download size={14} />;
  };

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Mes Cours</h1>
        <p className="text-gray-500 mt-1">{cours.length} cours disponibles dans votre pôle</p>
      </div>

      {Object.keys(coursParSemaine).length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun cours disponible pour le moment</p>
          <p className="text-sm text-gray-400 mt-1">Les cours seront ajoutés par vos encadreurs au fil du programme</p>
        </div>
      ) : (
        Object.entries(coursParSemaine).map(([semaine, semaineCours]) => (
          <div key={semaine}>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
              Semaine {semaine}
            </h2>
            <div className="space-y-2">
              {semaineCours.map(c => (
                <div key={c.id} className="card p-0 overflow-hidden">
                  <button
                    onClick={() => setExpanded(expanded === c.id ? null : c.id)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-primary-100 rounded-lg flex items-center justify-center">
                        <BookOpen size={18} className="text-forest" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">{c.titre}</p>
                        {c.description && <p className="text-xs text-gray-400 mt-0.5">{c.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{c.ressources.length} ressource{c.ressources.length > 1 ? 's' : ''}</span>
                      {expanded === c.id ? <ChevronDown size={16} className="text-gray-400" /> : <ChevronRight size={16} className="text-gray-400" />}
                    </div>
                  </button>
                  {expanded === c.id && c.ressources.length > 0 && (
                    <div className="border-t divide-y">
                      {c.ressources.map(r => (
                        <a key={r.id} href={r.url} target="_blank" rel="noopener noreferrer"
                          className="flex items-center gap-3 px-4 py-3 hover:bg-primary-50 transition-colors">
                          <div className="text-forest">{typeIcon(r.type)}</div>
                          <span className="text-sm text-gray-700 flex-1">{r.titre}</span>
                          {r.taille && <span className="text-xs text-gray-400">{r.taille}</span>}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
