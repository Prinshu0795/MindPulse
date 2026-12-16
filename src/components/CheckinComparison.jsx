import { useTranslation } from 'react-i18next';

export default function CheckinComparison({ comparison }) {
    const { i18n } = useTranslation();
    const hi = i18n.language.startsWith('hi');
    if (!comparison) return null;
    const labels = {
        stressLevel: hi ? 'तनाव' : 'Stress',
        anxietyLevel: hi ? 'चिंता' : 'Anxiety',
        sleepQuality: hi ? 'नींद' : 'Sleep quality',
        energyLevel: hi ? 'ऊर्जा' : 'Energy'
    };
    if (comparison.needed) {
        return <div className="mb-6 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
            <progress className="accent-[#22594f] max-w-32" value={14 - comparison.needed} max={14}
                aria-label={hi ? 'चेक-इन' : 'Complete check-ins'} />
            {hi ? 'पिछले 7 चेक-इन की तुलना उससे पहले के 7 से करने के लिए और चेक-इन चाहिए। शेष ' :
                'Complete 14 check-ins to compare two groups of seven. Remaining '}<b>{comparison.needed}</b>
        </div>;
    }
    return <section className="mb-6 bg-surface border border-border rounded-2xl p-5">
        <h3 className="text-lg font-bold">{hi ? 'क्या बदला है?' : 'What changed?'}</h3>
        <p className="text-sm text-text-secondary mb-4">{hi ? 'पहले के 7 और हाल के 7 चेक-इन के औसत, 10 में से' : 'Average scores out of 10, from the previous 7 check-ins to the latest 7.'}</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Object.entries(labels).map(([key, label]) => {
                const { previous, recent, change } = comparison.metrics[key];
                return <div key={key}>
                    <div className="text-sm text-text-secondary">{label}</div>
                    <div className="mt-1 font-semibold tabular-nums">{previous} → {recent} <span className="ml-1 text-sm text-text-secondary">({change > 0 ? '+' : ''}{change})</span></div>
                    <div className="h-1.5 mt-2 rounded-full bg-surface-subtle overflow-hidden"><div className="h-full rounded-full bg-teal-600" style={{ width: recent * 10 + '%' }} /></div>
                </div>;
            })}
        </div>
    </section>;
}
