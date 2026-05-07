import React, { useEffect, useState } from 'react';
import type { Booking } from '../../types';
import { bookingService } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export const ViewBookings: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const data = await bookingService.getAll();
        setBookings(data.sort((a, b) => parseInt(b.id) - parseInt(a.id))); // sort descending
      } catch (error) {
        console.error('Failed to fetch bookings', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const handleDelete = async (bookingId: string) => {
    if (window.confirm(t('viewBookings.confirmDelete') || 'Bạn có chắc chắn muốn xóa lượt đặt sân này không?')) {
      try {
        await bookingService.delete(bookingId);
        setBookings(bookings.filter(b => b.id !== bookingId));
        alert('Xóa thành công!');
      } catch (error) {
        console.error('Failed to delete booking', error);
        alert('Có lỗi xảy ra khi xóa!');
      }
    }
  };

  const handleUpdateStatus = async (bookingId: string, status: 'confirmed' | 'cancelled') => {
    try {
      await bookingService.updateStatus(bookingId, status);
      setBookings(bookings.map(b => b.id === bookingId ? { ...b, status } : b));
      alert(`Đã ${status === 'confirmed' ? 'Duyệt' : 'Hủy'} yêu cầu đặt sân!`);
    } catch (error) {
      console.error('Failed to update booking status', error);
      alert('Có lỗi xảy ra khi cập nhật trạng thái!');
    }
  };

  if (isLoading) return <div className="spinner"></div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-1.5 h-8 bg-[#FF2E2E] rounded-full shadow-[0_0_10px_rgba(255,46,46,0.5)]"></div>
        <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">{t('viewBookings.title')}</h2>
      </div>

      {bookings.length === 0 ? (
        <div className="py-16 text-center bg-[#1A1A1A]/50 backdrop-blur-md rounded-3xl border border-[#2A2A2A] relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#FF2E2E]/5 rounded-full blur-[80px]"></div>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4B5563" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 relative z-10"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
          <p className="text-gray-400 text-lg relative z-10">{t('viewBookings.noBookings')}</p>
        </div>
      ) : (
        <div className="bg-[#1A1A1A] rounded-2xl border border-[#2A2A2A] shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0F0F0F] border-b border-[#2A2A2A]">
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colId')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colField')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colUserId')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colDate')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colAmount')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">{t('viewBookings.colStatus')}</th>
                  <th className="py-4 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2A2A2A]">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-[#0F0F0F]/50 transition-colors">
                    <td className="py-4 px-6 text-gray-400">#{booking.id}</td>
                    <td className="py-4 px-6 font-bold text-white">{booking.field?.name}</td>
                    <td className="py-4 px-6 text-gray-400">{booking.userId}</td>
                    <td className="py-4 px-6">
                      <div className="text-white">{booking.date}</div>
                      <div className="text-xs text-gray-500 mt-1 font-mono bg-[#0F0F0F] inline-block px-2 py-0.5 rounded border border-[#2A2A2A]">
                        {booking.startTime} - {booking.endTime}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span className="font-black text-[#FF2E2E]">{booking.totalAmount.toLocaleString()}</span>
                      <span className="text-xs text-gray-500 ml-1">VND</span>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        booking.status === 'confirmed' ? 'bg-[#22c55e]/20 text-[#22c55e] border border-[#22c55e]/30' :
                        booking.status === 'cancelled' ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30' :
                        'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                      }`}>
                        {booking.status === 'confirmed' ? 'Đã duyệt' : booking.status === 'pending' ? 'Chờ duyệt' : 'Từ chối'}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex gap-2">
                        {booking.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                              className="w-8 h-8 rounded-lg bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/30 hover:bg-[#22c55e] hover:text-white transition-colors flex items-center justify-center"
                              title="Duyệt"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(booking.id, 'cancelled')}
                              className="w-8 h-8 rounded-lg bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444] hover:text-white transition-colors flex items-center justify-center"
                              title="Huỷ"
                            >
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                          </>
                        )}
                        <button 
                          onClick={() => handleDelete(booking.id)}
                          className="w-8 h-8 rounded-lg bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444] hover:text-white transition-colors flex items-center justify-center ml-2"
                          title="Xóa"
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
