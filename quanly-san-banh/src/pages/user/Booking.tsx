import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Field } from '../../types';
import { fieldService, bookingService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

const FieldImagesCarousel = ({ imageUrl }: { imageUrl: string }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const images = [
    imageUrl,
    "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1518605368461-1e1e38ce8058?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1459865264687-595d652de67e?q=80&w=1000&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=1000&auto=format&fit=crop",
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      if (scrollRef.current) {
        const nextIndex = (currentIndex + 1) % images.length;
        const scrollWidth = scrollRef.current.clientWidth;
        scrollRef.current.scrollTo({ left: nextIndex * scrollWidth, behavior: 'smooth' });
        setCurrentIndex(nextIndex);
      }
    }, 4000);
    return () => clearInterval(timer);
  }, [currentIndex, images.length]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollLeft = e.currentTarget.scrollLeft;
    const scrollWidth = e.currentTarget.clientWidth;
    const newIndex = Math.round(scrollLeft / scrollWidth);
    if (newIndex !== currentIndex) {
      setCurrentIndex(newIndex);
    }
  };

  return (
    <div className="carousel-container">
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="carousel-track"
      >
        {images.map((img, i) => (
          <div key={i} className="carousel-item">
            <img src={img} alt={`Field ${i+1}`} className="carousel-image" />
          </div>
        ))}
      </div>
      <div className="carousel-dots">
        {images.map((_, i) => (
          <button 
            key={i}
            onClick={() => {
              setCurrentIndex(i);
              scrollRef.current?.scrollTo({ left: i * (scrollRef.current?.clientWidth || 0), behavior: 'smooth' });
            }}
            className={`carousel-dot ${i === currentIndex ? 'active' : ''}`}
          />
        ))}
      </div>
    </div>
  );
};

