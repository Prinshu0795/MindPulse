import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    BarChart3, History, Activity, Info, CheckCircle2, AlertTriangle, ChevronRight, Moon, Zap, BrainCircuit, ClipboardList
} from 'lucide-react';
import {
    Legend, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';

import DASS21 from '../components/assessments/DASS21';
import PHQ9 from '../components/assessments/PHQ9';
import WHO5 from '../components/assessments/WHO5';
import DailyCheckInModal from '../components/DailyCheckInModal';
import CheckinJournal from '../components/CheckinJournal';
import SmallSteps from '../components/SmallSteps';
import CheckinComparison from '../components/CheckinComparison';
import { useTranslation } from 'react-i18next';

// PSS-10 Questions
const pssQuestions = [
    "In the last month, how often have you been upset because of something that happened unexpectedly?",
    "In the last month, how often have you felt that you were unable to control the important things in your life?",
    "In the last month, how often have you felt nervous and 'stressed'?",
    "In the last month, how often have you felt confident about your ability to handle your personal problems?",
    "In the last month, how often have you felt that things were going your way?",
    "In the last month, how often have you found that you could not cope with all the things that you had to do?",
    "In the last month, how often have you been able to control irritations in your life?",
    "In the last month, how often have you felt that you were on top of things?",
    "In the last month, how often have you been angered because of things that were outside of your control?",
    "In the last month, how often have you felt difficulties were piling up so high that you could not overcome them?"
];

// GAD-7 Questions
const gadQuestions = [
    "Feeling nervous, anxious or on edge",
    "Not being able to stop or control worrying",
    "Worrying too much about different things",
    "Trouble relaxing",
    "Being so restless that it is hard to sit still",
    "Becoming easily annoyed or irritable",
    "Feeling afraid as if something awful might happen"
];

const Dashboard = () => {
    const { t } = useTranslation();
    const { user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    useEffect(() => {
        if (location.hash === '#small-steps') document.getElementById('small-steps')?.scrollIntoView();
    }, [location]);
    const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const API_URL = `${BASE_URL.replace(/\/$/, '')}/api`;

    // State for Analytics Data
    const [analytics, setAnalytics] = useState({ checkins: [], mentalAssessments: [], legacyAssessments: [], topTriggers: [] });
    const [loadState, setLoadState] = useState('loading');
    const [saveError, setSaveError] = useState('');

    // Modal states
    const [isDailyCheckInOpen, setIsDailyCheckInOpen] = useState(false);
    const [activeAssessmentModal, setActiveAssessmentModal] = useState(null); // 'PSS-10', 'GAD-7', 'DASS-21', 'PHQ-9', 'WHO-5'

    // Legacy Assessment state (for PSS-10 / GAD-7 inline modal)
    const [legacyStep, setLegacyStep] = useState(0);
    const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
    const [answers, setAnswers] = useState([]);
    const [legacyResult, setLegacyResult] = useState(null);

    const fetchAnalytics = useCallback(async () => {
        if (!user) {
            return;
        }
        try {
            const token = localStorage.getItem('mindpulse_token');
            const response = await fetch(`${API_URL}/analytics/detailed`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok || !data.success) throw new Error('Analytics unavailable');
            setAnalytics(data.data);
            setLoadState('ready');
        } catch {
            setLoadState('failed');
        }
    }, [user, API_URL]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    useEffect(() => {
        if (location.state?.openAssessment) {
            setActiveAssessmentModal(location.state.openAssessment);
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    const handleLegacyAnswer = (val) => {
        const questions = activeAssessmentModal === 'PSS-10' ? pssQuestions : gadQuestions;
        const newAnswers = [...answers, val];
        setAnswers(newAnswers);

        if (currentQuestionIdx < questions.length - 1) {
            setCurrentQuestionIdx(currentQuestionIdx + 1);
        } else {
            let score = 0;
            if (activeAssessmentModal === 'PSS-10') {
                newAnswers.forEach((ans, idx) => {
                    if ([3, 4, 6, 7].includes(idx)) score += (4 - ans);
                    else score += ans;
                });
            } else {
                score = newAnswers.reduce((a, b) => a + b, 0);
            }
            
            let severity = '';
            if (activeAssessmentModal === 'PSS-10') {
                if (score <= 13) severity = 'Low Stress';
                else if (score <= 26) severity = 'Moderate Stress';
                else severity = 'High Perceived Stress';
            } else {
                if (score <= 4) severity = 'Minimal Anxiety';
                else if (score <= 9) severity = 'Mild Anxiety';
                else if (score <= 14) severity = 'Moderate Anxiety';
                else severity = 'Severe Anxiety';
            }
            setLegacyResult({ score, severity });

            // Log legacy tests into mental assessments history for unified tracking
            saveMentalAssessment({
                type: activeAssessmentModal,
                score,
                responses: newAnswers,
                severity
            });

            setLegacyStep(2);
        }
    };

    const saveMentalAssessment = async (data) => {
        try {
            const token = localStorage.getItem('mindpulse_token');
            setSaveError('');
            const response = await fetch(`${API_URL}/assessments/history`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(data)
            });
            if (!response.ok) throw new Error('Assessment save failed');
            await fetchAnalytics();
        } catch {
            setSaveError('Could not save your assessment. Check your connection and sign-in before trying again.');
        }
    };

    const closeLegacyModal = () => {
        setActiveAssessmentModal(null);
        setLegacyStep(0);
        setCurrentQuestionIdx(0);
        setAnswers([]);
        setLegacyResult(null);
    };

    const getInsights = () => {
        let insights = [];
        if (analytics.pythonData?.insights) {
            insights.push(...analytics.pythonData.insights);
        }
        
        const { checkins } = analytics;
        if (checkins && checkins.length >= 2) {
            const latest = checkins[checkins.length - 1];
            const prev = checkins[checkins.length - 2];
            if (latest.stressLevel > prev.stressLevel) {
                insights.push("Your reported stress has increased recently compared to your previous check-in.");
            }
            if (latest.anxietyLevel > prev.anxietyLevel && latest.sleepQuality < prev.sleepQuality) {
                insights.push("Your recent check-ins show higher anxiety alongside lower sleep quality.");
            }
            if (latest.energyLevel > prev.energyLevel) {
                insights.push("You reported more energy than at your previous check-in.");
            }
        }
        
        // Remove duplicates if any
        insights = [...new Set(insights)];
        
        if (insights.length === 0) insights.push("Complete more check-ins to unlock personalized trend insights.");
        return insights;
    };

    const recentCheckins = analytics.checkins.slice(-7);
    const recentAverage = (metric, field) => {
        const reported = analytics.pythonData?.sleep_energy?.[metric];
        return (reported ?? recentCheckins.reduce((sum, row) => sum + row[field], 0) / recentCheckins.length).toFixed(1);
    };

    // Chart Data Formatting
    const trendData = analytics.checkins.map(ci => ({
        date: new Date(ci.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        Stress: ci.stressLevel,
        Anxiety: ci.anxietyLevel,
        Energy: ci.energyLevel,
        Sleep: ci.sleepQuality
    }));

    const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];

    return (
        <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 bg-bg relative transition-colors duration-300">
            {/* Ambient calming glow */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 w-full max-w-5xl h-72 bg-accent/10 blur-3xl rounded-full pointer-events-none -z-10" />

            <div className="max-w-6xl mx-auto relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div>
                        <h2 className="!text-3xl font-extrabold text-text-primary mb-1.5">{t('dashboard.title')}</h2>
                        <p className="text-text-secondary text-sm sm:text-base">{t('dashboard.subtitle')}</p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 md:justify-end">
                        <Link
                            to="/chat"
                            className="flex items-center gap-2 bg-surface text-text-primary border border-border px-4 py-2.5 rounded-2xl font-bold hover:border-accent hover:bg-bg transition-all shadow-sm text-xs sm:text-sm"
                        >
                            <BrainCircuit size={16} className="text-accent" />
                            AI Chat
                        </Link>
                        <Link
                            to="/zenquest"
                            className="flex items-center gap-2 bg-surface text-text-primary border border-border px-4 py-2.5 rounded-2xl font-bold hover:border-accent hover:bg-bg transition-all shadow-sm text-xs sm:text-sm"
                        >
                            <Zap size={16} className="text-amber-500" />
                            ZenQuest
                        </Link>
                        <button
                            onClick={() => {
                                if (!user) { alert('Please login first.'); return; }
                                navigate('/dashboard/analysis');
                            }}
                            className="flex items-center gap-2 bg-surface text-accent border border-border px-4 py-2.5 rounded-2xl font-bold hover:bg-bg transition-all shadow-sm text-xs sm:text-sm"
                        >
                            <BarChart3 size={16} />
                            Full Analysis
                        </button>
                        <button
                            onClick={() => {
                                if (!user) { alert('Please login first.'); return; }
                                setIsDailyCheckInOpen(true);
                            }}
                            className="flex items-center gap-2 bg-accent text-white px-5 py-2.5 rounded-2xl font-bold hover:bg-accent/90 transition-all shadow-md shadow-accent/20 text-xs sm:text-sm active:scale-[0.98]"
                        >
                            <Activity size={16} />
                            {t('dashboard.dailyCheckin')}
                        </button>
                    </div>
                </div>

                <SmallSteps key={user?.id || user?._id || user?.email} latest={analytics.checkins.at(-1)} />
                <CheckinJournal rows={analytics.checkins} onUpdate={(id, notes) => setAnalytics(prev => ({
                    ...prev, checkins: prev.checkins.map(row => row._id === id ? { ...row, notes } : row)
                }))} />
                <CheckinComparison comparison={analytics.pythonData?.comparison} />
                {analytics.pythonError && <p role="status" className="mb-5 text-sm">Detailed analytics are unavailable. Your activities and check-ins still work. <button className="underline" onClick={fetchAnalytics}>Retry</button></p>}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 mb-6">
                    {['PSS-10', 'GAD-7', 'DASS-21', 'PHQ-9', 'WHO-5'].map(test => (
                        <button
                            key={test}
                            onClick={() => setActiveAssessmentModal(test)}
                            className="p-4 bg-surface border border-border hover:border-accent/60 rounded-2xl text-left transition-all flex justify-between items-center group shadow-sm hover:shadow"
                        >
                            <div>
                                <h4 className="font-bold text-text-primary text-sm group-hover:text-accent transition-colors">{test}</h4>
                                <p className="text-[11px] text-text-secondary">{t('dashboard.screening')}</p>
                            </div>
                            <ChevronRight className="text-text-secondary group-hover:text-accent group-hover:translate-x-0.5 transition-all" size={16} />
                        </button>
                    ))}
                </div>
                {saveError && <p role="alert" className="mb-4 text-red-500">{saveError}</p>}
                {loadState === 'loading' ? <p role="status">Loading your check-ins…</p>
                    : loadState === 'failed' ? <p role="alert">Could not load your dashboard. <button className="underline" onClick={fetchAnalytics}>Retry</button></p>
                    : !user || (analytics.checkins.length === 0 && analytics.legacyAssessments.length === 0 && analytics.mentalAssessments.length === 0) ? (
                    <div className="bg-surface rounded-3xl p-10 sm:p-14 border border-border text-center flex flex-col items-center justify-center shadow-sm">
                        <div className="w-16 h-16 bg-bg rounded-2xl flex items-center justify-center text-accent mb-4 border border-border shadow-sm">
                            <Activity size={32} />
                        </div>
                        <h3 className="text-xl font-bold text-text-primary mb-2">{t('dashboard.noDataTitle')}</h3>
                        <p className="text-text-secondary max-w-md mx-auto mb-6 text-sm leading-relaxed">
                            {t('dashboard.noDataDesc')}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                            <div className="lg:col-span-2 bg-surface rounded-xl p-6 border border-border min-w-0">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-lg font-bold text-text-primary flex items-center gap-2">
                                        <History size={20} className="text-text-secondary" />
                                        {t('dashboard.trendsTitle')}
                                    </h3>
                                </div>
                                {trendData.length > 0 ? (
                                    <div className="h-72 w-full min-w-0" style={{ minHeight: '288px', minWidth: 0 }}>
                                        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={280}>
                                            <LineChart data={trendData}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                                                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} />
                                                <YAxis hide domain={[0, 10]} />
                                                <Legend />
                                                <Line type="monotone" dataKey="Energy" stroke="#0d9488" strokeWidth={2} dot={trendData.length === 1} />
                                                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E5E7EB' }} />
                                                <Line type="monotone" dataKey="Stress" stroke="#EF4444" strokeWidth={2} dot={trendData.length === 1} />
                                                <Line type="monotone" dataKey="Anxiety" stroke="#F59E0B" strokeWidth={2} dot={trendData.length === 1} />
                                                <Line type="monotone" dataKey="Sleep" stroke="#4F46E5" strokeWidth={2} dot={trendData.length === 1} />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                ) : (
                                    <div className="h-72 flex items-center justify-center text-text-secondary">{t('dashboard.noTrendData')}</div>
                                )}
                            </div>

                            <div className="bg-surface rounded-xl p-6 border border-border flex flex-col justify-between">
                                <div>
                                    <h3 className="text-lg font-bold text-text-primary mb-4 flex items-center gap-2">
                                        <BrainCircuit size={20} className="text-accent" />
                                        {t('dashboard.insightsTitle')}
                                    </h3>
                                    <div className="space-y-4">
                                        {getInsights().map((insight, i) => (
                                            <div key={i} className="p-4 bg-bg border border-border rounded-lg text-sm text-text-primary">
                                                {insight}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Latest Assessment Scores */}
                        <div className="bg-surface rounded-xl p-6 border border-border mb-6">
                            <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
                                <Activity size={20} className="text-accent" />
                                {t('dashboard.latestScoresTitle')}
                            </h3>
                            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                {['PSS-10', 'GAD-7', 'DASS-21', 'PHQ-9', 'WHO-5'].map(type => {
                                    const latest = analytics.mentalAssessments?.findLast(a => a.type === type)
                                        || (['PSS-10', 'GAD-7'].includes(type) ? [...(analytics.legacyAssessments || [])].reverse().map(l => ({
                                            type: type,
                                            score: type === 'PSS-10' ? l.stress : l.anxiety,
                                            severity: 'Legacy Data'
                                        }))[0] : null);

                                    return (
                                        <div key={type} className="bg-bg p-4 rounded-xl border border-border flex flex-col justify-center items-center text-center">
                                            <div className="text-xs font-bold text-text-secondary uppercase mb-2">{type}</div>
                                            {latest ? (
                                                latest.subScores ? (
                                                    <div className="text-[10px] space-y-0.5">
                                                        <div className="text-accent font-bold">D:{latest.subScores.depression} A:{latest.subScores.anxiety} S:{latest.subScores.stress}</div>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="text-2xl font-bold text-accent">
                                                            {latest.score}{type === 'WHO-5' ? '%' : ''}
                                                        </div>
                                                        <div className="text-[10px] text-text-primary mt-1 leading-tight">{latest.severity}</div>
                                                    </>
                                                )
                                            ) : (
                                                <div className="text-xs text-text-secondary italic">No Data</div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-surface rounded-xl p-6 border border-border">
                                <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
                                    <BarChart3 size={20} className="text-text-secondary" />
                                    {t('dashboard.triggersTitle')}
                                </h3>
                                {((analytics.pythonData?.stress_triggers && analytics.pythonData.stress_triggers.length > 0) ? analytics.pythonData.stress_triggers : (analytics.topTriggers && analytics.topTriggers.length > 0 ? analytics.topTriggers : [])).length > 0 ? (
                                    <div className="space-y-4">
                                        {((analytics.pythonData?.stress_triggers && analytics.pythonData.stress_triggers.length > 0) ? analytics.pythonData.stress_triggers : analytics.topTriggers).slice(0, 5).map((t, i, arr) => {
                                            const max = arr[0].count;
                                            return (
                                                <div key={t.name} className="flex items-center gap-4">
                                                    <span className="w-24 text-sm font-medium text-text-secondary truncate" title={t.name}>{t.name}</span>
                                                    <div className="grow h-2.5 bg-bg rounded-full overflow-hidden border border-border flex items-center">
                                                        <motion.div initial={{ width: 0 }} animate={{ width: `${(t.count / max) * 100}%` }} className="h-full rounded-full" style={{backgroundColor: COLORS[i%COLORS.length]}} />
                                                    </div>
                                                    <span className="text-xs text-text-secondary w-4">{t.count}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-text-secondary">{t('dashboard.noTriggers')}</div>
                                )}
                            </div>

                            <div className="bg-surface rounded-xl p-6 border border-border">
                                <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
                                    <Moon size={20} className="text-indigo-500" />
                                    {t('dashboard.sleepEnergyTitle')}
                                </h3>
                                {analytics.checkins.length > 0 ? (
                                    <div className="space-y-6">
                                        <div className="flex justify-between items-center p-4 bg-bg rounded-lg border border-border">
                                            <span className="text-text-secondary font-medium">{t('dashboard.avgSleep')}</span>
                                            <span className="text-xl font-bold text-indigo-500">
                                                {recentAverage('average_sleep', 'sleepQuality')} / 10
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center p-4 bg-bg rounded-lg border border-border">
                                            <span className="text-text-secondary font-medium">{t('dashboard.avgEnergy')}</span>
                                            <span className="text-xl font-bold text-amber-500 flex items-center gap-2">
                                                <Zap size={16} />
                                                {recentAverage('average_energy', 'energyLevel')} / 10
                                            </span>
                                        </div>
                                        <p className="text-xs text-text-secondary text-center mt-4">
                                            {t('dashboard.sleepDesc')}
                                        </p>
                                    </div>
                                ) : (
                                    <div className="py-8 text-center text-text-secondary">{t('dashboard.noSleepData')}</div>
                                )}
                            </div>
                        </div>

                        <div className="bg-surface rounded-xl p-6 border border-border mt-6 mb-6">
                            <h3 className="text-lg font-bold text-text-primary mb-6 flex items-center gap-2">
                                <ClipboardList size={20} className="text-accent" />
                                {t('dashboard.historyTitle')}
                            </h3>
                            {analytics.mentalAssessments && analytics.mentalAssessments.length > 0 ? (
                                <div className="space-y-4 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                                    {[...analytics.mentalAssessments].reverse().map(ma => (
                                        <div key={ma._id} className="p-4 bg-bg border border-border rounded-lg flex justify-between items-center">
                                            <div>
                                                <h4 className="font-bold text-text-primary">{ma.type}</h4>
                                                <p className="text-xs text-text-secondary mt-1">
                                                    {new Date(ma.completedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                </p>
                                            </div>
                                            <div className="text-right">
                                                {ma.type === 'DASS-21' ? (
                                                    <div className="text-sm font-bold text-accent whitespace-pre-wrap text-right">
                                                        {ma.severity}
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="text-lg font-bold text-accent">
                                                            {ma.score}{ma.type === 'WHO-5' ? '%' : ''}
                                                        </div>
                                                        <div className="text-xs font-medium text-text-primary">{ma.severity}</div>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="py-8 text-center text-text-secondary">{t('dashboard.noHistory')}</div>
                            )}
                        </div>
                    </>
                )}

                {/* Dedicated Wellness Workspaces Quick Cards */}
                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <Link
                        to="/chat"
                        className="bg-surface border border-border rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-accent/40 transition-all shadow-sm hover:shadow-md group block"
                    >
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                                <BrainCircuit size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-accent transition-colors">
                                AI Wellness Chat
                            </h3>
                            <p className="text-text-secondary text-sm leading-relaxed mb-6">
                                Open the distraction-free chat space to talk freely with MindPulse AI in English or हिन्दी with real-time empathetic reflection.
                            </p>
                        </div>
                        <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-bold text-accent">
                            <span>Open Dedicated Chat Space</span>
                            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </Link>

                    <Link
                        to="/zenquest"
                        className="bg-surface border border-border rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:border-accent/40 transition-all shadow-sm hover:shadow-md group block"
                    >
                        <div>
                            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-5 group-hover:scale-105 transition-transform">
                                <Zap size={24} />
                            </div>
                            <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-accent transition-colors">
                                ZenQuest Activities
                            </h3>
                            <p className="text-text-secondary text-sm leading-relaxed mb-6">
                                Calm tactile tension with bubble popping, multi-sensory grounding, and the dissolving Worry Box to reset your nervous system.
                            </p>
                        </div>
                        <div className="pt-4 border-t border-border flex items-center justify-between text-xs font-bold text-accent">
                            <span>Open Zen Grounding Games</span>
                            <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </div>
                    </Link>
                </div>
            </div>

            <AnimatePresence>

                {isDailyCheckInOpen && (
                    <DailyCheckInModal 
                        onPractice={() => {
                            setIsDailyCheckInOpen(false);
                            document.getElementById('small-steps')?.scrollIntoView();
                        }}
                        onClose={() => setIsDailyCheckInOpen(false)} 
                        onComplete={() => {
                            fetchAnalytics();
                        }} 
                    />
                )}

                {activeAssessmentModal === 'DASS-21' && <DASS21 onClose={() => setActiveAssessmentModal(null)} onComplete={saveMentalAssessment} />}
                {activeAssessmentModal === 'PHQ-9' && <PHQ9 onClose={() => setActiveAssessmentModal(null)} onComplete={saveMentalAssessment} />}
                {activeAssessmentModal === 'WHO-5' && <WHO5 onClose={() => setActiveAssessmentModal(null)} onComplete={saveMentalAssessment} />}
                
                {/* Legacy Inline Modal for PSS-10 and GAD-7 */}
                {(activeAssessmentModal === 'PSS-10' || activeAssessmentModal === 'GAD-7') && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={closeLegacyModal} className="absolute inset-0 bg-black/45 backdrop-blur-sm" />
                        <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-lg bg-surface rounded-3xl shadow-2xl overflow-hidden overflow-y-auto max-h-[90vh] border border-border">
                            {legacyStep === 0 && (
                                <div className="p-6 md:p-8">
                                    <div className="flex justify-between items-center mb-6">
                                        <span className="px-3.5 py-1 bg-accent/10 text-accent border border-accent/20 rounded-full text-xs font-bold uppercase tracking-wider">{activeAssessmentModal}</span>
                                        <span className="text-xs font-bold text-text-secondary">{currentQuestionIdx + 1} {t('assessments.of')} {activeAssessmentModal === 'PSS-10' ? pssQuestions.length : gadQuestions.length}</span>
                                    </div>
                                    <h3 className="text-lg sm:text-xl font-bold text-text-primary mb-6 leading-snug">
                                        {activeAssessmentModal === 'PSS-10' ? pssQuestions[currentQuestionIdx] : gadQuestions[currentQuestionIdx]}
                                    </h3>
                                    <div className="space-y-2.5">
                                        {activeAssessmentModal === 'PSS-10' ? (
                                            ['Never', 'Almost Never', 'Sometimes', 'Fairly Often', 'Very Often'].map((label, i) => (
                                                <button key={label} onClick={() => handleLegacyAnswer(i)} className="w-full p-4 rounded-2xl bg-bg border border-border hover:border-accent text-left text-sm font-semibold transition-all text-text-primary hover:bg-surface">{label}</button>
                                            ))
                                        ) : (
                                            ['Not at all', 'Several days', 'Over half the days', 'Nearly every day'].map((label, i) => (
                                                <button key={label} onClick={() => handleLegacyAnswer(i)} className="w-full p-4 rounded-2xl bg-bg border border-border hover:border-accent text-left text-sm font-semibold transition-all text-text-primary hover:bg-surface">{label}</button>
                                            ))
                                        )}
                                    </div>
                                </div>
                            )}
                            {legacyStep === 2 && (
                                <div className="p-6 md:p-8 text-center">
                                    <div className="w-20 h-20 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm"><CheckCircle2 size={40} /></div>
                                    <h3 className="text-2xl font-bold text-text-primary mb-2">{t('dashboard.legacyComplete')}</h3>
                                    <p className="text-text-secondary text-sm mb-5">{t('dashboard.legacyUpdated')}</p>
                                    
                                    {legacyResult && (
                                        <div className="bg-bg rounded-2xl p-4 border border-border mb-6">
                                            <div className="text-xs text-text-secondary font-medium mb-1">{t('assessments.yourScore')}</div>
                                            <div className="text-3xl font-extrabold text-accent mb-1">{legacyResult.score}</div>
                                            <div className="text-xs font-semibold text-text-primary">{legacyResult.severity}</div>
                                        </div>
                                    )}

                                    <p className="text-xs text-text-secondary mb-6 max-w-xs mx-auto leading-relaxed">{t('dashboard.legacyDisclaimer')}</p>
                                    <button onClick={closeLegacyModal} className="w-full py-4 bg-accent text-white rounded-2xl font-bold transition-all hover:bg-accent/90 shadow-md shadow-accent/20 active:scale-[0.98]">{t('dashboard.viewResults')}</button>
                                </div>
                            )}
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Dashboard;
