import { useState } from 'react';
import { useTr, useToast, errText } from '../../../components/admin/AdminUI.jsx';
import { useSiteData } from '../../../context/SiteDataContext.jsx';

// Save / Preview / Publish buttons used by the homepage and business editors.
export default function DraftBar({ draft, validate, previewPath = '/' }) {
  const tr = useTr();
  const toast = useToast();
  const site = useSiteData();
  const [busy, setBusy] = useState('');

  const act = async (what) => {
    if (validate) { const err = validate(); if (err) { toast(err, 'error'); return; } }
    setBusy(what);
    try {
      if (what === 'publish') {
        await draft.publish();
        toast(tr('प्रकाशित हो गया! अब ग्राहकों को नई जानकारी दिखेगी।', 'Published! Customers now see the new content.'));
        site.reload();
      } else {
        await draft.save();
        if (what === 'save') toast(tr('ड्राफ़्ट सेव हो गया। ग्राहकों को अभी पुरानी जानकारी दिखेगी — "प्रकाशित करें" दबाएँ।', 'Draft saved. Customers still see the old content until you press Publish.'));
        if (what === 'preview') window.open(`${previewPath}?preview=1`, '_blank', 'noopener');
      }
    } catch (e) { toast(errText(e, tr), 'error'); }
    finally { setBusy(''); }
  };

  return (
    <div className="admin-savebar">
      {draft.changed
        ? <span className="badge badge-demo" data-testid="draft-state">{tr('अप्रकाशित बदलाव हैं', 'Unpublished changes')}</span>
        : <span className="badge badge-success" data-testid="draft-state">{tr('सब प्रकाशित है', 'All published')}</span>}
      <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => act('save')} data-testid="draft-save">💾 {busy === 'save' ? '…' : tr('सेव करें', 'Save')}</button>
      <button type="button" className="btn btn-ghost" disabled={!!busy} onClick={() => act('preview')}>👁️ {tr('प्रीव्यू', 'Preview')}</button>
      <button type="button" className="btn btn-primary" disabled={!!busy} onClick={() => act('publish')} data-testid="draft-publish">🚀 {busy === 'publish' ? '…' : tr('प्रकाशित करें', 'Publish')}</button>
    </div>
  );
}
