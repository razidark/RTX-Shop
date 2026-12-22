import express from 'express';
import prisma from '../db.js';
import { verifyToken, requireAdmin } from './auth.js';

const router = express.Router();

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeText(value, maxLength = 160) {
  return String(value ?? '').trim().slice(0, maxLength);
}

function isSafeUrl(value) {
  if (!value) return true;
  if (value.startsWith('/') && !value.startsWith('//')) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// Public: get storefront customization settings
router.get('/settings', async (_req, res) => {
  try {
    let settings = await prisma.storeSettings.findUnique({
      where: { id: 'default' },
    });
    if (!settings) {
      settings = await prisma.storeSettings.create({
        data: { id: 'default' },
      });
    }
    res.json(settings);
  } catch (error) {
    console.error('Error fetching store settings:', error);
    res.status(500).json({ error: 'Erro ao carregar configurações da loja' });
  }
});

// Admin-only: update storefront customization settings
router.put('/settings', verifyToken, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      tagline,
      logoUrl,
      primaryColor,
      accentColor,
      defaultTheme,
      announcementText,
      heroTitle,
      heroSubtitle,
      freeShippingThreshold,
      flatShippingRate,
      pixDiscountPercent,
      contactEmail,
      supportPhone,
      instagramUrl,
    } = req.body || {};

    const cleanPrimary = primaryColor !== undefined ? sanitizeText(primaryColor, 16) : undefined;
    const cleanAccent = accentColor !== undefined ? sanitizeText(accentColor, 16) : undefined;
    const cleanLogoUrl = logoUrl !== undefined ? sanitizeText(logoUrl, 500) : undefined;
    const cleanInstagramUrl = instagramUrl !== undefined ? sanitizeText(instagramUrl, 300) : undefined;
    const cleanEmail = contactEmail !== undefined ? sanitizeText(contactEmail, 120) : undefined;

    if (cleanPrimary !== undefined && !HEX_COLOR_RE.test(cleanPrimary)) {
      return res.status(400).json({ error: 'Cor primária inválida. Use formato hexadecimal (#RRGGBB).' });
    }
    if (cleanAccent !== undefined && !HEX_COLOR_RE.test(cleanAccent)) {
      return res.status(400).json({ error: 'Cor de destaque inválida. Use formato hexadecimal (#RRGGBB).' });
    }
    if (cleanLogoUrl !== undefined && !isSafeUrl(cleanLogoUrl)) {
      return res.status(400).json({ error: 'URL da logo inválida. Use http(s):// ou caminho relativo /.' });
    }
    if (cleanInstagramUrl !== undefined && !isSafeUrl(cleanInstagramUrl)) {
      return res.status(400).json({ error: 'URL do Instagram inválida. Use http(s)://.' });
    }
    if (cleanEmail !== undefined && cleanEmail !== '' && !EMAIL_RE.test(cleanEmail)) {
      return res.status(400).json({ error: 'E-mail de contato inválido.' });
    }

    const data = {
      ...(name !== undefined && { name: sanitizeText(name, 80) || 'RTX Shop' }),
      ...(tagline !== undefined && { tagline: sanitizeText(tagline, 160) }),
      ...(cleanLogoUrl !== undefined && { logoUrl: cleanLogoUrl }),
      ...(cleanPrimary !== undefined && { primaryColor: cleanPrimary }),
      ...(cleanAccent !== undefined && { accentColor: cleanAccent }),
      ...(defaultTheme !== undefined && { defaultTheme: defaultTheme === 'light' ? 'light' : 'dark' }),
      ...(announcementText !== undefined && { announcementText: sanitizeText(announcementText, 240) }),
      ...(heroTitle !== undefined && { heroTitle: sanitizeText(heroTitle, 120) }),
      ...(heroSubtitle !== undefined && { heroSubtitle: sanitizeText(heroSubtitle, 280) }),
      ...(freeShippingThreshold !== undefined && { freeShippingThreshold: Math.max(0, Number(freeShippingThreshold) || 0) }),
      ...(flatShippingRate !== undefined && { flatShippingRate: Math.max(0, Number(flatShippingRate) || 0) }),
      ...(pixDiscountPercent !== undefined && { pixDiscountPercent: Math.min(50, Math.max(0, Math.round(Number(pixDiscountPercent) || 0))) }),
      ...(cleanEmail !== undefined && { contactEmail: cleanEmail }),
      ...(supportPhone !== undefined && { supportPhone: sanitizeText(supportPhone, 40) }),
      ...(cleanInstagramUrl !== undefined && { instagramUrl: cleanInstagramUrl }),
    };

    const updated = await prisma.storeSettings.upsert({
      where: { id: 'default' },
      update: data,
      create: { id: 'default', ...data },
    });

    res.json(updated);
  } catch (error) {
    console.error('Error updating store settings:', error);
    res.status(500).json({ error: 'Erro ao salvar configurações da loja' });
  }
});

export default router;
