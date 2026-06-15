'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { CheckCircle, XCircle, Clock, AlertCircle, Save } from 'lucide-react';

type StatutPresence = 'PRESENT' | 'ABSENT' | 'RETARD' | 'EXCUSE';

export default function PresencesPage() {
  const [stagiaires, setStagiaires] = useState<any[]>([]);
  const [presences, setPresences] = useState<Record<string, StatutPresence>>({});
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/stagiaires', { params: { limit: 100 } }).then(r => {
      setStagiaires(r.data.stagiaires);
      const initial: Record<string, StatutPresence> = {};
      r.data.stagiaires.forEach((s: any) => { initial[s.id] = 'PRESENT'; });
      setPresences(initial);
    });
  }, []);

  useEffect(() => {
    api.get(`/presences/date/${date}`).then(r => {
      const existing: Record<string, StatutPresence> = {};
      r.data.forEach((p: any) => { existing[p.stagiaireId] = p.statut; });
      setPresences(prev => ({ ...prev, ...existing }));
    }).catch(() => {});
  }, [date]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/presences/batch', {
        date,
        presences: Object.entries(presences).map(([stagiaireId, statut]) => ({ stagiaireId, statut }))
      });
      toast.success('Présences enregistrées');
    } catch { toast.error('Erreur enregistrement'); }
    finally { setSaving(false); }
  };

  const statutConfig: Record<StatutPresence, { label: string; icon: any; color: string }> = {
    PRESENT: { label: 'Présent', icon: CheckCircle, color: 'text-green-600 bg-green-50' },
    ABSENT: { label: 'Absent', icon: XCircle, color: 'text-red-600 bg-red-50' },
    RETARD: { label: 'Retard', icon: Clock, color: 'text-yellow-600 bg-yellow-50' },
    EXCUSE: { label: 'Excusé', icon: AlertCircle, color: 'text-blue-600 bg-blue-50' },
  };

  const counts = Object.values(presences).reduce((acc, s) => { acc[s] = (acc[s] || 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Feuille de Présence</h1>
          <p className="text-gray-500 mt-1">{stagiaires.length} stagiaires</p>
        </div>
        <div className="flex items-center gap-3">
          <input type="date" className="input" value={date} onChange={e => setDate(e.target.value)} />
          <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            Enregistrer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {Object.entries(statutConfig).map(([key, config]) => {
          const Icon = config.icon;
          return (
            <div key={key} className="card flex items-center gap-3">
              <Icon size={20} className={config.color.split(' ')[0]} />
              <div>
                <p className="text-xl font-bold">{counts[key] || 0}</p>
                <p className="text-xs text-gray-500">{config.label}s</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="space-y-2">
          {stagiaires.map((s: any) => (
            <div key={s.id} className="flex items-center justify-between py-3 border-b last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-forest rounded-full flex items-center justify-center text-white text-sm font-semibold">
                  {s.user?.prenom?.[0]}{s.user?.nom?.[0]}
                </div>
                <div>
                  <p className="font-medium text-sm">{s.user?.prenom} {s.user?.nom}</p>
                  <p className="text-xs text-gray-400">{s.etablissement}</p>
                </div>
              </div>
              <div className="flex gap-2">
                {(Object.keys(statutConfig) as StatutPresence[]).map(statut => {
                  const config = statutConfig[statut];
                  const Icon = config.icon;
                  return (
                    <button
                      key={statut}
                      onClick={() => setPresences(prev => ({ ...prev, [s.id]: statut }))}
                      className={`p-2 rounded-lg border transition-colors ${presences[s.id] === statut ? config.color + ' border-current' : 'border-gray-200 text-gray-300 hover:border-gray-300'}`}
                      title={config.label}
                    >
                      <Icon size={16} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
