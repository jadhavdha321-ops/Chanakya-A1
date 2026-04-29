import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, GraduationCap, Users, ShieldCheck, Languages, Menu, X, ArrowRight } from 'lucide-react';
import { auth, db } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import ParentForm from './components/ParentForm';
import TutorRegistration from './components/TutorRegistration';
import AdminDashboard from './components/AdminDashboard';
import LeadSummaryList from './components/LeadSummaryList';

export default function App() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState<'home' | 'parent' | 'tutor' | 'admin'>('home');
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Bootstrap admin if it's the owner email
        if (currentUser.email === 'jadhavdha321@gmail.com') {
          try {
            const adminDocRef = doc(db, 'admins', currentUser.uid);
            const adminDoc = await getDoc(adminDocRef);
            if (!adminDoc.exists()) {
              await setDoc(adminDocRef, {
                uid: currentUser.uid,
                email: currentUser.email,
                bootstrapped: true
              });
              setIsAdmin(true);
            } else {
              setIsAdmin(true);
            }
          } catch (e) {
            console.error("Admin bootstrap failed:", e);
          }
        } else {
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminDoc.exists());
        }
      } else {
        setIsAdmin(false);
      }
    });
    return unsubscribe;
  }, []);

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'en' ? 'mr' : 'en');
  };

  const navLinks = [
    { id: 'home', label: t('home'), icon: GraduationCap },
    { id: 'parent', label: t('enquire'), icon: Users },
    { id: 'tutor', label: t('tutor_reg'), icon: GraduationCap },
  ];

  if (isAdmin) {
    navLinks.push({ id: 'admin', label: t('admin'), icon: ShieldCheck });
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
              <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                C
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg leading-tight text-orange-900">{t('brand')}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">{t('admin_name')}</span>
              </div>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id as any)}
                  className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                    activeTab === link.id ? 'text-orange-600' : 'text-slate-600 hover:text-orange-500'
                  }`}
                >
                  <link.icon size={18} />
                  {link.label}
                </button>
              ))}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
              >
                <Languages size={14} />
                {t('language_toggle')}
              </button>
              <a
                href="tel:9373940672"
                className="bg-orange-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-orange-700 transition-shadow shadow-sm active:scale-95"
              >
                <Phone size={16} />
                9373940672
              </a>
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden flex items-center gap-4">
               <button onClick={toggleLanguage} className="p-2 text-slate-600">
                <Languages size={20} />
              </button>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-slate-600">
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200 overflow-hidden"
            >
              <div className="px-4 pt-2 pb-6 space-y-2">
                {navLinks.map((link) => (
                  <button
                    key={link.id}
                    onClick={() => {
                      setActiveTab(link.id as any);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium ${
                      activeTab === link.id ? 'bg-orange-50 text-orange-600' : 'text-slate-600'
                    }`}
                  >
                    <link.icon size={20} />
                    {link.label}
                  </button>
                ))}
                <a
                  href="tel:9373940672"
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-orange-600 text-white font-bold"
                >
                  <Phone size={20} />
                  Call Now: 9373940672
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-12"
            >
              <section className="text-center space-y-4 max-w-3xl mx-auto py-12">
                <span className="inline-block bg-orange-100 text-orange-700 px-4 py-1.5 rounded-full text-sm font-bold tracking-tight mb-2">
                  {t('hero_subtitle')}
                </span>
                <h1 className="text-4xl md:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
                  {t('hero_title')}
                </h1>
                <p className="text-lg text-slate-600 leading-relaxed">
                  Mathematics & Science specialized home tutors for Class 5 to 10. 
                  Get personalized learning in the comfort of your home.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-6">
                  <button
                    onClick={() => setActiveTab('parent')}
                    className="bg-orange-600 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-orange-700 transition-all shadow-lg shadow-orange-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    {t('enquire')} <ArrowRight size={20} />
                  </button>
                  <button
                    onClick={() => setActiveTab('tutor')}
                    className="bg-white text-slate-900 border-2 border-slate-200 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all active:scale-95"
                  >
                    {t('tutor_reg')}
                  </button>
                </div>
              </section>

              {/* Tutor view for leads if logged in as tutor */}
              {user && !isAdmin && (
                 <section className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h2 className="text-2xl font-bold text-slate-800">Available Tutoring Leads</h2>
                    <span className="text-xs text-slate-500 italic">Locked info becomes visible after admin approval</span>
                  </div>
                  <LeadSummaryList isAdmin={false} />
                </section>
              )}
            </motion.div>
          )}

          {activeTab === 'parent' && (
            <motion.div
              key="parent"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 shadow-2xl shadow-slate-200 border border-slate-100">
                <h2 className="text-3xl font-black text-slate-900 mb-2">{t('parent_form')}</h2>
                <p className="text-slate-500 mb-8">Enter student details to get a suggested tutor and quote.</p>
                <ParentForm onSuccess={() => setActiveTab('home')} />
              </div>
            </motion.div>
          )}

          {activeTab === 'tutor' && (
            <motion.div
              key="tutor"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 shadow-2xl shadow-slate-200 border border-slate-100">
                <h2 className="text-3xl font-black text-slate-900 mb-2">{t('tutor_form')}</h2>
                <p className="text-slate-500 mb-4">{t('security_deposit_info')}</p>
                <TutorRegistration onComplete={() => setActiveTab('home')} />
              </div>
            </motion.div>
          )}

          {activeTab === 'admin' && isAdmin && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <AdminDashboard />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="bg-white border-t border-slate-200 mt-20 py-12">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center text-orange-600 font-bold text-2xl mx-auto mb-4">
            C
          </div>
          <p className="font-bold text-slate-900">{t('brand')}</p>
          <p className="text-slate-500 text-sm mt-1">{t('footer_info')}</p>
          <div className="flex justify-center gap-6 mt-6">
            <a href="tel:9373940672" className="text-orange-600 flex items-center gap-2 font-semibold">
              <Phone size={18} /> 9373940672
            </a>
          </div>
          <p className="text-slate-400 text-[10px] mt-8 uppercase tracking-widest">
            Managed by {t('admin_name')}
          </p>
        </div>
      </footer>
    </div>
  );
}
