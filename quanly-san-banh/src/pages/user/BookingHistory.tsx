import React, { useEffect, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import type { Booking } from '../../types';
import { bookingService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const BookingHistory: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const successMessage = location.state?.successMessage; // we can leave internal messages static or rely on this

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      try {
        const data = await bookingService.getUserBookings(user.id);
        setBookings(data.sort((a, b) => parseInt(b.id) - parseInt(a.id)));
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookings();
  }, [user]);

  if (isLoading) return <div className="spinner"></div>;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl min-h-[80vh]">
      <div className="flex items-center gap-4 mb-10">
        <div className="w-1.5 h-8 bg-[#FF2E2E] rounded-full shadow-[0_0_10px_rgba(255,46,46,0.5)]"></div>
        <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight uppercase">{t('bookingHistory.title')}</h1>
      </div>
      
      {successMessage && (
        <div className="bg-[#22c55e]/10 border border-[#22c55e]/30 text-[#22c55e] px-6 py-4 rounded-xl mb-8 flex items-center gap-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          <span className="font-bold">{successMessage}</span>
        </div>
      )}

      {bookings.length === 0 ? (
        <div className="bg-[#1A1A1A]/80 backdrop-blur-md border border-[#2A2A2A] rounded-3xl p-12 text-center shadow-2xl relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#FF2E2E]/5 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="relative z-10 flex flex-col items-center">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2A2A2A" strokeWidth="1" className="mb-6"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            <p className="text-xl text-gray-400 mb-8 font-medium">{t('bookingHistory.noBookings')}</p>
            <Link to="/">
              <button className="bg-[#FF2E2E] text-white font-bold py-3 px-8 rounded-xl hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all">
                {t('bookingHistory.bookNow')}
              </button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {bookings.map(booking => (
            <div key={booking.id} className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl p-6 hover:border-[#FF2E2E]/50 transition-colors shadow-lg flex flex-col sm:flex-row justify-between sm:items-center gap-6 group">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <h3 className="text-2xl font-black text-white group-hover:text-[#FF2E2E] transition-colors">{booking.field?.name || 'Unknown Field'}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                    booking.status === 'confirmed' ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30' :
                    booking.status === 'cancelled' ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30' :
                    'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                  }`}>
                    {booking.status}
                  </span>
                </div>
                
                <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm text-gray-400 mb-4">
                  <div className="flex items-center gap-1.5">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                    {booking.date}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    {booking.startTime} - {booking.endTime}
                  </div>
                </div>
                
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-gray-500 uppercase tracking-wider font-bold">Tổng cộng:</span>
                  <span className="text-xl font-black text-white">{booking.totalAmount.toLocaleString()} VND</span>
                </div>
              </div>
              
              <div className="sm:text-right flex sm:flex-col gap-3">
                {booking.status === 'pending' && (
                  <Link to={`/payment/${booking.id}`}>
                    <button className="bg-[#FF2E2E] text-white font-bold py-2.5 px-6 rounded-xl hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all w-full sm:w-auto text-sm">
                      {t('bookingHistory.payNow')}
                    </button>
                  </Link>
                )}
                <Link to={`/book/${booking.field?.id || ''}`}>
                  <button className="bg-transparent border border-[#2A2A2A] text-gray-300 font-bold py-2.5 px-6 rounded-xl hover:bg-[#2A2A2A] hover:text-white transition-all w-full sm:w-auto text-sm">
                    Đặt lại
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
