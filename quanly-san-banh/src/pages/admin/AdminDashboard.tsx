import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../../components/ui/Card';

export const AdminDashboard: React.FC = () => {
  const { t } = useLanguage();

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-1.5 h-8 bg-[#FF2E2E] rounded-full shadow-[0_0_10px_rgba(255,46,46,0.5)]"></div>
        <div>
          <h1 className="text-3xl font-black text-white uppercase tracking-tight">{t('adminDashboard.title')}</h1>
          <p className="text-gray-400">{t('adminDashboard.subtitle')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link to="/admin/fields" className="group">
          <Card className="p-8 relative overflow-hidden h-full transition-all duration-300 hover:border-[#FF2E2E] hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,46,46,0.15)] flex flex-col justify-center border border-[#2A2A2A] bg-[#1A1A1A]">
            <div className="absolute -top-16 -right-16 w-32 h-32 bg-[#FF2E2E]/10 rounded-full blur-[40px] group-hover:bg-[#FF2E2E]/20 transition-all duration-500 pointer-events-none"></div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-[#0F0F0F] rounded-xl border border-[#2A2A2A] flex items-center justify-center mb-6 group-hover:border-[#FF2E2E] transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF2E2E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-[#FF2E2E] transition-colors">{t('adminDashboard.manageFields')}</h2>
              <p className="text-gray-400 text-sm leading-relaxed">{t('adminDashboard.manageFieldsDesc')}</p>
            </div>
          </Card>
        </Link>
        
        <Link to="/admin/bookings" className="group">
          <Card className="p-8 relative overflow-hidden h-full transition-all duration-300 hover:border-[#FF2E2E] hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(255,46,46,0.15)] flex flex-col justify-center border border-[#2A2A2A] bg-[#1A1A1A]">
            <div className="absolute -bottom-16 -left-16 w-32 h-32 bg-[#FF2E2E]/10 rounded-full blur-[40px] group-hover:bg-[#FF2E2E]/20 transition-all duration-500 pointer-events-none"></div>
            <div className="relative z-10">
              <div className="w-12 h-12 bg-[#0F0F0F] rounded-xl border border-[#2A2A2A] flex items-center justify-center mb-6 group-hover:border-[#FF2E2E] transition-colors">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FF2E2E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-[#FF2E2E] transition-colors">{t('adminDashboard.allBookings')}</h2>
              <p className="text-gray-400 text-sm leading-relaxed">{t('adminDashboard.allBookingsDesc')}</p>
            </div>
          </Card>
        </Link>
      </div>
    </div>
  );
};
