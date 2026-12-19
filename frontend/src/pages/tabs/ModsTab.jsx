import { useCallback, useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api, fileUrl } from '../../api.js';
import { formatBytes, formatDate } from '../../format.js';

export default function ModsTab() {
  const { id } = useParams();
  const { admin } = useOutletContext();
  const [folder, setFolder] = useState(null);
  const [listing, setListing] = useState({ crumbs: [], folders: [], files: [] });
  const [editingNote, setEditingNote] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const query = folder ? `?folder=${folder}` : '';
    api.get(`/servers/${id}/files${query}`)
      .then(setListing)
      .catch((err) => setError(err.message));
  }, [id, folder]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  function createFolder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    run(async () => {
      await api.post(`/servers/${id}/folders`, {
        name: values.name,
        note: values.note,
        parent_id: folder,
      });
      form.reset();
    });
  }

  function startNote(folderItem) {
    setEditingNote(folderItem.id);
    setNoteDraft(folderItem.note || '');
  }

  async function saveNote(folderId) {
    const ok = await run(() => api.put(`/folders/${folderId}`, { note: noteDraft }));
    if (ok) setEditingNote(null);
  }

  function removeFolder(folderId) {
    if (!window.confirm('¿Borrar la carpeta y todo su contenido?')) return;
    setEditingNote(null);
    run(() => api.del(`/folders/${folderId}`));
  }

  function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.append('folder_id', folder ?? '');
    run(async () => {
      await api.upload(`/servers/${id}/files`, data);
      form.reset();
    });
  }

  function remove(fileId) {
    if (!window.confirm('¿Borrar este archivo?')) return;
    run(() => api.del(`/files/${fileId}`));
  }

  return (
    <div className="stack">
      <div className="crumbs">
        <button type="button" className="crumb" onClick={() => setFolder(null)}>Servidor</button>
        {listing.crumbs.map((crumb) => (
          <span key={crumb.id}>
            <span className="crumb-sep">/</span>
            <button type="button" className="crumb" onClick={() => setFolder(crumb.id)}>{crumb.name}</button>
          </span>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <table className="file-table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Nota</th>
            <th className="right">Tamaño</th>
            <th className="right">Fecha</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {listing.folders.map((f) => (
            <tr key={`dir-${f.id}`} className="dir-row" onClick={() => setFolder(f.id)}>
              <td><span className="file-name">{f.name}/</span></td>
              <td className="muted" onClick={(event) => event.stopPropagation()}>
                {editingNote === f.id ? (
                  <input
                    className="inline-input"
                    value={noteDraft}
                    onChange={(event) => setNoteDraft(event.target.value)}
                    maxLength={500}
                    aria-label={`Nota de ${f.name}`}
                  />
                ) : (f.note || 'Sin nota')}
              </td>
              <td className="right muted" />
              <td className="right muted">{formatDate(f.created_at)}</td>
              <td className="right actions" onClick={(event) => event.stopPropagation()}>
                {admin && (editingNote === f.id ? (
                  <>
                    <button type="button" className="link" onClick={() => saveNote(f.id)} disabled={busy}>Guardar</button>
                    <button type="button" className="link link--danger" onClick={() => setEditingNote(null)}>Cancelar</button>
                  </>
                ) : (
                  <>
                    <button type="button" className="link" onClick={() => startNote(f)}>Editar nota</button>
                    <button type="button" className="link link--danger" onClick={() => removeFolder(f.id)}>Borrar</button>
                  </>
                ))}
              </td>
            </tr>
          ))}
          {listing.files.map((f) => (
            <tr key={f.id}>
              <td><span className="file-name">{f.name}</span><span className="muted uploader">{f.uploader}</span></td>
              <td className="muted">{f.note || 'Sin nota'}</td>
              <td className="right num">{formatBytes(f.size)}</td>
              <td className="right muted">{formatDate(f.created_at)}</td>
              <td className="right actions">
                <a className="link" href={fileUrl(`/files/${f.id}/download`)}>Descargar</a>
                {admin && <button type="button" className="link link--danger" onClick={() => remove(f.id)}>Borrar</button>}
              </td>
            </tr>
          ))}
          {listing.folders.length === 0 && listing.files.length === 0 && (
            <tr><td colSpan={5} className="muted empty">Esta carpeta está vacía.</td></tr>
          )}
        </tbody>
      </table>

      {admin && (
        <div className="tools">
          <form onSubmit={createFolder} className="panel stack">
            <h2 className="section-title">Nueva carpeta</h2>
            <label className="field">
              <span>Nombre</span>
              <input name="name" required maxLength={120} />
            </label>
            <label className="field">
              <span>Nota (opcional)</span>
              <input name="note" maxLength={500} placeholder="Qué hay dentro, cómo instalarlo…" />
            </label>
            <button type="submit" className="btn btn--line btn--sm" disabled={busy}>Crear carpeta</button>
          </form>

          <form onSubmit={upload} className="panel stack">
            <h2 className="section-title">Subir archivo</h2>
            <label className="field">
              <span>Archivo (.jar, .zip, packs .mcpack / .mcaddon / .mrpack, .json…)</span>
              <input name="file" type="file" required />
            </label>
            <label className="field">
              <span>Nota de instalación</span>
              <input name="note" maxLength={500} placeholder="Cliente, servidor, opcional…" />
            </label>
            <button type="submit" className="btn btn--sm" disabled={busy}>{busy ? 'Subiendo' : 'Subir'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
