import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

router.post('/draft', protect, async (req, res) => {
  const { titre, ton } = req.body || {};
  if (typeof titre !== 'string' || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caractères minimum).' });
  }
  try {
    const brouillon = await genererBrouillon(titre.trim(), ton || 'Académique');
    return res.status(200).json({ brouillon });
  } catch (error) {
    console.error('Gemini draft error:', error.message);
    return res.status(502).json({ message: 'Erreur lors de la génération Gemini. Vérifiez la clé API et le modèle.' });
  }
});

router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body || {};
  if (typeof contenu !== 'string' || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un résumé (30 caractères minimum).' });
  }
  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    return res.status(200).json(synthese);
  } catch (error) {
    console.error('Gemini summarize error:', error.message);
    return res.status(502).json({ message: 'Erreur lors de la synthèse Gemini. Vérifiez la configuration.' });
  }
});

export default router;
