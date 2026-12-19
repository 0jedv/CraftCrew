import { useCallback, useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api, fileUrl } from '../../api.js';
import { formatDate } from '../../format.js';

export default function MediaTab() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api.get(`/servers/${id}/media`)
      .then((data) => setItems(data.media))
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    setBusy(true);
    setError('');
    try {
      await api.upload(`/servers/${id}/media`, new FormData(form));
      form.reset();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function remove(mediaId) {
    if (!window.confirm('¿Borrar este clip?')) return;
    setError('');
    try {
      await api.del(`/media/${mediaId}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="stack">
      <form onSubmit={upload} className="panel media-form">
        <label className="field grow">
          <span>Título del clip</span>
          <input name="title" required maxLength={120} />
        </label>
        <label className="field grow">
          <span>Archivo (vídeo o imagen)</span>
          <input name="file" type="file" accept="video/*,image/*" required />
        </label>
        <button type="submit" className="btn" disabled={busy}>{busy ? 'Subiendo' : 'Subir clip'}</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="media-grid">
        {items.map((m) => (
          <figure key={m.id} className="media-card">
            {m.mime.startsWith('video/') ? (
              <video src={fileUrl(`/media/${m.id}/file`)} controls preload="metadata" />
            ) : (
              <img src={fileUrl(`/media/${m.id}/file`)} alt={m.title} loading="lazy" />
            )}
            <figcaption>
              <div>
                <span className="media-title">{m.title}</span>
                <span className="muted">{m.uploader} · {formatDate(m.created_at)}</span>
              </div>
              {admin && <button type="button" className="link link--danger" onClick={() => remove(m.id)}>Borrar</button>}
            </figcaption>
          </figure>
        ))}
        {items.length === 0 && <p className="muted empty">Todavía no hay clips. Sube el primero.</p>}
      </div>
    </div>
  );
}
