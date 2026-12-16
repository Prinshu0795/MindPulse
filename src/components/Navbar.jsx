import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    Activity, ArrowRight, BookOpen, ChartNoAxesCombined, Check, ChevronDown, ChevronRight,
    CircleHelp, ClipboardList, Globe, HeartHandshake, House, Info, LayoutDashboard,
    Leaf, LogOut, Mail, Menu, MessageCircle, Newspaper, X
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ThemeToggle from './ThemeToggle';
import Modal from './Modal';

function Destinations({ items, close }) {
    return items.map(([path, label, Icon]) => (
        <NavLink key={path} to={path} end={path !== '/blog'} onClick={close}
            className="nav-item flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-semibold">
            <Icon size={18} aria-hidden="true" />{label}
            <ChevronRight className="ml-auto opacity-50" size={15} aria-hidden="true" />
        </NavLink>
    ));
}

export default function Navbar() {
    const { user, logout, openAuth, loading } = useAuth();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const hi = i18n.language.startsWith('hi');
    const [open, setOpen] = useState(null);
    const header = useRef(null);
    const close = () => setOpen(null);
    const toggle = id => setOpen(current => current === id ? null : id);
    const signOut = () => { close(); logout(); navigate('/', { replace: true }); };

    useEffect(() => {
        document.documentElement.lang = hi ? 'hi' : 'en';
    }, [hi]);

    useEffect(() => {
        if (!open) return;
        const outside = event => {
            if (!header.current?.contains(event.target)) setOpen(null);
        };
        const escape = event => {
            if (event.key === 'Escape' && open !== 'mobile') {
                header.current?.querySelector('[aria-expanded="true"]')?.focus();
                setOpen(null);
            }
        };
        const desktop = window.matchMedia('(min-width: 1024px)');
        const resize = () => setOpen(null);
        desktop.addEventListener('change', resize);
        document.addEventListener('pointerdown', outside);
        document.addEventListener('focusin', outside);
        document.addEventListener('keydown', escape);
        return () => {
            desktop.removeEventListener('change', resize);
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('focusin', outside);
            document.removeEventListener('keydown', escape);
        };
    }, [open]);

    const home = ['/', t('navbar.home'), House];
    const dashboard = ['/dashboard', t('navbar.dashboard'), LayoutDashboard];
    const report = ['/dashboard/analysis', hi ? 'पूरी रिपोर्ट' : 'Full report', ChartNoAxesCombined];
    const tools = [
        ['/checkin', hi ? 'चेक-इन' : 'Check-in', Activity],
        ['/chat', hi ? 'एआई चैट' : 'AI Chat', MessageCircle],
        ['/assessments', t('navbar.assessments'), ClipboardList]
    ];
    const primary = [user ? dashboard : home, ...tools];
    const explore = [
        ['/zenquest', 'ZenQuest', Leaf],
        ['/resources', t('navbar.resources'), BookOpen],
        ['/blog', t('navbar.blog'), Newspaper],
        ['/experts', t('navbar.experts'), HeartHandshake],
        ['/about', t('navbar.about'), Info],
        ['/faq', hi ? 'आम सवाल' : 'FAQ', CircleHelp],
        ['/contact', t('navbar.contact'), Mail]
    ];
    const moreLabel = hi ? 'और' : 'More';
    const inExplore = explore.some(([path]) => pathname === path || pathname.startsWith(path + '/'));
    const menuLabel = hi ? 'मेन्यू' : 'Menu';
    const authButtons = <>
        <button className="nav-item rounded-xl px-3 py-2.5 text-sm font-semibold" onClick={() => { close(); openAuth(); }}>{t('navbar.login')}</button>
        <button className="nav-cta" onClick={() => { close(); openAuth('register'); }}>{t('navbar.getStarted')} <ArrowRight size={16}/></button>
    </>;
    const exit = <button onClick={signOut} className="nav-item flex w-full items-center gap-3 p-3 rounded-xl text-sm font-semibold">
        <LogOut size={18}/>{t('navbar.signOut')}
    </button>;

    return <header ref={header} className="fixed inset-x-0 top-0 z-50">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-10 focus:p-4 focus:bg-surface">{hi ? 'मुख्य भाग पर जाएँ' : 'Skip to content'}</a>
        <div className="bg-surface/95 backdrop-blur-lg border-b border-border">
            <div className="max-w-7xl mx-auto h-16 lg:h-[76px] px-4 sm:px-6 flex items-center justify-between gap-2">
                <Link to="/" onClick={close} aria-label="MindPulse Home" className="flex items-center gap-2 font-extrabold text-lg sm:text-xl tracking-tight">
                    <span className="grid place-items-center size-9 sm:size-10 bg-[#bb431b] rounded-[14px] text-white"><Activity size={24} strokeWidth={2.5}/></span>
                    MindPulse
                </Link>
                <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-2">
                    {primary.map(([path, label]) => <NavLink key={path} to={path} onClick={close}
                        className="nav-item px-3 py-2.5 rounded-xl text-sm font-semibold">{label}</NavLink>)}
                    <div className="relative" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && open === 'more') close(); }}>
                        <button className="nav-item flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-semibold text-sm" aria-expanded={open === 'more'}
                            data-active={inExplore} onClick={() => toggle('more')}>
                            {hi ? 'खोजें' : 'Explore'} <ChevronDown size={15}/>
                        </button>
                        {open === 'more' && <div className="nav-popover left-0">
                            <Destinations items={explore} close={close} />
                        </div>}
                    </div>
                </nav>
                <div className="flex items-center gap-1 sm:gap-2">
                    <ThemeToggle compact className="hidden sm:flex" />
                    <div className="relative" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && open === 'lang') close(); }}>
                        <button className="nav-item flex items-center gap-1.5 rounded-xl px-2 min-h-10 text-sm font-semibold" aria-label={t('navbar.language')} aria-expanded={open === 'lang'} onClick={() => toggle('lang')}>
                            <Globe size={17}/>{hi ? 'हिन्दी' : 'EN'}
                        </button>
                        {open === 'lang' && <div className="nav-popover right-0 !w-40">
                            {['en','hi'].map(lang => <button key={lang} lang={lang} className="nav-item w-full text-left flex items-center justify-between rounded-lg px-3 py-2.5" onClick={() => { i18n.changeLanguage(lang); close(); }}>
                                {lang === 'hi' ? 'हिन्दी' : 'English'}{lang === (hi ? 'hi' : 'en') && <Check size={16}/>}
                            </button>)}
                        </div>}
                    </div>
                    <div className="relative hidden lg:flex items-center gap-1" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && open === 'account') close(); }}>
                        {!loading && (user ? <>
                            <button className="nav-item flex gap-2 items-center p-1.5 pr-3 rounded-full border border-border" aria-expanded={open === 'account'} onClick={() => toggle('account')}>
                                <span className="rounded-full bg-[#22594f] text-white grid place-items-center size-8 font-bold">{user.name?.[0]}</span>
                                <span className="max-w-24 truncate text-sm font-semibold">{user.name}</span><ChevronDown size={14}/>
                            </button>
                            {open === 'account' && <div className="nav-popover right-0"><Destinations items={[dashboard, report]} close={close}/>{exit}</div>}
                        </> : authButtons)}
                    </div>
                    <button className="lg:hidden p-2.5 rounded-xl border border-border" aria-label={menuLabel} aria-expanded={open === 'mobile'} onClick={() => toggle('mobile')}><Menu size={20}/></button>
                </div>
            </div>
        </div>
        <nav aria-label={hi ? 'त्वरित लिंक' : 'Quick links'} className="mobile-dock lg:hidden">
            {primary.map(([path, label, Icon]) => <NavLink className="nav-item" key={path} to={path} onClick={close}><Icon size={21}/>{label}</NavLink>)}
            <button className="nav-item" aria-expanded={open === 'mobile'} data-active={inExplore || open === 'mobile'} onClick={() => toggle('mobile')}><Menu size={21}/>{moreLabel}</button>
        </nav>
        {open === 'mobile' && <Modal label={menuLabel} onDismiss={close} className="w-[min(92vw,26rem)] max-h-[90dvh] rounded-3xl overscroll-contain">
            <div className="bg-surface p-4">
                <div className="flex items-center justify-between px-2 mb-3">
                    <strong>{menuLabel}</strong><ThemeToggle compact/>
                    <button aria-label={t('common.close')} className="p-2" onClick={close}><X size={22}/></button>
                </div>
                {!user && !loading && <div className="flex gap-3 justify-center pb-3">{authButtons}</div>}
                <Destinations items={user ? [home, dashboard, report, ...tools] : primary} close={close}/>
                <hr className="my-2 border-border"/>
                <Destinations items={explore} close={close}/>
                {user && exit}
            </div>
        </Modal>}
    </header>;
}
