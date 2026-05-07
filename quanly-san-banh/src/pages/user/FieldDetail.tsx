import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import type { Field } from '../../types';
import { fieldService } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../../components/ui/Button';

export const FieldDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [field, setField] = useState<Field | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchField = async () => {
      try {
        if (id) {
          const data = await fieldService.getById(id);
          setField(data);
        }
      } catch (error) {
        console.error('Failed to fetch field details', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchField();
  }, [id]);

  if (isLoading) return <div className="spinner"></div>;
  if (!field) return <div className="text-center py-12"><h2>Field not found</h2><Button onClick={() => navigate('/')}>{t('fieldDetail.back')}</Button></div>;

  return (
    <div className="page-container" style={{ padding: '2rem 0' }}>
      <div className="mb-4">
        <h1 className="text-3xl font-extrabold m-0 mb-2">{field.name}</h1>
        <div className="flex items-center gap-4 text-secondary text-sm font-medium">
          <span className="flex items-center gap-1">★ 4.8</span>
          <span className="underline cursor-pointer">{field.location}</span>
        </div>
      </div>

      <div className="mb-8 overflow-hidden rounded-2xl w-full" style={{ height: '50vh', minHeight: '400px' }}>
        <img 
          src={field.imageUrl} 
          alt={field.name} 
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 grid-cols-lg-3 gap-12" style={{ alignItems: 'start' }}>
        <div style={{ gridColumn: 'span 2' }}>
          <div className="border-b pb-6 mb-6">
            <h2 className="text-2xl font-bold mb-2">{t('fieldDetail.about')}</h2>
            <p className="text-base text-secondary" style={{ lineHeight: '1.6' }}>{field.description}</p>
          </div>
        </div>

        <div>
          <div className="card sticky shadow-md" style={{ top: '100px', padding: '1.5rem' }}>
            <div className="flex items-end gap-1 mb-4">
              <span className="text-2xl font-bold text-color-primary">{field.pricePerHour.toLocaleString()} VND</span>
              <span className="text-secondary text-base mb-1">/ {t('home.perHour')}</span>
            </div>
            
            <div className="border rounded-lg p-3 mb-6">
              <div className="text-xs font-bold text-secondary uppercase mb-1">{t('fieldDetail.location')}</div>
              <div className="text-sm font-medium truncate">{field.location}</div>
            </div>
            
            <Link to={`/book/${field.id}`}>
              <Button fullWidth style={{ padding: '1rem', fontSize: '1.125rem' }} className="btn-primary">
                {t('fieldDetail.bookPitch')}
              </Button>
            </Link>
            <p className="text-center text-xs text-secondary mt-4 mb-0">You won't be charged yet</p>
          </div>
        </div>
      </div>
    </div>
  );
};
