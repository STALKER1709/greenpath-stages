import Link from 'next/link';
import { Leaf, CheckCircle, Users, Award, CreditCard, BookOpen, ArrowRight } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-forest-dark via-forest to-primary-600">
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-2 text-white">
          <Leaf size={28} />
          <span className="text-xl font-bold">GreenPath Stages</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="text-white/80 hover:text-white px-4 py-2 rounded-lg text-sm transition-colors">
            Connexion
          </Link>
          <Link href="/register" className="bg-white text-forest px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-50 transition-colors">
            S'inscrire
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-20 text-white text-center">
        <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
          <span className="w-2 h-2 bg-green-300 rounded-full animate-pulse" />
          Session Juillet – Septembre 2025 ouverte
        </div>
        <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
          Programme Structuré<br />d'Accueil de Stagiaires<br />
          <span className="text-green-300">Académiques</span>
        </h1>
        <p className="text-xl text-white/80 max-w-2xl mx-auto mb-10">
          Renforcez vos compétences pratiques sur des projets réels.
          Encadrement professionnel, attestation officielle, 3 mois de formation intensive.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Link href="/register" className="bg-white text-forest px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-primary-50 transition-colors flex items-center gap-2 justify-center">
            Candidater maintenant <ArrowRight size={20} />
          </Link>
          <Link href="/login" className="border border-white/40 text-white px-8 py-3.5 rounded-xl font-semibold text-lg hover:bg-white/10 transition-colors">
            Accéder à mon espace
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {[
            { icon: Users, value: '80+', label: 'Stagiaires accueillis' },
            { icon: BookOpen, value: '3 Pôles', label: 'Génie logiciel, Réseaux, SE' },
            { icon: Award, value: '100%', label: 'Attestation officielle' },
            { icon: CreditCard, value: '50 000', label: 'FCFA • MTN & Orange Money' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="bg-white/10 backdrop-blur rounded-xl p-4 text-center">
              <Icon size={28} className="mx-auto mb-2 text-green-300" />
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-sm text-white/70">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {[
            { title: 'Génie Logiciel', desc: 'Développement web, mobile, bases de données, architecture logicielle.', color: 'from-blue-500/20' },
            { title: 'Systèmes & Réseaux', desc: 'Administration système, infrastructure réseau, cybersécurité.', color: 'from-purple-500/20' },
            { title: 'Software Engineering', desc: 'DevOps, CI/CD, méthodes agiles, gestion de projets tech.', color: 'from-orange-500/20' },
          ].map((pole) => (
            <div key={pole.title} className={`bg-gradient-to-b ${pole.color} to-white/5 border border-white/20 rounded-xl p-6 text-left`}>
              <h3 className="font-bold text-lg mb-2">{pole.title}</h3>
              <p className="text-white/70 text-sm">{pole.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-white/10 backdrop-blur rounded-2xl p-8 text-left">
          <h2 className="text-2xl font-bold mb-6 text-center">Établissements partenaires</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['IAI Cameroun', 'ISSAM', 'Université SIANTOU', 'ISESTMA'].map((ecole) => (
              <div key={ecole} className="flex items-center gap-2 bg-white/10 rounded-lg p-3">
                <CheckCircle size={16} className="text-green-300 flex-shrink-0" />
                <span className="text-sm font-medium">{ecole}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-white/20 py-8 text-center text-white/60 text-sm">
        <p>© 2025 GreenPath Technology — Yaoundé, Cameroun</p>
        <p className="mt-1">contact@greenpath-tech.cm | +237 6XX XXX XXX</p>
      </footer>
    </div>
  );
}
