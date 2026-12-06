import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/authRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import { protect } from './middleware/authMiddleware.js';
import Article from './models/Article.js';

const app = express();
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',').map((origin) => origin.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origine bloquée par CORS_ORIGINS'));
  }
}));
app.use(express.json({ limit: '1mb' }));

const memoryArticles = [
  {
    id: '1',
    titre: 'Architecture BFF : Proteger sa Cle Gemini cote Express',
    auteur: 'Dr. Abdelweheb GUEDDES',
    categorie: 'IA & Securite',
    contenu: 'Une cle API LLM ne doit jamais figurer dans le code React. Le serveur Express agit comme proxy BFF authentifie par JWT afin d isoler GEMINI_API_KEY dans .env.'
  },
  {
    id: '2',
    titre: 'Deploiement Cloud MERN : Atlas, Render et Vercel',
    auteur: 'Equipe Polytech Sousse',
    categorie: 'DevOps',
    contenu: 'Le passage en production decouple le bundle statique React (Vercel + vercel.json) de l API REST Express (Render + CORS_ORIGINS + /api/health).'
  }
];

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting') : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

app.get('/api/articles', async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const docs = await Article.find().sort({ createdAt: -1 }).lean();
      return res.json(docs.map((doc) => ({ ...doc, id: String(doc._id) })));
    }
    return res.status(200).json(memoryArticles);
  } catch (error) {
    console.error('Articles list error:', error.message);
    return res.status(500).json({ message: 'Erreur lors du chargement des articles.' });
  }
});

app.get('/api/articles/:id', async (req, res) => {
  try {
    let article;
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(req.params.id)) {
      const doc = await Article.findById(req.params.id).lean();
      if (doc) article = { ...doc, id: String(doc._id) };
    } else {
      article = memoryArticles.find((item) => item.id === req.params.id);
    }
    if (!article) return res.status(404).json({ message: 'Article introuvable.' });
    return res.status(200).json(article);
  } catch (error) {
    return res.status(500).json({ message: 'Erreur lors du chargement de l’article.' });
  }
});

app.post('/api/articles', protect, async (req, res) => {
  const { titre, categorie, contenu } = req.body || {};
  if (!titre?.trim() || !contenu?.trim()) return res.status(400).json({ message: 'Titre et contenu requis.' });
  try {
    const data = { titre: titre.trim(), auteur: req.user.name, categorie: categorie || 'MERN', contenu: contenu.trim() };
    if (mongoose.connection.readyState === 1) {
      const created = await Article.create(data);
      return res.status(201).json({ ...created.toObject(), id: String(created._id) });
    }
    const created = { id: String(Date.now()), ...data };
    memoryArticles.unshift(created);
    return res.status(201).json(created);
  } catch (error) {
    console.error('Article create error:', error.message);
    return res.status(500).json({ message: 'Publication impossible.' });
  }
});

app.delete('/api/articles/:id', protect, async (req, res) => {
  try {
    if (mongoose.connection.readyState === 1 && mongoose.isValidObjectId(req.params.id)) {
      const deleted = await Article.findByIdAndDelete(req.params.id);
      if (!deleted) return res.status(404).json({ message: 'Article introuvable.' });
    } else {
      const index = memoryArticles.findIndex((item) => item.id === req.params.id);
      if (index === -1) return res.status(404).json({ message: 'Article introuvable.' });
      memoryArticles.splice(index, 1);
    }
    return res.status(200).json({ message: 'Article supprimé.' });
  } catch (error) {
    return res.status(500).json({ message: 'Suppression impossible.' });
  }
});

app.use((err, req, res, next) => {
  if (err.message === 'Origine bloquée par CORS_ORIGINS') return res.status(403).json({ message: err.message });
  console.error(err);
  return res.status(500).json({ message: 'Erreur interne du serveur.' });
});

async function start() {
  if (process.env.MONGO_URI) {
    try {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('MongoDB Atlas connecté.');
    } catch (error) {
      console.error('Connexion MongoDB impossible:', error.message);
      process.exit(1);
    }
  } else {
    console.log('Mode mémoire : MONGO_URI non configurée (données non persistantes).');
  }
  app.listen(PORT, '0.0.0.0', () => console.log(`API MERN active sur le port ${PORT}`));
}

start();
