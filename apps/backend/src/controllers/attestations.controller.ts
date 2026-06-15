import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import QRCode from 'qrcode';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

const genererNumero = () => {
  const annee = new Date().getFullYear();
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `ATT-${annee}-${random}`;
};

const getPoleLabel = (pole: string) => {
  const labels: Record<string, string> = {
    GENIE_LOGICIEL: 'Génie Logiciel',
    SYSTEMES_RESEAUX: 'Systèmes & Réseaux',
    SOFTWARE_ENGINEERING: 'Software Engineering',
  };
  return labels[pole] || pole;
};

const getMention = (note: number) => {
  if (note >= 16) return 'Très Bien';
  if (note >= 14) return 'Bien';
  if (note >= 12) return 'Assez Bien';
  if (note >= 10) return 'Passable';
  return 'Insuffisant';
};

export const genererAttestation = async (req: AuthRequest, res: Response) => {
  try {
    const stagiaire = await prisma.stagiaire.findUnique({
      where: { id: req.params.stagiaireId },
      include: { user: true, evaluations: { include: { evaluation: true } } }
    });
    if (!stagiaire) return res.status(404).json({ error: 'Stagiaire non trouvé' });

    const existing = await prisma.attestation.findUnique({ where: { stagiaireId: stagiaire.id } });
    if (existing) return res.json(existing);

    const notes = stagiaire.evaluations.filter(e => e.note !== null).map(e => e.note!);
    const noteFinale = notes.length > 0 ? notes.reduce((a, b) => a + b, 0) / notes.length : null;
    const mention = noteFinale ? getMention(noteFinale) : null;

    const numero = genererNumero();
    const verificationUrl = `${process.env.FRONTEND_URL}/verifier/${numero}`;
    const qrCode = await QRCode.toDataURL(verificationUrl);

    const attestation = await prisma.attestation.create({
      data: {
        stagiaireId: stagiaire.id,
        numero,
        dateDebut: stagiaire.dateDebut || new Date('2025-07-01'),
        dateFin: stagiaire.dateFin || new Date('2025-09-30'),
        pole: stagiaire.pole,
        noteFinale,
        mention,
        qrCode,
        signee: true,
      }
    });

    await prisma.stagiaire.update({
      where: { id: stagiaire.id },
      data: { noteFinale, mention, statut: 'DIPLOME' }
    });

    return res.status(201).json(attestation);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erreur génération attestation' });
  }
};

