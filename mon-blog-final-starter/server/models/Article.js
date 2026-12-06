import mongoose from 'mongoose';

const articleSchema = new mongoose.Schema({
  titre: { type: String, required: true, trim: true },
  auteur: { type: String, required: true },
  categorie: { type: String, default: 'MERN' },
  contenu: { type: String, required: true }
}, { timestamps: true });

export default mongoose.models.Article || mongoose.model('Article', articleSchema);
