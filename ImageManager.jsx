import { useState, useEffect, useRef } from 'react';
import { checkPhoto, uploadOriginalPhoto, deletePhotoByUrl, setProductImages } from '../../lib/adminApi.js';
import { useTr, useToast, errText } from './AdminUI.jsx';

// Original product photos. Files are uploaded EXACTLY as chosen from the
// phone gallery (no AI, no cropping, no compression). Shown with object-fit: contain.
export default function ImageManager({ productId, images, onChange }) {
  const tr = useTr();
  const toast = useToast();
  const [pending, setPending] = useState([]); // [{file, url}]
  const [busy, setBusy] = useState(false);
  const addRef = useRef(null);
  const replaceRef = useRef(null);
  const [replaceIndex, setReplaceIndex] = useState(null);

  useEffect(() => () => pending.forEach((p) => URL.revokeObjectURL(p.url)), [pending]);

  const problem = (f) => {
    const p = checkPhoto(f);
    if (p === 'type') return tr(`"${f.name}" — केवल JPG, PNG या WEBP फ़ोटो चलेंगी। (HEIC हो तो फ़ोन कैमरा सेटिंग में JPG चुनें या स्क्रीनशॉट न लें, फ़ोटो को JPG में सेव करें)`, `"${f.name}" — only JPG, PNG or WEBP photos are allowed (HEIC is not supported).`);
    if (p === 'size') return tr(`"${f.name}" 10MB से बड़ी है।`, `"${f.name}" is larger than 10MB.`);
    return null;
  };

  const choose = (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = '';
    const ok = [];
    for (const f of files) { const err = problem(f); if (err) toast(err, 'error'); else ok.push({ file: f, url: URL.createObjectURL(f) }); }
    setPending((p) => [...p, ...ok]);
  };

  const save = async (next, msg) => {
    const saved = await setProductImages(productId, next);
    onChange(saved.images);
    toast(msg);
  };

  const uploadPending = async () => {
    setBusy(true);
    const urls = [];
    try {
      for (const p of pending) urls.push(await uploadOriginalPhoto(`products/${productId}`, p.file));
      await save([...images, ...urls], tr(`${urls.length} फ़ोटो अपलोड हो गई।`, `${urls.length} photo(s) uploaded.`));
      setPending([]);
    } catch (e) {
      // remove files that were uploaded but could not be linked
      await Promise.all(urls.map(deletePhotoByUrl));
      toast(errText(e, tr), 'error');
    } finally { setBusy(false); }
  };

  const remove = async (i) => {
    if (!window.confirm(tr('यह फ़ोटो हटाएँ?', 'Delete this photo?'))) return;
    setBusy(true);
    try {
      const url = images[i];
      await save(images.filter((_, j) => j !== i), tr('फ़ोटो हटा दी गई।', 'Photo deleted.'));
      await deletePhotoByUrl(url);
    } catch (e) { toast(errText(e, tr), 'error'); } finally { setBusy(false); }
  };

  const makeMain = async (i) => {
    setBusy(true);
    try { await save([images[i], ...images.filter((_, j) => j !== i)], tr('मुख्य फ़ोटो बदल दी गई।', 'Main photo changed.')); }
    catch (e) { toast(errText(e, tr), 'error'); } finally { setBusy(false); }
  };

  const startReplace = (i) => { setReplaceIndex(i); replaceRef.current?.click(); };
  const doReplace = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f || replaceIndex === null) return;
    const err = problem(f); if (err) { toast(err, 'error'); return; }
    setBusy(true);
    let newUrl = null;
    try {
      newUrl = await uploadOriginalPhoto(`products/${productId}`, f);
      const old = images[replaceIndex];
      await save(images.map((u, j) => (j === replaceIndex ? newUrl : u)), tr('फ़ोटो बदल दी गई।', 'Photo replaced.'));
      await deletePhotoByUrl(old);
    } catch (e2) { if (newUrl) await deletePhotoByUrl(newUrl); toast(errText(e2, tr), 'error'); }
    finally { setBusy(false); setReplaceIndex(null); }
  };

  return (
    <div className="card stack" data-testid="image-manager">
      <h3>📷 {tr('असली फ़ोटो', 'Original photos')} <small className="muted">({images.length})</small></h3>
      <p className="small muted">{tr('फ़ोन की गैलरी से प्रोडक्ट की असली फ़ोटो चुनें। फ़ोटो बिना बदले (बिना काटे, बिना AI) अपलोड होगी। पहली फ़ोटो मुख्य फ़ोटो होगी।',
        'Choose the original product photos from your phone gallery. They are uploaded unchanged (no cropping, no AI). The first photo is the main photo.')}</p>

      {images.length > 0 && (
        <div className="admin-photos">
          {images.map((url, i) => (
            <figure key={url} className="admin-photo">
              <img src={url} alt={tr(`फ़ोटो ${i + 1}`, `Photo ${i + 1}`)} />
              {i === 0 && <span className="badge admin-photo-main">{tr('मुख्य', 'Main')}</span>}
              <figcaption className="row">
                {i > 0 && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => makeMain(i)}>⭐ {tr('मुख्य बनाएँ', 'Make main')}</button>}
                <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => startReplace(i)}>🔁 {tr('बदलें', 'Replace')}</button>
                <button type="button" className="btn btn-danger btn-sm" disabled={busy} onClick={() => remove(i)}>🗑️ {tr('हटाएँ', 'Delete')}</button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {pending.length > 0 && (
        <div className="stack">
          <strong>{tr('अपलोड से पहले प्रीव्यू', 'Preview before upload')}</strong>
          <div className="admin-photos">
            {pending.map((p, i) => (
              <figure key={p.url} className="admin-photo pending">
                <img src={p.url} alt="" />
                <figcaption className="row">
                  <small className="muted">{(p.file.size / 1024 / 1024).toFixed(2)} MB</small>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => setPending((x) => x.filter((_, j) => j !== i))}>✖ {tr('हटाएँ', 'Remove')}</button>
                </figcaption>
              </figure>
            ))}
          </div>
          <div className="row">
            <button type="button" className="btn btn-primary" disabled={busy} onClick={uploadPending} data-testid="upload-photos">
              {busy ? tr('अपलोड हो रहा है…', 'Uploading…') : `⬆️ ${tr('फ़ोटो अपलोड करें', 'Upload photos')} (${pending.length})`}
            </button>
            <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setPending([])}>{tr('रद्द करें', 'Cancel')}</button>
          </div>
        </div>
      )}

      <input ref={addRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={choose} data-testid="photo-input" />
      <input ref={replaceRef} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={doReplace} data-testid="replace-input" />
      <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => addRef.current?.click()}>➕ {tr('गैलरी से फ़ोटो चुनें', 'Choose photos from gallery')}</button>
      <small className="muted">{tr('JPG / PNG / WEBP, हर फ़ोटो अधिकतम 10MB।', 'JPG / PNG / WEBP, max 10MB each.')}</small>
    </div>
  );
}
