import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BookOpen } from 'lucide-react';

function JournalEntry({ row, hi, onUpdate }) {
    const [draft, setDraft] = useState(null);
    const [saving, setSaving] = useState(false);
    const [failed, setFailed] = useState(false);
    const save = async () => {
        setSaving(true);
        setFailed(false);
        try {
            const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
            const response = await fetch(base + '/api/assessments/checkins/' + row._id + '/note', {
                method: 'PATCH',
                headers: { Authorization: 'Bearer ' + localStorage.getItem('mindpulse_token'), 'Content-Type': 'application/json' },
                body: JSON.stringify({ notes: draft })
            });
            if (!response.ok) throw new Error();
            const { notes } = await response.json();
            onUpdate(row._id, notes);
            setDraft(null);
        } catch {
            setFailed(true);
        } finally {
            setSaving(false);
        }
    };
    return <article className="border-t border-border py-4 text-sm break-words">
        <div className="flex flex-wrap gap-2 items-center justify-between">
            <strong>{new Date(row.createdAt).toLocaleDateString(hi ? 'hi-IN' : 'en-IN', { dateStyle: 'medium' })} · {row.mood}</strong>
            {draft === null && <button className="underline p-1" onClick={() => setDraft(row.notes || '')}>
                {row.notes ? (hi ? 'नोट बदलें' : 'Edit note') : (hi ? 'नोट जोड़ें' : 'Add note')}
            </button>}
        </div>
        <div className="text-text-secondary text-xs my-2">
            {hi ? 'तनाव' : 'Stress'} {row.stressLevel} · {hi ? 'चिंता' : 'Anxiety'} {row.anxietyLevel} · {hi ? 'नींद' : 'Sleep'} {row.sleepQuality} · {hi ? 'ऊर्जा' : 'Energy'} {row.energyLevel}
        </div>
        {row.stressTriggers?.length > 0 && <div className="mb-2 text-text-secondary">{row.stressTriggers.join(' · ')}</div>}
        {draft === null ? <p className="text-sm whitespace-pre-wrap">{row.notes}</p> : <>
            <textarea aria-label={hi ? 'नोट' : 'Journal note'} maxLength={4000} disabled={saving} rows={4}
                className="w-full bg-bg border border-border p-3 rounded-xl" value={draft} onChange={e => setDraft(e.target.value)} />
            <div className="flex gap-4 mt-2 items-center">
                <button className="bg-[#22594f] text-white py-2 px-4 rounded-lg" disabled={saving || draft.length > 4000 || draft === (row.notes || '')} onClick={save}>
                    {draft.trim() ? (hi ? 'सहेजें' : 'Save note') : (hi ? 'नोट हटाएँ' : 'Remove note')}
                </button>
                <button disabled={saving} onClick={() => { setDraft(null); setFailed(false); }}>{hi ? 'रद्द करें' : 'Cancel'}</button>
            </div>
            {failed && <p role="alert">{hi ? 'सहेज नहीं पाए। फिर कोशिश करें।' : 'Could not save your note. Try again.'}</p>}
        </>}
    </article>;
}

export default function CheckinJournal({ rows, onUpdate }) {
    const { i18n } = useTranslation();
    const hi = i18n.language.startsWith('hi');
    const [query, setQuery] = useState('');
    const [limit, setLimit] = useState(7);
    if (!rows.length) return null;
    const matches = rows.filter(row => [row.mood, row.notes, ...(row.stressTriggers || [])]
        .some(value => value?.toLowerCase().includes(query.trim().toLowerCase()))).reverse();
    return <details className="rounded-2xl bg-surface border border-border mb-6 p-5">
        <summary className="cursor-pointer font-bold"><BookOpen size={18} className="inline mx-2"/>{hi ? 'मेरी चेक-इन डायरी' : 'My check-in journal'} ({rows.length})</summary>
        <input type="search" placeholder={hi ? 'मूड, नोट या कारण खोजें' : 'Search by mood, note or trigger'}
            aria-label={hi ? 'डायरी में खोजें' : 'Search journal'} value={query}
            onChange={e => { setQuery(e.target.value); setLimit(7); }} className="w-full my-4 px-4 py-3 rounded-xl border border-border bg-bg text-sm" />
        {matches.slice(0, limit).map(row => <JournalEntry key={row._id} row={row} hi={hi} onUpdate={onUpdate} />)}
        {!matches.length && <p>{hi ? 'कोई परिणाम नहीं मिला।' : 'No matching check-ins.'}</p>}
        {matches.length > limit && <button className="underline" onClick={() => setLimit(limit + 7)}>{hi ? 'और दिखाएँ' : 'Show older check-ins'}</button>}
    </details>;
}