export const Booking: React.FC = () => {
  const { fieldId } = useParams<{ fieldId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  
  const [field, setField] = useState<Field | null>(null);
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedSlotId, setSelectedSlotId] = useState<number | null>(null);
  const [useCustomTime, setUseCustomTime] = useState<boolean>(false);
  const [customStartTime, setCustomStartTime] = useState<string>('');
  const [customEndTime, setCustomEndTime] = useState<string>('');

  const fetchFieldAndSlots = async () => {
    try {
      setIsLoading(true);
      if (fieldId) {
        const fieldData = await fieldService.getById(fieldId);
        setField(fieldData);
        
        // Gọi API lấy slot trống theo ngày
        if (date) {
          const slotsData = await fieldService.getAvailableSlots(date);
          // Lọc ra các slot của sân hiện tại
          const fieldSlots = slotsData.filter((slot: any) => slot.field_id.toString() === fieldId);
          setAvailableSlots(fieldSlots);
        }
      }
    } catch (error) {
      console.error('Failed to fetch field details or slots', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFieldAndSlots();
  }, [fieldId, date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!field || !user) return;
    if (!useCustomTime && !selectedSlotId) return;
    if (useCustomTime && (!customStartTime || !customEndTime)) return;
    
    // Validate custom time
    if (useCustomTime) {
      if (customStartTime >= customEndTime) {
        alert('Giờ kết thúc phải lớn hơn giờ bắt đầu!');
        return;
      }
    }
    
    setIsSubmitting(true);
    try {
      const payload = {
        user_id: parseInt(user.id),
        field_id: parseInt(field.id),
        booking_date: date,
        time_slot_id: useCustomTime ? undefined : selectedSlotId,
        start_time: useCustomTime ? customStartTime : undefined,
        end_time: useCustomTime ? customEndTime : undefined
      };
      
      await bookingService.create(payload);
      alert('✅ Đặt sân thành công!');
      
      // Auto refresh danh sách slot sau khi đặt
      setSelectedSlotId(null);
      await fetchFieldAndSlots();
      
      // navigate(`/payment/${response.id}`); // Bỏ qua thanh toán hoặc điều hướng nếu cần
    } catch (error: any) {
      console.error('Booking failed', error);
      alert(error.response?.data?.message || '❌ Lỗi đặt sân');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !field) return <div className="spinner"></div>;
  if (!field) return <div>Field not found</div>;

  let totalCost = 0;
  if (useCustomTime && customStartTime && customEndTime) {
     const start = new Date(`2000-01-01T${customStartTime}:00`);
     const end = new Date(`2000-01-01T${customEndTime}:00`);
     const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
     if (diffHours > 0) {
        totalCost = field.pricePerHour * diffHours;
     }
  } else if (!useCustomTime && selectedSlotId) {
     const selectedSlot = availableSlots.find(s => s.time_slot_id === selectedSlotId);
     if (selectedSlot) {
       const start = new Date(`2000-01-01T${selectedSlot.start_time.substring(0,5)}:00`);
       const end = new Date(`2000-01-01T${selectedSlot.end_time.substring(0,5)}:00`);
       let diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
       if (isNaN(diffHours) || diffHours <= 0) diffHours = 1;
       totalCost = field.pricePerHour * diffHours;
     }
  }

  return (
    <div className="page-container" style={{ padding: '4rem 1rem', maxWidth: '1200px', margin: '0 auto' }}>
      <Button variant="outline" className="mb-8 rounded-full border-0 shadow-sm" style={{ padding: '0.5rem 1rem' }} onClick={() => navigate(-1)}>
        &larr; {t('booking.cancel')}
      </Button>
      
      <h1 className="text-3xl font-extrabold mb-8">{t('booking.book')} {field.name}</h1>
      
      <div className="grid grid-cols-1 grid-cols-lg-2 gap-12">
        {/* Left Column - Form */}
        <div>
          <form onSubmit={handleSubmit}>
            <div className="mb-8">
            <h3 className="text-xl font-bold mb-4">Chọn ngày và giờ</h3>
            
            <div className="mb-4">
              <Input 
                label={t('booking.date')} 
                type="date" 
                value={date} 
                onChange={e => setDate(e.target.value)}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-md font-semibold">Khung giờ trống:</h4>
              <button 
                type="button" 
                onClick={() => setUseCustomTime(!useCustomTime)}
                className="text-primary font-semibold underline text-sm"
              >
                {useCustomTime ? 'Chọn từ danh sách' : 'Hoặc tự chọn giờ'}
              </button>
            </div>
            
            {useCustomTime ? (
              <div className="flex gap-4 items-center bg-gray-50 p-4 rounded-xl border border-gray-200">
                <div className="flex-1">
                  <Input 
                    type="time" 
                    label="Giờ bắt đầu" 
                    value={customStartTime} 
                    onChange={e => setCustomStartTime(e.target.value)} 
                    required={useCustomTime}
                  />
                </div>
                <div className="text-xl font-bold mt-6">-</div>
                <div className="flex-1">
                  <Input 
                    type="time" 
                    label="Giờ kết thúc" 
                    value={customEndTime} 
                    onChange={e => setCustomEndTime(e.target.value)} 
                    required={useCustomTime}
                  />
                </div>
              </div>
            ) : isLoading ? (
              <p>Đang tải...</p>
            ) : availableSlots.length > 0 ? (
              <div className="time-slots-container">
                {availableSlots.map((slot: any) => {
                   const start = slot.start_time.includes('T') ? slot.start_time.substring(11, 16) : slot.start_time.substring(0, 5);
                   const end = slot.end_time.includes('T') ? slot.end_time.substring(11, 16) : slot.end_time.substring(0, 5);
                   return (
                    <div 
                      key={slot.time_slot_id}
                      onClick={() => setSelectedSlotId(slot.time_slot_id)}
                      className={`time-slot ${selectedSlotId === slot.time_slot_id ? 'active' : ''}`}
                    >
                      <div className="time-slot-time">{start}</div>
                      <div className="time-slot-label">Đến {end}</div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-red-500">Kín lịch hoặc không có sân trống trong ngày này.</p>
            )}
          </div>

          <div className="border-t pt-6 mb-8">
            <h3 className="text-xl font-bold mb-4">Price details</h3>
            <div className="flex justify-between items-center mb-3">
              <span className="text-base text-secondary">{field.pricePerHour.toLocaleString()} VND / slot</span>
              <span className="text-base">{totalCost > 0 ? totalCost.toLocaleString() : 0} VND</span>
            </div>
            <div className="flex justify-between items-center border-t pt-4 mt-4 font-extrabold text-lg">
              <span>{t('booking.totalAmount')} (VND)</span>
              <span className="text-color-primary">{totalCost > 0 ? totalCost.toLocaleString() : 0} VND</span>
            </div>
          </div>

          <Button 
            type="submit" 
            fullWidth 
            disabled={isSubmitting || (!useCustomTime && !selectedSlotId) || (useCustomTime && (!customStartTime || !customEndTime))} 
            className="btn-primary rounded-lg" 
            style={{ padding: '1rem', fontSize: '1.125rem' }}
          >
            {isSubmitting ? t('booking.processing') : 'Xác nhận đặt sân'}
          </Button>
        </form>
        </div>
        
        {/* Right Column - Images Carousel */}
        <div className="h-full">
          <FieldImagesCarousel imageUrl={field.imageUrl} />
        </div>
      </div>
    </div>
  );
};
