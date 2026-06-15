import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  const adminPassword = await bcrypt.hash('Admin@2025!', 12);
  const testPassword = await bcrypt.hash('Test@1234!', 12);

  // Super Admin
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'Admin',
      prenom: 'Super',
      email: 'admin@greenpath-tech.cm',
      telephone: '699000001',
      password: adminPassword,
      role: 'SUPER_ADMIN',
    },
  });

  // Coordinateur
  const coordinateur = await prisma.user.upsert({
    where: { email: 'coordinateur@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'MBARGA',
      prenom: 'Paul',
      email: 'coordinateur@greenpath-tech.cm',
      telephone: '699000002',
      password: adminPassword,
      role: 'COORDINATEUR',
    },
  });

  // Assistant Administratif
  await prisma.user.upsert({
    where: { email: 'admin-assistant@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'ESSOMBA',
      prenom: 'Marie',
      email: 'admin-assistant@greenpath-tech.cm',
      telephone: '699000003',
      password: adminPassword,
      role: 'ASSISTANT_ADMIN',
    },
  });

  // Encadreur Génie Logiciel
  const encadreurGL = await prisma.user.upsert({
    where: { email: 'encadreur.gl@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'NKOLO',
      prenom: 'Eric',
      email: 'encadreur.gl@greenpath-tech.cm',
      telephone: '699000004',
      password: adminPassword,
      role: 'ENCADREUR',
      encadreur: {
        create: { pole: 'GENIE_LOGICIEL', specialite: 'Développement Web & Mobile' },
      },
    },
    include: { encadreur: true },
  });

  // Encadreur Systèmes & Réseaux
  const encadreurSR = await prisma.user.upsert({
    where: { email: 'encadreur.sr@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'TAMBA',
      prenom: 'Jean',
      email: 'encadreur.sr@greenpath-tech.cm',
      telephone: '699000005',
      password: adminPassword,
      role: 'ENCADREUR',
      encadreur: {
        create: { pole: 'SYSTEMES_RESEAUX', specialite: 'Administration Réseau & Cybersécurité' },
      },
    },
    include: { encadreur: true },
  });

  // Encadreur Software Engineering
  const encadreurSE = await prisma.user.upsert({
    where: { email: 'encadreur.se@greenpath-tech.cm' },
    update: {},
    create: {
      nom: 'BELINGA',
      prenom: 'Sophie',
      email: 'encadreur.se@greenpath-tech.cm',
      telephone: '699000006',
      password: adminPassword,
      role: 'ENCADREUR',
      encadreur: {
        create: { pole: 'SOFTWARE_ENGINEERING', specialite: 'DevOps & Méthodes Agiles' },
      },
    },
    include: { encadreur: true },
  });

  // Stagiaires de démonstration
  const stagiairesData = [
    { prenom: 'Alice', nom: 'FOUDA', email: 'alice@iai.cm', tel: '677000001', pole: 'GENIE_LOGICIEL' as const, ecole: 'IAI Cameroun', niveau: 'Licence 3' },
    { prenom: 'Bob', nom: 'NGUELE', email: 'bob@issam.cm', tel: '677000002', pole: 'SYSTEMES_RESEAUX' as const, ecole: 'ISSAM', niveau: 'BTS 2' },
    { prenom: 'Claire', nom: 'MEVA', email: 'claire@siantou.cm', tel: '677000003', pole: 'SOFTWARE_ENGINEERING' as const, ecole: 'Université SIANTOU', niveau: 'Master 1' },
    { prenom: 'David', nom: 'ABOMO', email: 'david@isestma.cm', tel: '677000004', pole: 'GENIE_LOGICIEL' as const, ecole: 'ISESTMA', niveau: 'Licence 2' },
    { prenom: 'Emma', nom: 'ZOGO', email: 'emma@iai.cm', tel: '677000005', pole: 'SYSTEMES_RESEAUX' as const, ecole: 'IAI Cameroun', niveau: 'Licence 3' },
  ];

  for (const s of stagiairesData) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {},
      create: {
        nom: s.nom, prenom: s.prenom, email: s.email,
        telephone: s.tel, password: testPassword, role: 'STAGIAIRE',
        stagiaire: {
          create: {
            pole: s.pole, etablissement: s.ecole, niveau: s.niveau,
            anneeAcademique: '2024-2025', statut: 'ACTIF',
            encadreurId: s.pole === 'GENIE_LOGICIEL' ? encadreurGL.encadreur?.id
              : s.pole === 'SYSTEMES_RESEAUX' ? encadreurSR.encadreur?.id
              : encadreurSE.encadreur?.id,
          }
        }
      },
    });
  }

  // Cours de démonstration par pôle
  const coursData = [
    { titre: 'Introduction au Génie Logiciel', description: 'Fondamentaux du développement logiciel', pole: 'GENIE_LOGICIEL' as const, semaine: 1, encadreurId: encadreurGL.encadreur?.id },
    { titre: 'Git & Contrôle de version', description: 'Maîtriser Git pour le travail en équipe', pole: 'GENIE_LOGICIEL' as const, semaine: 2, encadreurId: encadreurGL.encadreur?.id },
    { titre: 'Développement Web avec React', description: 'Créer des interfaces modernes', pole: 'GENIE_LOGICIEL' as const, semaine: 3, encadreurId: encadreurGL.encadreur?.id },
    { titre: 'Introduction aux Réseaux', description: 'Modèles OSI et TCP/IP', pole: 'SYSTEMES_RESEAUX' as const, semaine: 1, encadreurId: encadreurSR.encadreur?.id },
    { titre: 'Administration Linux', description: 'Commandes essentielles et scripts bash', pole: 'SYSTEMES_RESEAUX' as const, semaine: 2, encadreurId: encadreurSR.encadreur?.id },
    { titre: 'Méthodes Agiles - Scrum', description: 'Gestion de projets en mode agile', pole: 'SOFTWARE_ENGINEERING' as const, semaine: 1, encadreurId: encadreurSE.encadreur?.id },
    { titre: 'CI/CD avec GitHub Actions', description: 'Automatisation du déploiement', pole: 'SOFTWARE_ENGINEERING' as const, semaine: 2, encadreurId: encadreurSE.encadreur?.id },
  ];

  for (const c of coursData) {
    await prisma.cours.create({ data: c });
  }

  // Session 2025
  await prisma.session.upsert({
    where: { id: 'session-2025' },
    update: {},
    create: {
      id: 'session-2025',
      annee: 2025,
      nom: 'Session Juillet – Septembre 2025',
      dateDebut: new Date('2025-07-01'),
      dateFin: new Date('2025-09-30'),
      actif: true,
    },
  });

  console.log('✅ Seed terminé avec succès!');
  console.log('');
  console.log('Comptes de démonstration:');
  console.log('  Super Admin: admin@greenpath-tech.cm / Admin@2025!');
  console.log('  Coordinateur: coordinateur@greenpath-tech.cm / Admin@2025!');
  console.log('  Encadreur GL: encadreur.gl@greenpath-tech.cm / Admin@2025!');
  console.log('  Stagiaire:  alice@iai.cm / Test@1234!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
