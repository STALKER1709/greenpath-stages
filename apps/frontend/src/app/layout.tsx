import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: 'GreenPath Stages — Programme de Stages Académiques',
  description: 'Plateforme de gestion des stages académiques en informatique au Cameroun. IAI, ISSAM, SIANTOU, ISESTMA.',
  keywords: 'stages, informatique, Cameroun, e-learning, formation, IAI, ISSAM',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      </body>
    </html>
  );
}
