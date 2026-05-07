import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import  images  from '../../assets/img';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMenu = () => setIsMobileMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/login');
  };
  
  return (
    <nav className="sticky top-0 z-50 bg-[#0F0F0F]/80 backdrop-blur-md border-b border-[#2A2A2A] shadow-lg">
      <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link to="/" className="flex items-center gap-3 transition-transform hover:scale-105" onClick={closeMenu}>
            <img src={images.logo} alt="Logo" className="h-12 w-auto" />
            <span className="text-xl font-black tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">DANT<span className="text-[#FF2E2E]">SPORT</span></span>
          </Link>
        
        <button className="md:hidden text-white hover:text-[#FF2E2E] transition-colors p-2" onClick={toggleMenu}>
          {isMobileMenuOpen ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          )}
        </button>
        
        <div className={`${isMobileMenuOpen ? 'flex absolute top-full left-0 w-full flex-col bg-[#1A1A1A] p-5 shadow-2xl border-b border-[#2A2A2A] gap-4' : 'hidden md:flex'} items-center md:gap-8 font-medium`}>
          <Link to="/" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.fields')}</Link>
          
          {isAuthenticated ? (
            <>
              {user?.role === 'admin' ? (
                <>
                  <Link to="/admin" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.dashboard')}</Link>
                  <Link to="/admin/fields" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.manageFields')}</Link>
                  <Link to="/admin/bookings" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.allBookings')}</Link>
                </>
              ) : (
                <Link to="/history" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.myBookings')}</Link>
              )}
              <span className="text-gray-400 text-sm">
                Hi, <strong className="text-white font-bold">{user?.name}</strong>
              </span>
              <button 
                onClick={handleLogout} 
                className="px-4 py-2 rounded-lg border border-[#2A2A2A] text-gray-300 hover:text-white hover:bg-[#2A2A2A] transition-all"
              >
                {t('nav.logout')}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-300 hover:text-white transition-colors" onClick={closeMenu}>{t('nav.login')}</Link>
              <Link to="/register" onClick={closeMenu}>
                <button className="px-5 py-2 rounded-full bg-[#FF2E2E] text-white font-bold hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all">
                  {t('nav.signup')}
                </button>
              </Link>
            </>
          )}

          <div className="hidden md:block w-px h-6 bg-[#2A2A2A]"></div>

          <button 
            className="text-gray-400 hover:text-white font-bold transition-colors flex items-center justify-center w-8 h-8 rounded-full border border-[#2A2A2A] hover:border-gray-400"
            onClick={() => {
              toggleLanguage();
              closeMenu();
            }} 
            title="Toggle Language"
          >
            {language === 'vi' ? 'EN' : 'VI'}
          </button>
        </div>
      </div>
    </nav>
  );
};
