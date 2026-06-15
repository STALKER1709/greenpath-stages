'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { POLE_LABELS, ETABLISSEMENTS } from '@/types';
import { Leaf, Eye, EyeOff } from 'lucide-react';

type RegisterForm = {
  prenom: string; nom: string; email: string; telephone: string;
  password: string; confirmPassword: string;
  pole: string; etablissement: string; niveau: string; anneeAcademique: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1);
  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>({
    defaultValues: { anneeAcademique: '2024-2025' }
  });

  const onSubmit = async (data: RegisterForm) => {
    if (data.password !== data.confirmPassword) { toast.error('Les mots de passe ne correspondent pas'); return; }
    setLoading(true);
    try {
      const { data: res } = await api.post('/auth/register', data);
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      toast.success('Inscription réussie! Bienvenue sur GreenPath.');
      router.push('/stagiaire');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-dark to-forest flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 text-white mb-4">
            <Leaf size={32} />
            <span className="text-2xl font-bold">GreenPath Stages</span>
          </div>
          <p className="text-white/70">Candidature — Session Juillet–Septembre 2025</p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex gap-2 mb-6">
            {[1, 2].map((s) => (
              <div key={s} className={`flex-1 h-1.5 rounded-full transition-colors ${step >= s ? 'bg-forest' : 'bg-gray-200'}`} />
            ))}
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            {step === 1 ? 'Informations personnelles' : 'Informations académiques'}
          </h2>
          <p className="text-sm text-gray-500 mb-6">Étape {step}/2</p>

          <form onSubmit={handleSubmit(onSubmit)}>
            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                    <input className="input" placeholder="Jean" {...register('prenom', { required: 'Requis' })} />
                    {errors.prenom && <p className="text-red-500 text-xs mt-1">{errors.prenom.message}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                    <input className="input" placeholder="DUPONT" {...register('nom', { required: 'Requis' })} />
                    {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom.message}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input type="email" className="input" placeholder="jean@email.com" {...register('email', { required: 'Requis', pattern: { value: /^\S+@\S+$/, message: 'Email invalide' } })} />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Téléphone (MTN ou Orange)</label>
                  <input type="tel" className="input" placeholder="6XX XXX XXX" {...register('telephone', { required: 'Requis' })} />
                  {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone.message}</p>}
                  <p className="text-xs text-gray-400 mt-1">Ce numéro sera utilisé pour les paiements Mobile Money</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} className="input pr-10" placeholder="Min. 8 caractères" {...register('password', { required: 'Requis', minLength: { value: 8, message: 'Min. 8 caractères' } })} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
                  <input type="password" className="input" placeholder="••••••••" {...register('confirmPassword', { required: 'Requis' })} />
                </div>
                <button type="button" onClick={() => setStep(2)} className="w-full btn-primary py-3">Suivant →</button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Établissement</label>
                  <select className="input" {...register('etablissement', { required: 'Requis' })}>
                    <option value="">Choisir votre école</option>
                    {ETABLISSEMENTS.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                  {errors.etablissement && <p className="text-red-500 text-xs mt-1">{errors.etablissement.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Pôle souhaité</label>
                  <select className="input" {...register('pole', { required: 'Requis' })}>
                    <option value="">Choisir un pôle</option>
                    {Object.entries(POLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  {errors.pole && <p className="text-red-500 text-xs mt-1">{errors.pole.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Niveau d'études</label>
                  <select className="input" {...register('niveau', { required: 'Requis' })}>
                    <option value="">Sélectionner</option>
                    {['Licence 1', 'Licence 2', 'Licence 3', 'Master 1', 'Master 2', 'BTS 1', 'BTS 2', 'DUT 1', 'DUT 2'].map(n => <option key={n} value={n}>{n}</option>)}
                  </select>
                  {errors.niveau && <p className="text-red-500 text-xs mt-1">{errors.niveau.message}</p>}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm font-semibold text-amber-800 mb-1">💳 Frais de stage : 50 000 FCFA</p>
                  <p className="text-xs text-amber-700">Paiement accepté en 2 tranches via MTN Mobile Money ou Orange Money. Vous pourrez payer après inscription.</p>
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="flex-1 btn-secondary py-3">← Retour</button>
                  <button type="submit" disabled={loading} className="flex-1 btn-primary py-3 flex items-center justify-center gap-2">
                    {loading && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                    {loading ? 'Inscription...' : 'S\'inscrire'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="text-center text-sm text-gray-500 mt-6">
            Déjà un compte?{' '}
            <Link href="/login" className="text-forest font-medium hover:underline">Se connecter</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
