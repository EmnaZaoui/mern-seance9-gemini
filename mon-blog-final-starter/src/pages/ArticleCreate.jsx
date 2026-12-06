import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('IA & Securite');
  const [contenu, setContenu] = useState('');
  const [ton, setTon] = useState('Académique');
  const [loadingAI, setLoadingAI] = useState(false);
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();

  const handleGenererIA = async () => {
    if (titre.trim().length < 3) {
      setErreur('Saisissez un titre de 3 caractères minimum.');
      return;
    }
    try {
      setErreur('');
      setLoadingAI(true);
      const res = await api.post('/ai/draft', { titre: titre.trim(), ton });
      setContenu(res.data.brouillon || '');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErreur('');
    try {
      await api.post('/articles', { titre: titre.trim(), categorie, contenu: contenu.trim() });
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Publication refusée. Reconnectez-vous puis réessayez.');
    }
  };

  return (
    <div style={{ maxWidth: '680px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.45rem', fontWeight: 'bold', marginBottom: '14px' }}>Publier un article</h2>
      {erreur && <p role="alert" style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <label>Titre
          <input type="text" placeholder="Sujet / Titre de l'article" required minLength={3} value={titre} onChange={(e) => setTitre(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 5, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </label>
        <label>Catégorie
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 5, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="IA & Securite">IA &amp; Sécurité</option>
            <option value="DevOps">DevOps &amp; Cloud</option>
            <option value="Architecture">Architecture MERN</option>
          </select>
        </label>
        <label>Ton du brouillon
          <select value={ton} onChange={(e) => setTon(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 5, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option>Académique</option><option>Vulgarisation</option><option>Synthétique</option>
          </select>
        </label>
        <button type="button" onClick={handleGenererIA} disabled={loadingAI} style={{ background: '#7c3aed', color: 'white', border: 0, padding: '11px', borderRadius: 7, cursor: loadingAI ? 'wait' : 'pointer', opacity: loadingAI ? .7 : 1 }}>
          {loadingAI ? 'Génération en cours...' : 'Générer un brouillon (Gemini)'}
        </button>
        <label>Contenu de l'article
          <textarea rows={9} placeholder="Contenu de l'article..." required minLength={10} value={contenu} onChange={(e) => setContenu(e.target.value)} style={{ display: 'block', width: '100%', marginTop: 5, padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </label>
        <button type="submit" className="btn-primary">Publier l'article</button>
      </form>
    </div>
  );
}