export const getAttestation = async (req: Request, res: Response) => {
  try {
    const attestation = await prisma.attestation.findUnique({
      where: { id: req.params.id },
      include: { stagiaire: { include: { user: true } } }
    });
    if (!attestation) return res.status(404).json({ error: 'Attestation non trouvée' });
    return res.json(attestation);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const downloadPDF = async (req: Request, res: Response) => {
  try {
    const attestation = await prisma.attestation.findUnique({
      where: { id: req.params.id },
      include: { stagiaire: { include: { user: true } } }
    });
    if (!attestation) return res.status(404).json({ error: 'Attestation non trouvée' });

    const { stagiaire } = attestation;
    const poleLabel = getPoleLabel(attestation.pole);

    const html = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Times New Roman', serif; margin: 0; padding: 40px; background: white; }
        .header { text-align: center; border-bottom: 3px solid #2d6a4f; padding-bottom: 20px; margin-bottom: 30px; }
        .logo { font-size: 28px; font-weight: bold; color: #2d6a4f; }
        .subtitle { color: #666; font-size: 14px; }
        .title { font-size: 32px; font-weight: bold; text-align: center; color: #1b4332; margin: 30px 0; text-transform: uppercase; letter-spacing: 3px; }
        .body { font-size: 16px; line-height: 2; text-align: justify; margin: 20px 0; }
        .highlight { font-weight: bold; color: #2d6a4f; font-size: 18px; }
        .info-table { width: 100%; margin: 20px 0; }
        .info-table td { padding: 8px 15px; font-size: 15px; }
        .info-table .label { font-weight: bold; color: #555; width: 40%; }
        .footer { margin-top: 50px; display: flex; justify-content: space-between; align-items: flex-end; }
        .signature { text-align: center; }
        .signature-line { border-top: 2px solid #333; width: 200px; margin: 10px auto 0; }
        .qr { text-align: center; }
        .qr img { width: 100px; height: 100px; }
        .numero { text-align: center; font-size: 12px; color: #888; margin-top: 30px; }
        .border { border: 3px double #2d6a4f; padding: 20px; }
        .mention { display: inline-block; background: #2d6a4f; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
      </style>
    </head>
    <body>
      <div class="border">
        <div class="header">
          <div class="logo">GreenPath Technology</div>
          <div class="subtitle">Service Formation & Stages Académiques</div>
          <div class="subtitle">Yaoundé, Cameroun | contact@greenpath-tech.cm</div>
        </div>

        <div class="title">Attestation de Stage</div>

        <div class="body">
          <p>Le Directeur de GreenPath Technology certifie que :</p>
          <p>M./Mme <span class="highlight">${stagiaire.user.prenom.toUpperCase()} ${stagiaire.user.nom.toUpperCase()}</span>,
          étudiant(e) en <strong>${stagiaire.niveau}</strong> à <strong>${stagiaire.etablissement}</strong>,
          a effectué un stage académique au sein de notre entreprise dans le département :</p>

          <table class="info-table">
            <tr><td class="label">Département :</td><td><strong>${poleLabel}</strong></td></tr>
            <tr><td class="label">Période :</td><td><strong>Du ${new Date(attestation.dateDebut).toLocaleDateString('fr-FR')} au ${new Date(attestation.dateFin).toLocaleDateString('fr-FR')}</strong></td></tr>
            <tr><td class="label">Durée :</td><td><strong>3 mois</strong></td></tr>
            ${attestation.noteFinale ? `<tr><td class="label">Note finale :</td><td><strong>${attestation.noteFinale.toFixed(1)}/20</strong> — <span class="mention">${attestation.mention}</span></td></tr>` : ''}
          </table>

          <p>Ce stage s'est déroulé dans le cadre du <strong>Programme Structuré d'Accueil de Stagiaires Académiques</strong>
          et a permis à l'étudiant(e) de renforcer ses compétences pratiques sur des projets réels.</p>

          <p>Cette attestation est délivrée à l'intéressé(e) pour servir et valoir ce que de droit.</p>
        </div>

        <div class="footer">
          <div class="signature">
            <p>Fait à Yaoundé, le ${new Date(attestation.dateDelivrance).toLocaleDateString('fr-FR')}</p>
            <br><br>
            <div class="signature-line"></div>
            <p><strong>Le Coordinateur du Programme</strong></p>
          </div>
          <div class="qr">
            <img src="${attestation.qrCode}" alt="QR Code vérification">
            <p style="font-size:10px">Scanner pour vérifier</p>
          </div>
        </div>

        <div class="numero">N° ${attestation.numero} | Document officiel — Toute falsification est passible de poursuites</div>
      </div>
    </body>
    </html>`;

    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `inline; filename="attestation-${attestation.numero}.html"`);
    return res.send(html);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Erreur génération PDF' });
  }
};

export const verifierAttestation = async (req: Request, res: Response) => {
  try {
    const attestation = await prisma.attestation.findUnique({
      where: { numero: req.params.numero },
      include: { stagiaire: { include: { user: { omit: { password: true } } } } }
    });
    if (!attestation) return res.status(404).json({ valide: false, message: 'Attestation non trouvée' });
    return res.json({
      valide: true,
      attestation: {
        numero: attestation.numero,
        stagiaire: `${attestation.stagiaire.user.prenom} ${attestation.stagiaire.user.nom}`,
        pole: attestation.pole,
        dateDebut: attestation.dateDebut,
        dateFin: attestation.dateFin,
        dateDelivrance: attestation.dateDelivrance,
        mention: attestation.mention,
      }
    });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};
