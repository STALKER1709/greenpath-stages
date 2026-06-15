'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { FolderOpen, Users, Upload } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function ProjetsPage() {
  const [projets, setProjets] = useState<any[]>([]);
  useEffect(() => { api.get('/projets').then(r => setProjets(r.data)); }, []);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Mes Projets</h1>
      {projets.length === 0 ? (
        <div className="card text-center py-12">
          <FolderOpen size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun projet assigné pour le moment</p>
          <p className="text-sm text-gray-400 mt-1">Vos projets d'équipe apparaîtront ici une fois créés par votre encadreur</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {projets.map((p: any) => (
            <div key={p.id} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-gray-900">{p.titre}</h3>
                  {p.description && <p className="text-sm text-gray-500 mt-1">{p.description}</p>}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${p.statut === 'TERMINE' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'}`}>
                  {p.statut}
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                {p.equipe && <span className="flex items-center gap-1"><Users size={14} />{p.equipe.nom}</span>}
                {p.dateRemise && <span>Remise: {formatDate(p.dateRemise)}</span>}
              </div>
              {p.livrables?.length > 0 && (
                <div className="mt-3 pt-3 border-t">
                  <p className="text-xs text-gray-500 mb-2">Livrables ({p.livrables.length})</p>
                  {p.livrables.map((l: any) => (
                    <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-forest hover:underline">
                      <Upload size={12} />{l.titre}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
