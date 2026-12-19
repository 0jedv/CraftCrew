import { useCallback, useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api, fileUrl } from '../../api.js';
import { formatDate } from '../../format.js';
import { useI18n } from '../../i18n.jsx';

function driveFolderId(url) {
  const match = url.match(/drive\.google\.com\/(?:drive\/)?folders\/([a-zA-Z0-9_-]+)/)
    || url.match(/drive\.google\.com\/.*[?&]id=([a-zA-Z0-9_-]+)/);
  return match ? match[1] : null;
}

export default function MediaTab() {
  const { id } = useParams();
  const { admin, server, reload } = useOutletContext();
  const { t, lang } = useI18n();
  const mediaUrl = server.media_url || '';
  const driveId = mediaUrl ? driveFolderId(mediaUrl) : null;

  const [items, setItems] = useState([]);
  const [linkDraft, setLinkDraft] = useState(mediaUrl);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLinkDraft(mediaUrl);
  }, [mediaUrl]);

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
    if (!window.confirm(t('media.confirmDelete'))) return;
    setError('');
    try {
      await api.del(`/media/${mediaId}`);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveLink(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.put(`/servers/${id}/media-link`, { url: linkDraft.trim() });
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function clearLink() {
    if (!window.confirm(t('media.confirmRemoveLink'))) return;
    setBusy(true);
    setError('');
    try {
      await api.put(`/servers/${id}/media-link`, { url: '' });
      reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack">
      {error && <p className="error">{error}</p>}

      {mediaUrl && (
        <div className="panel stack">
          <div className="drive-head">
            <div>
              <h2 className="section-title">{t('media.driveTitle')}</h2>
              <p className="muted">{t('media.driveText')}</p>
            </div>
            <a className="btn btn--sm" href={mediaUrl} target="_blank" rel="noopener noreferrer">
              {t('media.openFolder')}
            </a>
          </div>
          {driveId ? (
            <iframe
              className="drive-frame"
              src={`https://drive.google.com/embeddedfolderview?id=${driveId}#grid`}
              title={t('media.embedTitle')}
              loading="lazy"
            />
          ) : (
            <p className="muted">{t('media.otherLink')}</p>
          )}
          <p className="muted note">{t('media.permissionsNote')}</p>
        </div>
      )}

      {admin && (
        <form onSubmit={saveLink} className="panel stack">
          <h2 className="section-title">{mediaUrl ? t('media.changeLink') : t('media.linkTitle')}</h2>
          {!mediaUrl && <p className="muted">{t('media.linkHelp')}</p>}
          <label className="field">
            <span>{t('media.linkLabel')}</span>
            <input
              type="url"
              value={linkDraft}
              onChange={(event) => setLinkDraft(event.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              required
              maxLength={500}
            />
          </label>
          <div className="row-actions">
            <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? t('media.saving') : t('media.saveLink')}</button>
            {mediaUrl && (
              <button type="button" className="btn btn--line btn--sm" onClick={clearLink} disabled={busy}>
                {t('media.removeLink')}
              </button>
            )}
          </div>
        </form>
      )}

      {!mediaUrl && (
        <>
          <form onSubmit={upload} className="panel media-form">
            <label className="field grow">
              <span>{t('media.clipTitle')}</span>
              <input name="title" required maxLength={120} />
            </label>
            <label className="field grow">
              <span>{t('media.fileLabel')}</span>
              <input name="file" type="file" accept="video/*,image/*" required />
            </label>
            <button type="submit" className="btn" disabled={busy}>{busy ? t('media.uploading') : t('media.upload')}</button>
          </form>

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
                    <span className="muted">{m.uploader}, {formatDate(m.created_at, lang)}</span>
                  </div>
                  {admin && <button type="button" className="link link--danger" onClick={() => remove(m.id)}>{t('mods.delete')}</button>}
                </figcaption>
              </figure>
            ))}
            {items.length === 0 && <p className="muted empty">{t('media.empty')}</p>}
          </div>
        </>
      )}
    </div>
  );
}
