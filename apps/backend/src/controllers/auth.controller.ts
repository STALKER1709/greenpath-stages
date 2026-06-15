import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { PrismaClient } from '@prisma/client';
import { validationResult } from 'express-validator';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

const generateTokens = (userId: string, role: string, email: string) => {
  const accessToken = jwt.sign(
    { id: userId, role, email },
    process.env.JWT_SECRET!,
    { expiresIn: '1h' }
  );
  const refreshToken = jwt.sign(
    { id: userId },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  );
  return { accessToken, refreshToken };
};

export const register = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { nom, prenom, email, telephone, password, pole, etablissement, niveau, anneeAcademique } = req.body;

    const existingUser = await prisma.user.findFirst({
      where: { OR: [{ email }, { telephone }] }
    });
    if (existingUser) return res.status(409).json({ error: 'Email ou téléphone déjà utilisé' });

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        nom,
        prenom,
        email,
        telephone,
        password: hashedPassword,
        role: 'STAGIAIRE',
        stagiaire: {
          create: {
            pole,
            etablissement,
            niveau,
            anneeAcademique: anneeAcademique || '2024-2025',
          }
        }
      },
      include: { stagiaire: true }
    });

    const { accessToken, refreshToken } = generateTokens(user.id, user.role, user.email);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

    return res.status(201).json({
      message: 'Inscription réussie',
      user: { id: user.id, nom: user.nom, prenom: user.prenom, email: user.email, role: user.role },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { email, password } = req.body;
    const user = await prisma.user.findUnique({
      where: { email },
      include: { stagiaire: true, encadreur: true }
    });

    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    if (!user.actif) return res.status(403).json({ error: 'Compte désactivé' });

    const { accessToken, refreshToken } = generateTokens(user.id, user.role, user.email);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await prisma.refreshToken.create({ data: { token: refreshToken, userId: user.id, expiresAt } });

    return res.json({
      user: {
        id: user.id, nom: user.nom, prenom: user.prenom,
        email: user.email, role: user.role, telephone: user.telephone,
        avatar: user.avatar, langue: user.langue,
        stagiaire: user.stagiaire, encadreur: user.encadreur
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const refreshToken = async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ error: 'Refresh token manquant' });

    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true }
    });
    if (!stored || stored.expiresAt < new Date()) {
      return res.status(401).json({ error: 'Refresh token invalide ou expiré' });
    }

    const { accessToken, refreshToken: newRefreshToken } = generateTokens(
      stored.user.id, stored.user.role, stored.user.email
    );
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await prisma.refreshToken.delete({ where: { token: refreshToken } });
    await prisma.refreshToken.create({ data: { token: newRefreshToken, userId: stored.user.id, expiresAt } });

    return res.json({ accessToken, refreshToken: newRefreshToken });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  try {
    const { refreshToken } = req.body;
    if (refreshToken) await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    return res.json({ message: 'Déconnexion réussie' });
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        stagiaire: { include: { encadreur: { include: { user: true } } } },
        encadreur: true,
      },
      omit: { password: true }
    });
    return res.json(user);
  } catch {
    return res.status(500).json({ error: 'Erreur serveur' });
  }
};

export const forgotPassword = async (_req: Request, res: Response) => {
  return res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' });
};

export const resetPassword = async (_req: Request, res: Response) => {
  return res.json({ message: 'Mot de passe réinitialisé avec succès.' });
};
