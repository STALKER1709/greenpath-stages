'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Award, Download, CheckCircle } from 'lucide-react';
import { formatDate, getMentionColor } from '@/lib/utils';
import { POLE_LABELS, Pole } from '@/types';

export default function AttestationPage() {
  const { user } = useAuth();
  const [attestation, setAttestation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [stagiaire, setStagiaire] = useState<any>(null);

  useEffect(() => {
    api.get('/dashboard/stagiaire').then(r => {
      setStagiaire(r.data.stagiaire);
      if (r.data.stagiaire?.statut === 'DIPLOME') {
        return api.get(`/attestations/${r.data.stagiaire?.attestation?.id}`).then(a => setAttestation(a.data));
      }
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-forest border-t-transparent rounded-full animate-spin" /></div>;

  const isDiplome = stagiaire?.statut === 'DIPLOME';

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900">Mon Attestation de Stage</h1>

      {!isDiplome ? (
        <div className="card text-center py-12">
          <Award size={48} className="mx-auto text-gray-300 mb-4" />
          <p className="font-semibold text-gray-700">Attestation non encore disponible</p>
          <p className="text-sm text-gray-400 mt-2">Votre attestation sera générée à la fin du programme, après votre soutenance finale.</p>
          <div className="mt-6 space-y-2 text-left max-w-sm mx-auto">
            {['Compléter les 3 mois de stage', 'Passer l\'évaluation finale', 'Effectuer la soutenance', 'Validation par le coordinateur'].map((step, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <div className="w-5 h-5 rounded-full bg-gray-200 flex items-center justify-center text-xs text-gray-500">{i + 1}</div>
                {step}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="card border-2 border-forest">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-forest">Attestation de Stage</h2>
                <p className="text-sm text-gray-500">N° {attestation?.numero}</p>
              </div>
              <CheckCircle size={32} className="text-green-600" />
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: 'Bénéficiaire', value: `${user?.prenom} ${user?.nom}` },
                { label: 'Établissement', value: stagiaire?.etablissement },
                { label: 'Pôle', value: attestation?.pole ? POLE_LABELS[attestation.pole as Pole] : '-' },
                { label: 'Période', value: attestation ? `${formatDate(attestation.dateDebut)} – ${formatDate(attestation.dateFin)}` : '-' },
                { label: 'Date de délivrance', value: attestation ? formatDate(attestation.dateDelivrance) : '-' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between border-b pb-2">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
              {attestation?.noteFinale && (
                <div className="flex justify-between pt-2">
                  <span className="text-gray-500">Note finale</span>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{attestation.noteFinale.toFixed(1)}/20</span>
                    {attestation.mention && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getMentionColor(attestation.mention)}`}>
                        {attestation.mention}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            {attestation?.qrCode && (
              <div className="mt-6 pt-6 border-t flex items-center gap-4">
                <img src={attestation.qrCode} alt="QR Code" className="w-20 h-20" />
                <div>
                  <p className="text-xs text-gray-500 font-medium">QR Code de vérification</p>
                  <p className="text-xs text-gray-400 mt-1">Scanner pour vérifier l'authenticité de ce document</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <a href={`${process.env.NEXT_PUBLIC_API_URL}/attestations/${attestation?.id}/pdf`} target="_blank" rel="noopener noreferrer" className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
              <Download size={18} />
              Télécharger le PDF
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
