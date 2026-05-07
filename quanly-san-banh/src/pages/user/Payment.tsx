import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingService } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../../components/ui/Button';

export const Payment: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePayment = async () => {
    if (!bookingId) return;
    setIsProcessing(true);
    try {
      await bookingService.simulatePayment(bookingId);
      navigate('/history', { state: { successMessage: 'Payment successful! Your booking is confirmed.' } });
    } catch (error) {
      console.error('Payment failed', error);
      alert('Payment failed, please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="page-container flex justify-center" style={{ padding: '4rem 1rem' }}>
      <div className="text-center" style={{ width: '100%', maxWidth: '400px' }}>
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-surface-muted flex items-center justify-center" style={{ width: '80px', height: '80px' }}>
            <span style={{ fontSize: '2.5rem' }}>💳</span>
          </div>
        </div>
        
        <h1 className="text-3xl font-extrabold mb-3">{t('payment.simulate')}</h1>
        <p className="text-secondary mb-8 text-lg">
          {t('payment.subtitle')}
        </p>

        <div className="p-6 mb-8 rounded-2xl bg-surface-muted">
          <p className="text-sm text-secondary uppercase font-bold mb-1">{t('payment.reference')}</p>
          <p className="text-2xl font-extrabold mb-4">#{bookingId?.slice(-6)}</p>
          <p className="text-sm text-secondary m-0">{t('payment.instruction')}</p>
        </div>

        <Button fullWidth onClick={handlePayment} disabled={isProcessing} className="btn-primary rounded-xl mb-3" style={{ padding: '1rem', fontSize: '1.125rem' }}>
          {isProcessing ? t('payment.processing') : t('payment.payNow')}
        </Button>
        <Button variant="outline" fullWidth className="rounded-xl border-0 shadow-sm" style={{ padding: '1rem', fontSize: '1.125rem' }} onClick={() => navigate('/history')}>
          {t('payment.payLater')}
        </Button>
      </div>
    </div>
  );
};
