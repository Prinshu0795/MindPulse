import React, { useState } from 'react';
import { ClipboardList, MapPin, Award, IndianRupee, X, Search, Map, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import SEO from '../components/SEO';
import expertBgImage from '../assets/Expert.jpg';

const Experts = () => {
    const { t, i18n } = useTranslation();
    const hi = i18n.language.startsWith("hi");
    const [selectedExpert, setSelectedExpert] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCity, setSelectedCity] = useState("All India");

    const cities = ["All India", "Lucknow", "Delhi", "Mumbai", "Bangalore", "Pune", "Hyderabad", "Kolkata", "Chennai"];

    const allExperts = [
        { id: 1, name: "Dr. Isha Sherma", role: "Senior Psychologist", location: "Lucknow", qualification: "Gold Medalist in Psychology", charges: "800", bio: "Specializing in mental well-being and emotional resilience with years of clinical experience.", clinic: "Isha's Healing Center, Hazratganj", featured: true },
        { id: 2, name: "Dr. Samir Parikh", role: "Psychiatrist (Mental Health)", location: "Delhi", qualification: "MBBS, MD, DPM", charges: "1,500+", bio: "Renowned psychiatrist specializing in mental health and community outreach programs.", clinic: "Fortis Memorial Research Institute" },
        { id: 3, name: "Dr. Ajit Dandekar", role: "Psychiatrist (Stress Mgmt)", location: "Mumbai", qualification: "MBBS, MD, DPM", charges: "2,000+", bio: "Expert in clinical psychiatry and stress management for busy professionals.", clinic: "Dandekar's Psychiatric Clinic" },
        { id: 4, name: "Sachin Bhatnagar", role: "Top Rated Career Counselor", location: "Mumbai", qualification: "Career Coach", charges: "2,500+", bio: "Guiding students and professionals towards fulfilling careers with expert coaching.", clinic: "Career Hub International" },
        { id: 5, name: "Dr. Ravi Prakash", role: "Psychiatrist (De-addiction)", location: "Bangalore", qualification: "MBBS, MD, DPM", charges: "750 - 1,200", bio: "Dedicated specialist in de-addiction and rehabilitation therapies.", clinic: "Prakash De-addiction & Rehab" },
        { id: 6, name: "Dr. M.B. Pethe", role: "Senior Psychiatrist", location: "Pune", qualification: "MBBS, MD", charges: "1,000", bio: "Experienced senior psychiatrist focusing on comprehensive clinical care.", clinic: "Pethe Clinic & Counseling Center" },
        { id: 7, name: "Amritansh Tiwari", role: "Career Counselor & Trainer", location: "Pune", qualification: "Career Expert", charges: "1,000/hr", bio: "Empowering individuals through professional career guidance and training skills.", clinic: "Tiwari Career Academy" },
        { id: 8, name: "Dr. S. Swetha Reddy", role: "Psychiatrist (Emotional Intelligence)", location: "Hyderabad", qualification: "MBBS, DNB", charges: "1,500", bio: "Specialist in psychiatry with a focus on emotional intelligence and mental well-being.", clinic: "Reddy Mind Care Center" },
        { id: 9, name: "Dr. Charanya", role: "Counseling Psychologist", location: "Chennai", qualification: "PhD (Psychology)", charges: "2,000+", bio: "Licensed counselor providing empathetic support for emotional and social challenges.", clinic: "Charanya Psychology Lab" },
        { id: 10, name: "Dr. Arnab Ghosh Hajra", role: "Psychiatrist (Clinical)", location: "Kolkata", qualification: "MBBS, MD", charges: "1,500 - 2,000", bio: "Clinical psychiatrist dedicated to evidence-based mental health practices.", clinic: "Ghosh Clinical Mind Center" }
    ];

    const filteredExperts = allExperts.filter(expert => {
            const matchesSearch = expert.name.toLowerCase().includes(searchQuery.toLowerCase()) || expert.role.toLowerCase().includes(searchQuery.toLowerCase());
            const isAllIndia = selectedCity === 'All India';
            const matchesCity = isAllIndia || expert.location === selectedCity;
            return matchesSearch && matchesCity;
    });

    return (
        <div className="min-h-screen bg-bg text-text-primary pt-24 pb-20 relative">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div 
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: `url(${expertBgImage})`, backgroundAttachment: 'fixed' }}
                ></div>
                {/* Semi-transparent overlay to ensure text readability */}
                <div className="absolute inset-0 bg-bg/50 dark:bg-bg/70"></div>
            </div>

            <div className="relative z-10">
                <SEO 
                    title="Mental Wellness Experts | MindPulse"
                    description="Explore mental wellness support options and learn more about connecting with wellness professionals through MindPulse."
                    canonical="/experts"
                />
            <div className="max-w-6xl mx-auto text-center mb-16 px-4 relative drop-shadow-md">
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6 drop-shadow-lg">{t('experts.title1')} <span className="text-accent">{t('experts.title2')}</span></h1>
                <p className="text-text-secondary max-w-2xl mx-auto mb-10 text-lg">
                    {t('experts.subtitle')}
                </p>

                <a className="inline-flex items-center gap-2 mb-6 underline font-semibold" target="_blank" rel="noopener noreferrer" href="https://nmr.nmc.org.in/search-doctor">
                    {hi ? 'डॉक्टर का पंजीकरण जाँचें · राष्ट्रीय आयुर्विज्ञान आयोग' : 'Check a doctor’s registration · National Medical Commission'}
                    <ExternalLink size={16} />
                </a>
                <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4 bg-surface p-4 rounded-xl border border-border">
                    <div className="flex-1 relative">
                        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <input
                            type="text"
                            placeholder={t('experts.search')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-lg bg-bg border border-border focus:outline-none focus:border-accent text-text-primary font-medium placeholder:text-text-secondary transition-colors"
                        />
                    </div>
                    <div className="md:w-64 relative">
                        <Map size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" />
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 rounded-lg bg-bg border border-border focus:outline-none focus:border-accent text-text-primary appearance-none cursor-pointer font-medium transition-colors"
                        >
                            {cities.map(city => <option key={city} value={city}>{city === 'All India' ? t('experts.allIndia') : city}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
                <AnimatePresence mode="popLayout">
                    {filteredExperts.map((expert) => (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            key={expert.id}
                            className={`bg-surface p-6 rounded-xl border flex flex-col hover:border-accent/50 transition-colors ${expert.featured ? 'border-accent' : 'border-border'}`}
                        >
                            <div className="relative mb-6 mx-auto">
                                <div className={`w-20 h-20 rounded-xl flex items-center justify-center text-2xl font-bold border ${expert.featured ? 'bg-accent/10 text-accent border-accent/20' : 'bg-bg text-text-secondary border-border'}`}>
                                    {expert.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                </div>
                                <div className={`absolute -bottom-2 -right-2 p-2 rounded-lg text-white ${expert.featured ? 'bg-emerald-500' : 'bg-text-secondary'}`}>
                                    <Award size={16} />
                                </div>
                            </div>

                            <div className="text-center mb-6 flex-grow">
                                <div className="flex items-center justify-center gap-2 mb-1">
                                    <h3 className="text-lg font-bold text-text-primary leading-tight">{expert.name}</h3>
                                    <span className="text-[10px] bg-accent/10 text-accent px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-accent/20">{t('experts.featured')}</span>
                                </div>
                                <p className="text-accent text-sm font-medium mb-4">{expert.role}</p>

                                <div className="flex flex-col items-center gap-3 text-sm text-text-secondary font-medium">
                                    <div className="flex items-center gap-2">
                                        <Award size={16} className="text-accent" />
                                        <span>{expert.qualification}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <MapPin size={16} className="text-rose-500" />
                                        <span>{expert.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <IndianRupee size={16} className="text-emerald-500" />
                                        <span className="font-bold text-text-primary">₹{expert.charges} {t('experts.session')}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-2">
                                <button
                                    onClick={() => setSelectedExpert(expert)}
                                    className="w-full flex items-center justify-center gap-2 bg-bg border border-border text-text-primary py-3 rounded-lg font-bold text-sm hover:bg-surface hover:border-accent/50 transition-colors"
                                >
                                    <ClipboardList size={16} />
                                    {t('experts.bookCall')}
                                </button>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredExperts.length === 0 && (
                <div className="text-center py-20">
                    <p className="text-lg text-text-secondary font-medium">{t('experts.noExperts', { city: selectedCity, query: searchQuery })}</p>
                </div>
            )}

            <AnimatePresence>
                {selectedExpert && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedExpert(null)}
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                            className="relative bg-surface rounded-xl p-8 max-w-md w-full border border-border overflow-y-auto max-h-[90vh]"
                        >
                            <button
                                onClick={() => setSelectedExpert(null)}
                                className="absolute top-4 right-4 p-2 text-text-secondary hover:text-text-primary hover:bg-bg rounded-lg transition-colors z-10"
                            >
                                <X size={20} />
                            </button>

                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-bg border border-border text-accent rounded-xl flex items-center justify-center text-xl font-bold mx-auto mb-4">
                                    {selectedExpert.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                                </div>
                                <h3 className="text-xl font-bold text-text-primary mb-1">{selectedExpert.name}</h3>
                                <p className="text-accent font-medium text-sm">{selectedExpert.role}</p>
                            </div>

                            <fieldset className="space-y-3 text-sm">
                                <legend className="font-bold">{hi ? 'पहली मुलाकात से पहले' : 'Before a first appointment'}</legend>
                                {(hi ? [
                                    'क्लिनिक से सीधे योग्यता, समय और फ़ीस की पुष्टि करें।',
                                    'पूछें कि बातचीत का रिकॉर्ड कौन देख सकता है।',
                                    'वह मुख्य बात लिखें जिसके बारे में आप चर्चा करना चाहते हैं।',
                                    'तय करें कि आप अपनी डायरी या रिपोर्ट का कौन सा हिस्सा साझा करना चाहते हैं।'
                                ] : [
                                    'Confirm qualifications, availability and fees directly with the clinic.',
                                    'Ask who can access the session records.',
                                    'Write down one thing you want to discuss.',
                                    'Decide which notes or report sections you feel comfortable sharing.'
                                ]).map(item => <label key={item} className="flex gap-3 items-start cursor-pointer">
                                    <input type="checkbox" className="mt-1 accent-teal-700" />
                                    <span>{item}</span>
                                </label>)}
                            </fieldset>
                            <p className="text-xs text-text-secondary mt-5">{hi ? 'यह उदाहरण है। सूची बंद करने पर चयन हट जाएँगे।' : 'Example profile. Your checklist resets when you close it.'}</p>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
            </div>
        </div>
    );
};

export default Experts;
