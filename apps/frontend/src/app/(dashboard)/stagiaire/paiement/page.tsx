'use client';
import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import toast from 'react-hot-toast';
import { formatMontant, formatDate } from '@/lib/utils';
import { CreditCard, Smartphone, Building, CheckCircle, Clock, XCircle } from 'lucide-react';
import { Paiement } from '@/types';

export default function PaiementPage() {
  const { user } = useAuth();
  const [paiements, setPaiements] = useState<Paiement[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('');
  const [selectedTranche, setSelectedTranche] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState(user?.telephone || '');
  const [stagiaire, setStagiaire] = useState<any>(null);

  useEffect(() => {
    api.get('/dashboard/stagiaire').then(r => setStagiaire(r.data.stagiaire));
    api.get('/paiements/historique').then(r => setPaiements(r.data));
  }, []);

  const montantTranche1 = 30000;
  const montantTranche2 = 20000;
  const montantPaye = stagiaire?.montantPaye || 0;
  const tranche1Payee = montantPaye >= montantTranche1;
  const totalPayee = montantPaye >= 50000;

  const handlePaiement = async () => {
    if (!selectedMethod) { toast.error('Choisissez un mode de paiement'); return; }
    const montant = selectedTranche === 1 ? montantTranche1 : montantTranche2;
    setLoading(true);
    try {
      const { data } = await api.post('/paiements/initier', { montant, methode: selectedMethod, tranche: selectedTranche, phoneNumber });
      if (data.paymentUrl) {
        window.open(data.paymentUrl, '_blank');
        toast.success('Redirection vers la page de paiement CinetPay...');
      } else {
        toast.success('Paiement enregistré. En attente de validation.');
      }
      const updated = await api.get('/paiements/historique');
      setPaiements(updated.data);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur paiement');
    } finally {
      setLoading(false);
    }
  };

  const statutIcon = (statut: string) => {
    if (statut === 'VALIDE') return <CheckCircle size={16} className="text-green-600" />;
    if (statut === 'ECHEC') return <XCircle size={16} className="text-red-600" />;
    return <Clock size={16} className="text-yellow-600" />;
  };

  const methods = [
    { id: 'MTN_MOBILE_MONEY', label: 'MTN Mobile Money', icon: Smartphone, color: 'border-yellow-400 bg-yellow-50', desc: 'Paiement instantané' },
    { id: 'ORANGE_MONEY', label: 'Orange Money', icon: Smartphone, color: 'border-orange-400 bg-orange-50', desc: 'Paiement instantané' },
    { id: 'VIREMENT_BANCAIRE', label: 'Virement Bancaire', icon: Building, color: 'border-blue-400 bg-blue-50', desc: 'Validation manuelle' },
    { id: 'ESPECES', label: 'Espèces (bureau)', icon: CreditCard, color: 'border-gray-400 bg-gray-50', desc: 'Paiement en personne' },
  ];

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Paiement des frais de stage</h1>
        <p className="text-gray-500 mt-1">Montant total : 50 000 FCFA — Paiement en 2 tranches possible</p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Récapitulatif</h2>
        <div className="space-y-3">
          <div className={`flex items-center justify-between p-3 rounded-lg border ${tranche1Payee ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'}`}>
            <div className="flex items-center gap-3">
              {tranche1Payee ? <CheckCircle size={18} className="text-green-600" /> : <Clock size={18} className="text-gray-400" />}
              <div>
                <p className="font-medium text-sm">Tranche 1</p>
                <p className="text-xs text-gray-500">À payer à l'inscription</p>
              </div>
            </div>
            <span className="font-bold">{formatMontant(montantTranche1)}</span>
          </div>
          <div className={`flex items-center justify-between p-3 rounded-lg border ${totalPayee ? 'bg-green-50 border-green-200' : tranche1Payee ? 'bg-gray-50 border-gray-200' : 'bg-gray-50 border-gray-100 opacity-50'}`}>
            <div className="flex items-center gap-3">
              {totalPayee ? <CheckCircle size={18} className="text-green-600" /> : <Clock size={18} className="text-gray-400" />}
              <div>
                <p className="font-medium text-sm">Tranche 2</p>
                <p className="text-xs text-gray-500">Au milieu du stage</p>
              </div>
            </div>
            <span className="font-bold">{formatMontant(montantTranche2)}</span>
          </div>
        </div>
        <div className="mt-4 pt-4 border-t flex justify-between items-center">
          <span className="text-gray-600 font-medium">Payé à ce jour</span>
          <span className="text-2xl font-bold text-forest">{formatMontant(montantPaye)}</span>
        </div>
      </div>

      {!totalPayee && (
        <div className="card space-y-4">
          <h2 className="font-semibold text-gray-900">Effectuer un paiement</h2>

          {!tranche1Payee && (
            <div className="flex gap-3">
              {[{ id: 1, label: `Tranche 1 — ${formatMontant(montantTranche1)}` }, { id: 2, label: `Tranche 2 — ${formatMontant(montantTranche2)}` }].map(t => (
                <button key={t.id} onClick={() => setSelectedTranche(t.id)} className={`flex-1 py-2 px-4 rounded-lg border text-sm font-medium transition-colors ${selectedTranche === t.id ? 'border-forest bg-primary-50 text-forest' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  {t.label}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Mode de paiement</label>
            <div className="grid grid-cols-2 gap-3">
              {methods.map(m => {
                const Icon = m.icon;
                return (
                  <button key={m.id} onClick={() => setSelectedMethod(m.id)} className={`p-3 rounded-xl border-2 text-left transition-all ${selectedMethod === m.id ? m.color + ' border-opacity-100' : 'border-gray-200 hover:border-gray-300'}`}>
                    <Icon size={18} className="mb-1" />
                    <p className="text-sm font-medium">{m.label}</p>
                    <p className="text-xs text-gray-500">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {(selectedMethod === 'MTN_MOBILE_MONEY' || selectedMethod === 'ORANGE_MONEY') && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Numéro de téléphone</label>
              <input type="tel" className="input" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} placeholder="6XX XXX XXX" />
              <p className="text-xs text-gray-400 mt-1">Le paiement sera initié sur ce numéro</p>
            </div>
          )}

          <button onClick={handlePaiement} disabled={loading || !selectedMethod} className="w-full btn-primary py-3 flex items-center justify-center gap-2">
            {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
            {loading ? 'Traitement...' : `Payer ${formatMontant(selectedTranche === 1 ? montantTranche1 : montantTranche2)}`}
          </button>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold text-gray-900 mb-4">Historique des paiements</h2>
        {paiements.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">Aucun paiement enregistré</p>
        ) : (
          <div className="space-y-3">
            {paiements.map(p => (
              <div key={p.id} className="flex items-center justify-between py-3 border-b last:border-0">
                <div className="flex items-center gap-3">
                  {statutIcon(p.statut)}
                  <div>
                    <p className="text-sm font-medium">Tranche {p.tranche} — {p.methode.replace(/_/g, ' ')}</p>
                    <p className="text-xs text-gray-400">{formatDate(p.createdAt)} • {p.transactionId}</p>
                  </div>
                </div>
                <span className="font-bold text-gray-900">{formatMontant(p.montant)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
