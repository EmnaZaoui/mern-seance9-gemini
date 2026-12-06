import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [article, setArticle] = useState(null);
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/articles/${id}`).then((res) => { if (active) setArticle(res.data); })
      .catch(() => { if (active) setError('Article introuvable ou serveur indisponible.'); });
    return () => { active = false; };
  }, [id]);

  const handleResumer = async () => {
    try {
      setError('');
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de résumer cet article.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet article ?')) return;
    try {
      await api.delete(`/articles/${id}`);
      navigate('/articles');
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible.');
    }
  };

  if (!article) return <p style={{ padding: '30px' }}>{error || 'Chargement...'}</p>;

  return (
    <article style={{ background: 'white', padding: '28px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <span className="badge">{article.categorie}</span>
        {user && <button onClick={handleDelete} style={{ background: '#fee2e2', color: '#b91c1c', border: 'none', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>Supprimer (JWT)</button>}
      </div>
      <h1 style={{ fontSize: '1.8rem', margin: '12px 0 8px' }}>{article.titre}</h1>
      <p style={{ color: '#64748b', marginBottom: '20px' }}>Par <strong>{article.auteur}</strong></p>
      {error && <p role="alert" style={{ color: '#b91c1c', padding: 10 }}>{error}</p>}
      <section style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 16, borderRadius: 10, marginBottom: 22 }}>
        <h3 style={{ margin: '0 0 10px' }}>Synthèse express par Gemini</h3>
        <button type="button" onClick={handleResumer} disabled={loadingAI} className="btn-primary">
          {loadingAI ? 'Analyse en cours...' : 'Résumer en 3 points clés'}
        </button>
        {synthese && <div style={{ marginTop: 12 }}>
          <ul>{synthese.points.map((pt, i) => <li key={i} style={{ marginBottom: 6 }}>{pt}</li>)}</ul>
          <p style={{ fontWeight: 600, marginTop: 10 }}>Temps de lecture estimé : {synthese.tempsLecture} min</p>
        </div>}
      </section>
      <p style={{ lineHeight: 1.7, whiteSpace: 'pre-line' }}>{article.contenu}</p>
      <div style={{ marginTop: '24px' }}><Link to="/articles">&larr; Retour au catalogue</Link></div>
    </article>
  );
}
