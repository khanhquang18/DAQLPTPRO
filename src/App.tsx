import React, { useState, useEffect } from 'react';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ManagePage } from './pages/ManagePage';
import { StorePage } from './pages/StorePage';
import { SearchPage } from './pages/SearchPage';
import { ContactPage } from './pages/ContactPage';
import { TenantPage } from './pages/TenantPage';
import { AdminPage } from './pages/AdminPage';
import { ListingDetailPage } from './pages/ListingDetailPage';
import ProBot from './components/ProBot';
import { AnimatePresence, motion } from 'motion/react';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';

type Page = 'home' | 'login' | 'register' | 'forgot-password' | 'manage' | 'store' | 'search' | 'contact' | 'tenant' | 'admin' | 'listing-detail';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [session, setSession] = useState<Session | null>(null);
  const [searchParams, setSearchParams] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleNavigate = (page: string, params?: any) => {
    setCurrentPage(page as Page);
    if (params) {
      setSearchParams(params);
    } else {
      setSearchParams(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setCurrentPage('home');
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentPage}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.3 }}
        className="min-h-screen"
      >
        {currentPage === 'home' && (
          <HomePage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
          />
        )}
        {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} />}
        {currentPage === 'register' && <RegisterPage onNavigate={handleNavigate} />}
        {currentPage === 'forgot-password' && <ForgotPasswordPage onNavigate={handleNavigate} />}
        {currentPage === 'store' && (
          <StorePage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
          />
        )}
        {currentPage === 'manage' && (
          <ManagePage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
          />
        )}
        {currentPage === 'search' && (
          <SearchPage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
            initialParams={searchParams}
          />
        )}
        {currentPage === 'contact' && (
          <ContactPage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
          />
        )}
        {currentPage === 'tenant' && (
          <TenantPage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
            initialParams={searchParams}
          />
        )}
        {currentPage === 'admin' && (
          <AdminPage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
          />
        )}
        {currentPage === 'listing-detail' && (
          <ListingDetailPage 
            onNavigate={handleNavigate} 
            user={session?.user || null} 
            onLogout={handleLogout} 
            params={searchParams}
          />
        )}
      </motion.div>
      <ProBot />
    </AnimatePresence>
  );
}
