import api from '@/lib/api';
import { CheckCircle, XCircle } from 'lucide-react';
import { Leaf } from 'lucide-react';
import { POLE_LABELS, Pole } from '@/types';

async function verifierAttestation(numero: string) {
  try {
    const { data } = await api.get(`/attestations/verifier/${numero}`);
    return data;
  } catch { return { valide: false }; }
}

export default async function VerifierPage({ params }: { params: { numero: string } }) {
  const result = await verifierAttestation(params.numero);

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-dark to-forest flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
        <div className="flex items-center gap-2 text-forest mb-6">
          <Leaf size={24} />
          <span className="font-bold">GreenPath Stages</span>
        </div>
        {result.valide ? (
          <div className="text-center">
            <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Attestation Valide</h1>
            <div className="bg-green-50 rounded-xl p-4 text-left mt-4 space-y-2">
              {[
                ['N° attestation', result.attestation.numero],
                ['Stagiaire', result.attestation.stagiaire],
                ['Pôle', POLE_LABELS[result.attestation.pole as Pole] || result.attestation.pole],
                ['Période', `${new Date(result.attestation.dateDebut).toLocaleDateString('fr-FR')} – ${new Date(result.attestation.dateFin).toLocaleDateString('fr-FR')}`],
                result.attestation.mention && ['Mention', result.attestation.mention],
              ].filter(Boolean).map(([label, value]: any) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center">
            <XCircle size={64} className="text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-bold text-gray-900 mb-2">Attestation non reconnue</h1>
            <p className="text-gray-500 text-sm">Le numéro saisi ne correspond à aucune attestation dans notre système.</p>
          </div>
        )}
      </div>
    </div>
  );
}
