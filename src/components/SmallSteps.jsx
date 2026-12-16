import { useEffect, useState } from 'react';
import { ArrowRight, Eye, ListChecks, MessagesSquare, Trash2, Check, History } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { practices } from '../data/practices';

const icons = { notice: Eye, plan: ListChecks, connect: MessagesSquare };
const endpoint = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '') + '/api/practices';

async function request(path = '', options = {}) {
    const response = await fetch(endpoint + path, {
        ...options,
        headers: {
            Authorization: 'Bearer ' + localStorage.getItem('mindpulse_token'),
            ...(options.body && { 'Content-Type': 'application/json' })
        }
    });
    if (!response.ok) throw new Error('Practice request failed');
    if (response.status !== 204) return response.json();
}

const action = 'rounded-xl bg-[#22594f] hover:bg-[#18453d] text-white px-5 py-3 font-semibold text-sm disabled:opacity-60';
const quiet = 'text-sm font-semibold underline underline-offset-4 py-2';

export default function SmallSteps({ latest }) {
    const { i18n } = useTranslation();
    const hi = i18n.language.startsWith('hi');
    const copy = practices[hi ? 'hi' : 'en'];
    const outcomes = hi
        ? { helped: 'बेहतर', same: 'पहले जैसा', harder: 'और मुश्किल' }
        : { helped: 'It helped', same: 'No change', harder: 'It felt harder' };
    const [records, setRecords] = useState(null);
    const [refresh, setRefresh] = useState(0);
    const [unavailable, setUnavailable] = useState(false);
    const [session, setSession] = useState(null);
    const [step, setStep] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(false);
    const [deleting, setDeleting] = useState(null);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        request('', { signal: controller.signal }).then(data => {
            if (!Array.isArray(data)) throw new Error();
            setRecords(data);
            setUnavailable(false);
        }).catch(() => {
            if (!controller.signal.aborted) setUnavailable(true);
        });
        return () => controller.abort();
    }, [refresh]);

    const start = activity => {
        const bytes = crypto.getRandomValues(new Uint8Array(16));
        const id = Array.from(bytes, n => n.toString(16).padStart(2, '0')).join('');
        setSession({ activity, id });
        setStep(0);
        setSaved(false);
        setError(false);
    };

    const persist = async (id, outcome) => {
        setBusy(true);
        setError(false);
        try {
            if (outcome) {
                await request('/' + id, {
                    method: 'PUT', body: JSON.stringify({ activity: session.activity, outcome })
                });
                setSaved(true);
                setSession(null);
            } else {
                await request('/' + id, { method: 'DELETE' });
                setDeleting(null);
                setSaved(false);
            }
            setRefresh(n => n + 1);
        } catch {
            setError(true);
        } finally {
            setBusy(false);
        }
    };

    const current = copy[session?.activity];
    const suggested = latest && (latest.anxietyLevel >= 7 ? 'notice'
        : latest.mood === 'Sad' ? 'connect' : latest.stressLevel >= 7 ? 'plan' : null);
    const recent = records || [];
    return (
        <section id="small-steps" className="mb-7 rounded-3xl border border-border bg-surface overflow-hidden scroll-mt-28">
            <div className="p-5 sm:p-7 bg-gradient-to-br from-[#e1f1eb] via-[#f3f8ee] to-[#fff1db] text-[#173f39]">
                {!current ? <>
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                        <h3 className="font-bold text-[1.35rem] !text-[#173f39]">{hi ? 'आज का एक छोटा कदम' : 'One small step today'}</h3>
                        {saved && <span role="status" className="inline-flex gap-1 items-center text-sm"><Check size={16}/>{hi ? 'सहेजा गया' : 'Feedback saved'}</span>}
                    </div>
                    <p className="text-sm mt-1">{hi ? 'अपनी गति से एक अभ्यास करें। बाद में चाहें तो अनुभव सहेजें।' : 'Pick a short activity. At the end, you can record how it felt.'}</p>
                    <div className="grid md:grid-cols-3 gap-3 mt-5">
                        {Object.entries(copy).map(([key, item]) => {
                            const Icon = icons[key];
                            return <button key={key} onClick={() => start(key)}
                                className="group text-left bg-white/85 hover:bg-white border border-[#22594f]/15 hover:border-[#22594f] rounded-2xl p-4 flex items-center gap-3">
                                <Icon className="shrink-0" size={23}/>
                                <span className="flex-1 text-sm font-bold">{item.name}
                                    <span className="block mt-1 text-xs font-medium">{item.time}{key === suggested && (hi ? ' · पिछले चेक-इन के आधार पर' : ' · Based on your last check-in')}</span>
                                </span>
                                <ArrowRight size={17} className="shrink-0 group-hover:translate-x-1 transition-transform"/>
                            </button>;
                        })}
                    </div>
                </> : <div className="max-w-2xl mx-auto py-2" aria-live="polite">
                    <div className="flex justify-between gap-4 items-center">
                        <strong>{current.name}</strong>
                        <button className={quiet} disabled={busy} onClick={() => { setSession(null); setError(false); }}>{hi ? 'बंद करें' : 'Close'}</button>
                    </div>
                    <div className="flex gap-2 mt-4" aria-hidden="true">
                        {current.steps.map((_, n) => <div key={n} className={'h-1 flex-1 rounded ' + (n <= step ? 'bg-[#22594f]' : 'bg-[#22594f]/15')} />)}
                    </div>
                    {step < current.steps.length ? <>
                        <p className="text-xs font-bold mt-5">{step + 1} / {current.steps.length}</p>
                        <p className="text-lg sm:text-xl my-4 leading-relaxed">{current.steps[step]}</p>
                        <div className="flex gap-5 items-center">
                            <button className={action} onClick={() => setStep(step + 1)}>{step === 2 ? (hi ? 'पूरा करें' : 'Finish') : (hi ? 'आगे' : 'Next')}</button>
                            {step > 0 && <button className={quiet} onClick={() => setStep(step - 1)}>{hi ? 'पीछे' : 'Back'}</button>}
                        </div>
                    </> : <>
                        <p className="text-xl font-semibold mt-6">{hi ? 'अब कैसा लग रहा है?' : 'How did that feel?'}</p>
                        <p className="text-sm my-3">{hi ? 'विकल्प चुनने पर अभ्यास, समय और जवाब सहेजे जाएँगे।' : 'Choose a response to save the activity, time and feedback to your account.'}</p>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(outcomes).map(([key, label]) => <button disabled={busy} className={action} key={key} onClick={() => persist(session.id, key)}>{label}</button>)}
                            <button className={quiet} disabled={busy} onClick={() => { setSession(null); setError(false); }}>{hi ? 'छोड़ें' : 'Skip saving'}</button>
                        </div>
                    </>}
                </div>}
            </div>
            {error && <p role="alert" className="px-5 py-3 text-sm">{hi ? 'बदलाव की पुष्टि नहीं हुई। फिर कोशिश करें।' : 'Could not confirm that change. Please try again.'}</p>}
            {unavailable ? <button className="m-4 underline" onClick={() => setRefresh(n => n + 1)}>{hi ? 'इतिहास फिर लोड करें' : 'History unavailable. Retry'}</button>
            : !session && recent.length > 0 && <details className="px-5 sm:px-7 py-4 text-sm">
                <summary className="cursor-pointer font-semibold"><History size={16} className="inline mx-2"/>{hi ? 'मेरे अनुभव' : 'What helped me'} ({recent.length})</summary>
                <p className="text-xs mt-4 text-text-secondary">{hi ? 'पिछले 30 सहेजे गए अभ्यासों में बेहतर महसूस होने की संख्या' : 'Times you chose “It helped” in up to 30 recent entries'}</p>
                <div className="flex gap-4 flex-wrap py-3">
                    {Object.entries(copy).map(([key, item]) => {
                        const attempts = recent.filter(r => r.activity === key);
                        return attempts.length > 0 && <span key={key}>{item.name} <b>{attempts.filter(r => r.outcome === 'helped').length}/{attempts.length}</b></span>;
                    })}
                </div>
                <div className="max-h-64 overflow-auto">
                    {recent.map(row => <div key={row.session} className="border-t border-border py-3 flex items-center gap-3 flex-wrap">
                        <span className="flex-1 min-w-32">{copy[row.activity]?.name}<small className="block text-text-secondary">{new Date(row.createdAt).toLocaleString(hi ? 'hi-IN' : 'en-IN')}</small></span>
                        <span>{outcomes[row.outcome]}</span>
                        {deleting === row.session ? <>
                            <button disabled={busy} className={quiet} onClick={() => persist(row.session)}>{hi ? 'मिटाएँ' : 'Confirm delete'}</button>
                            <button disabled={busy} className={quiet} onClick={() => setDeleting(null)}>{hi ? 'रद्द करें' : 'Cancel'}</button>
                        </> : <button className="p-2" aria-label={hi ? 'मिटाएँ' : 'Delete entry'} onClick={() => setDeleting(row.session)}><Trash2 size={16}/></button>}
                    </div>)}
                </div>
            </details>}
        </section>
    );
}
