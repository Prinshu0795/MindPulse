import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ArrowRight, Leaf, MessageCircle, Activity, ClipboardList, ChartNoAxesCombined, BookOpen, HeartHandshake } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import homeHeroImage from '../assets/MindpulseHomePage.jpg';

const Home = () => {
    const { user, openAuth } = useAuth();
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const hi = i18n.language.startsWith('hi');

    // Interactive sample states for homepage preview
    const [activeFaq, setActiveFaq] = useState(null);
    const [poppedBubbles, setPoppedBubbles] = useState([false, false, false, false, false, false, false, false]);

    const destinations = [
        ['/assessments', ClipboardList, t('navbar.assessments'), hi ? 'अपनी मनोदशा समझें' : 'Explore mood and stress questionnaires'],
        ['/dashboard', ChartNoAxesCombined, t('navbar.dashboard'), hi ? 'अपनी प्रगति देखें' : 'See patterns in your check-ins'],
        ['/resources', BookOpen, t('navbar.resources'), hi ? 'स्वयं की देखभाल' : 'Find practical self-care guides'],
        ['/experts', HeartHandshake, t('navbar.experts'), hi ? 'विशेषज्ञों की जानकारी' : 'Explore professional support options']
    ];

    const toggleBubble = (index) => {
        setPoppedBubbles(prev => {
            const next = [...prev];
            next[index] = !next[index];
            return next;
        });
    };

    const resetBubbles = () => {
        setPoppedBubbles([false, false, false, false, false, false, false, false]);
    };

    const assessmentsList = [
        {
            id: 'PSS-10',
            name: 'PSS-10',
            title: 'Perceived Stress Scale',
            measure: 'Perceived Stress & Control',
            questions: 10,
            time: '3-5 min',
            badge: 'Stress Baseline'
        },
        {
            id: 'GAD-7',
            name: 'GAD-7',
            title: 'Generalized Anxiety Disorder',
            measure: 'Anxiety Symptom Severity',
            questions: 7,
            time: '2-4 min',
            badge: 'Anxiety Screening'
        },
        {
            id: 'DASS-21',
            name: 'DASS-21',
            title: 'Depression Anxiety Stress Scale',
            measure: 'Multi-Axis Negative Affect',
            questions: 21,
            time: '5-10 min',
            badge: 'Comprehensive'
        },
        {
            id: 'PHQ-9',
            name: 'PHQ-9',
            title: 'Patient Health Questionnaire',
            measure: 'Depressive Mood Markers',
            questions: 9,
            time: '3-5 min',
            badge: 'Mood Tracking'
        },
        {
            id: 'WHO-5',
            name: 'WHO-5',
            title: 'Well-Being Index',
            measure: 'Overall Psychological Well-Being',
            questions: 5,
            time: '1-2 min',
            badge: 'Well-being'
        }
    ];

    const homeFaqs = [
        {
            q: "What makes MindPulse different from generic mood trackers?",
            a: "MindPulse combines daily check-ins with gold-standard clinical screening instruments (PSS-10, GAD-7, DASS-21, PHQ-9, WHO-5) and an empathetic Groq-powered AI companion. Longitudinal trends and stress trigger correlations help you understand the root causes of distress."
        },
        {
            q: "Where can I review my check-ins?",
            a: "Sign in and open your dashboard to review recent entries and see trends over time."
        },
        {
            q: "How does the AI wellness companion work?",
            a: "AI Chat uses Groq to respond to your messages. You can ask for reflection prompts or coping ideas. Avoid sharing identifying details."
        },
        {
            q: "Can MindPulse replace professional medical evaluation?",
            a: "No. MindPulse is a self-care, psycho-educational, and wellness tracking platform. It is not a substitute for clinical diagnosis, psychiatric care, or emergency medical treatment. In crises, please consult healthcare providers or emergency helplines immediately."
        }
    ];

    return (
        <div className="min-h-screen bg-bg text-text-primary transition-colors duration-300 relative overflow-hidden">
            <SEO 
                title="MindPulse | Calm, Clinically-Inspired Everyday Mental Wellness"
                description="MindPulse is a personal mental wellness platform inspired by Wysa for tracking stress, anxiety, mood, and sleep through validated clinical screenings, empathetic AI support, and calming grounding exercises."
                canonical="/"
                schema={{
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    "name": "MindPulse",
                    "url": "https://mindpulseco.in/"
                }}
            />

            <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-24 lg:pt-36 pb-10 lg:pb-20 grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
                <div>
                    <p className="flex items-center gap-2 text-sm font-bold text-[var(--nav-ink)] mb-4">
                        <Leaf size={18}/>{hi ? 'रोज़ का मानसिक स्वास्थ्य' : 'Daily mental wellness'}
                    </p>
                    <h1 className="text-[clamp(min(10.6vw,2.6rem),5.6vw,5rem)] font-extrabold tracking-tight leading-[1.12]">
                        {hi ? 'आज आप' : 'How are you'}<br/>
                        <span className="text-[var(--nav-ink)]">{hi ? 'कैसा महसूस कर रहे हैं?' : 'feeling today?'}</span>
                    </h1>
                    <p className="text-text-secondary text-base sm:text-lg leading-relaxed max-w-lg mt-5">
                        {hi ? 'अपना मूड दर्ज करें, तनाव के पैटर्न समझें या कुछ देर सुकून से साँस लें।' : 'Check in with your mood, spot patterns in your stress, or take a quiet moment to breathe.'}
                    </p>
                    <div className="mt-7 grid sm:flex gap-3">
                        <Link className="nav-cta min-h-12" to="/checkin"><Activity size={19}/>{hi ? 'चेक-इन करें' : 'Start a check-in'}</Link>
                        <Link className="nav-item bg-surface border border-border rounded-xl inline-flex items-center justify-center gap-2 text-sm font-bold px-5 min-h-12" to="/zenquest">
                            {hi ? 'शांत होने का अभ्यास करें' : 'Try a calming activity'} <ArrowRight size={17}/>
                        </Link>
                    </div>
                </div>
                <div className="relative">
                    <img className="w-full h-48 sm:h-80 lg:h-[430px] rounded-[2rem] object-cover" src={homeHeroImage} alt="" fetchPriority="high"/>
                    <Link to="/chat" className="absolute bottom-4 inset-x-4 flex items-center gap-3 p-3 sm:p-4 bg-surface rounded-2xl shadow-lg group">
                        <span className="rounded-xl bg-[#22594f] text-white p-3"><MessageCircle size={21}/></span>
                        <span className="font-bold text-sm sm:text-base">{hi ? 'एआई से बात करें' : 'Talk to the AI companion'}</span>
                        <ArrowRight className="ml-auto group-hover:translate-x-1 transition-transform" size={19}/>
                    </Link>
                </div>
            </section>
            <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-12">
                <h2 className="font-bold text-2xl mb-5">{hi ? 'और विकल्प' : 'Explore MindPulse'}</h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {destinations.map(([path, Icon, label, description]) => (
                        <Link key={path} to={path} className="group p-5 bg-surface border border-border hover:border-accent rounded-2xl transition-colors">
                            <div className="flex items-center gap-3 font-bold"><Icon className="text-[var(--nav-ink)]" size={21}/>{label}<ArrowRight className="ml-auto opacity-50 group-hover:opacity-100" size={17}/></div>
                            <p className="text-sm text-text-secondary mt-2">{description}</p>
                        </Link>
                    ))}
                </div>
            </section>

            {/* ========================================================= */}
            {/* SECTION D: CLINICAL ASSESSMENTS SHOWCASE                  */}
            {/* ========================================================= */}
            <section className="py-20 px-4 sm:px-6 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
                    <div className="space-y-3">
                        <span className="px-3.5 py-1 rounded-full bg-accent/10 text-accent font-bold text-xs uppercase tracking-wider">
                            Gold Standard Scales
                        </span>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-text-primary tracking-tight">
                            Standardized Mental Wellness Screenings
                        </h2>
                        <p className="text-text-secondary text-base max-w-2xl">
                            Each assessment is based on peer-reviewed clinical research to help you gain objective awareness of your well-being.
                        </p>
                    </div>
                    <Link
                        to="/assessments"
                        className="inline-flex items-center text-accent font-bold text-sm hover:underline shrink-0"
                    >
                        View All Screenings
                    </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {assessmentsList.map(item => (
                        <div 
                            key={item.id}
                            className="bg-surface border border-border rounded-3xl p-6 flex flex-col justify-between hover:border-accent/50 transition-all duration-300 shadow-sm"
                        >
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <span className="text-xl font-extrabold text-text-primary">{item.name}</span>
                                    <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider">
                                        {item.badge}
                                    </span>
                                </div>
                                <h4 className="font-semibold text-text-primary text-base mb-2">
                                    {item.title}
                                </h4>
                                <p className="text-xs text-text-secondary mb-6">
                                    Measures: <span className="text-text-primary font-medium">{item.measure}</span>
                                </p>

                                <div className="grid grid-cols-2 gap-3 mb-6 p-3 bg-bg rounded-xl border border-border text-xs text-text-secondary text-center">
                                    <div>
                                        <span>{item.questions} Questions</span>
                                    </div>
                                    <div>
                                        <span>{item.time}</span>
                                    </div>
                                </div>
                            </div>

                            <button
                                aria-label={'Take ' + item.id + ' assessment'}
                                onClick={() => {
                                    navigate('/dashboard?assessment=' + item.id);
                                    if (!user) openAuth();
                                }}
                                className="w-full py-3 px-4 rounded-xl bg-bg border border-border hover:border-accent text-text-primary font-semibold text-sm transition-all hover:bg-surface flex items-center justify-center"
                            >
                                <span>Take Assessment</span>
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* ========================================================= */}
            {/* SECTION E: INTERACTIVE GROUNDING PREVIEW                  */}
            {/* ========================================================= */}
            <section className="py-20 px-4 sm:px-6 bg-surface/60 border-y border-border/80">
                <div className="max-w-5xl mx-auto">
                    <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
                        <span className="px-3.5 py-1 rounded-full bg-accent/10 text-accent font-bold text-xs uppercase tracking-wider">
                            Instant Stress Relief
                        </span>
                        <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
                            Experience Tactile Grounding Right Now
                        </h2>
                        <p className="text-text-secondary text-sm sm:text-base">
                            Tense or feeling jittery? Click these satisfying bubbles to redirect nervous energy and center your mind in seconds.
                        </p>
                    </div>

                    <div className="bg-surface border border-border rounded-3xl p-8 max-w-xl mx-auto text-center shadow-lg shadow-accent/5">
                        <div className="flex items-center justify-between mb-8 pb-4 border-b border-border">
                            <div className="text-sm font-bold text-text-primary">
                                <span>ZenQuest Bubble Pop</span>
                            </div>
                            <button
                                onClick={resetBubbles}
                                className="text-xs text-accent font-semibold hover:underline"
                            >
                                Reset All
                            </button>
                        </div>

                        <div className="grid grid-cols-4 gap-4 max-w-xs mx-auto py-4">
                            {poppedBubbles.map((isPopped, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => toggleBubble(idx)}
                                    className={`w-14 h-14 rounded-full mx-auto transition-all duration-200 flex items-center justify-center font-bold text-xs ${
                                        isPopped
                                            ? 'bg-bg border border-border text-text-secondary/40 scale-90 shadow-inner'
                                            : 'bg-accent/15 border-2 border-accent text-accent hover:bg-accent/25 hover:scale-105 active:scale-95 shadow-md shadow-accent/10'
                                    }`}
                                    aria-label={`Calm bubble ${idx + 1}`}
                                >
                                    {isPopped ? '✓' : '•'}
                                </button>
                            ))}
                        </div>

                        <p className="text-xs text-text-secondary mt-6 font-medium">
                            Part of MindPulse's ZenQuest toolkit, including 5-4-3-2-1 Sensory grounding and the dissolving Worry Box.
                        </p>
                    </div>
                </div>
            </section>

            {/* ========================================================= */}
            {/* SECTION F: PRIVACY & TRUST (NO FAKE CLAIMS)               */}
            {/* ========================================================= */}
            <section className="py-20 px-4 sm:px-6 max-w-5xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    <div className="bg-surface border border-border rounded-3xl p-7 text-center">
                        <h3 className="font-bold text-text-primary text-base mb-2">Your privacy</h3>
                        <p className="text-text-secondary text-sm leading-relaxed">
                            <Link to="/privacy-policy" className="underline">Read how MindPulse handles your information.</Link>
                        </p>
                    </div>

                    <div className="bg-surface border border-border rounded-3xl p-7 text-center">
                        <h3 className="font-bold text-text-primary text-base mb-2">Evidence-Based Framework</h3>
                        <p className="text-text-secondary text-sm leading-relaxed">
                            Built upon validated clinical scales (PSS-10, GAD-7, DASS-21, PHQ-9, WHO-5) with standard scoring.
                        </p>
                    </div>

                    <div className="bg-surface border border-border rounded-3xl p-7 text-center">
                        <h3 className="font-bold text-text-primary text-base mb-2">Clear Medical Disclaimer</h3>
                        <p className="text-text-secondary text-sm leading-relaxed">
                            Transparent self-care tracking that respects boundaries and directs acute distress to real professionals.
                        </p>
                    </div>

                </div>
            </section>

            {/* ========================================================= */}
            {/* SECTION G: FREQUENTLY ASKED QUESTIONS                     */}
            {/* ========================================================= */}
            <section className="py-16 px-4 sm:px-6 max-w-4xl mx-auto">
                <div className="text-center mb-12 space-y-3">
                    <span className="px-3.5 py-1 rounded-full bg-accent/10 text-accent font-bold text-xs uppercase tracking-wider">
                        Common Questions
                    </span>
                    <h2 className="text-3xl font-extrabold text-text-primary tracking-tight">
                        Frequently Asked Questions
                    </h2>
                </div>

                <div className="space-y-4">
                    {homeFaqs.map((faq, idx) => {
                        const isOpen = activeFaq === idx;
                        return (
                            <div 
                                key={idx}
                                className="bg-surface border border-border rounded-2xl overflow-hidden transition-all duration-200"
                            >
                                <button
                                    type="button"
                                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                                    className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-text-primary hover:text-accent transition-colors"
                                    aria-expanded={isOpen}
                                >
                                    <span className="text-base sm:text-lg">{faq.q}</span>
                                    <ChevronDown 
                                        size={20} 
                                        className={`shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-accent' : 'text-text-secondary'}`} 
                                    />
                                </button>
                                <AnimatePresence>
                                    {isOpen && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.25 }}
                                        >
                                            <div className="px-5 pb-5 pt-1 text-sm sm:text-base text-text-secondary leading-relaxed border-t border-border/50">
                                                {faq.a}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>

                <div className="text-center mt-8">
                    <Link to="/faq" className="inline-flex items-center text-accent text-sm font-bold hover:underline">
                        <span>Read all frequently asked questions</span>
                    </Link>
                </div>
            </section>

            {/* ========================================================= */}
            {/* SECTION H: BOTTOM CALL TO ACTION BANNER                   */}
            {/* ========================================================= */}
            <section className="py-20 px-4 sm:px-6 max-w-6xl mx-auto">
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent via-accent to-amber-800 text-white p-8 sm:p-12 md:p-16 text-center shadow-xl shadow-accent/20">
                    <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full blur-2xl pointer-events-none" />
                    <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                        <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/20 text-white text-xs font-semibold backdrop-blur-sm">
                            <span>Start Your Daily Practice</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                            Take Your First Breath Towards Inner Peace
                        </h2>
                        <p className="text-white/85 text-base sm:text-lg leading-relaxed">
                            Use your dashboard to review past check-ins and see how your mood changes over time.
                        </p>
                        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                onClick={() => user ? navigate('/dashboard') : openAuth('register')}
                                className="w-full sm:w-auto inline-flex items-center justify-center bg-white text-accent px-8 py-4 rounded-2xl font-bold transition-all hover:bg-white/95 shadow-lg active:scale-[0.98] text-base"
                            >
                                {user ? t('navbar.dashboard') : t('navbar.getStarted')}
                            </button>
                            <Link
                                to="/about"
                                className="w-full sm:w-auto inline-flex items-center justify-center bg-white/10 hover:bg-white/20 text-white border border-white/25 px-8 py-4 rounded-2xl font-semibold transition-all text-base"
                            >
                                <span>Learn More About Us</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default Home;
