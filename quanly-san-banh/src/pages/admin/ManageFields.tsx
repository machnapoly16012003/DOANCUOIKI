import React, { useEffect, useState, useCallback } from 'react';
import type { Field } from '../../types';
import { fieldService } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { Input } from '../../components/ui/Input';

export const ManageFields: React.FC = () => {
  const [fields, setFields] = useState<Field[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useLanguage();

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [pricePerHour, setPricePerHour] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  const fetchFields = useCallback(async () => {
    try {
      const data = await fieldService.getAll();
      setFields(data);
    } catch (error) {
      console.error('Failed to fetch fields', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFields();
  }, [fetchFields]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this field?')) {
      try {
        await fieldService.delete(id);
        fetchFields(); // Reload data
      } catch (error) {
        console.error(error);
        alert('Failed to delete field');
      }
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setLocation('');
    setPricePerHour(0);
    setDescription('');
    setImageUrl('');
    setIsModalOpen(true);
  };

  const openEditModal = (field: Field) => {
    setEditingId(field.id);
    setName(field.name);
    setLocation(field.location);
    setPricePerHour(field.pricePerHour);
    setDescription(field.description);
    setImageUrl(field.imageUrl);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await fieldService.update(editingId, { name, location, pricePerHour, description, imageUrl });
      } else {
        await fieldService.create({ name, location, pricePerHour, description, imageUrl });
      }
      closeModal();
      fetchFields();
    } catch (error: unknown) {
      const message =
        typeof error === 'object' && error !== null && 'response' in error && (error as any).response?.data?.message
          ? (error as any).response.data.message
          : error instanceof Error
          ? error.message
          : 'Operation failed, please try again';
      console.error('Field save failed:', error);
      alert(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="spinner"></div>;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-8 bg-[#FF2E2E] rounded-full shadow-[0_0_10px_rgba(255,46,46,0.5)]"></div>
          <h2 className="text-2xl md:text-3xl font-black text-white uppercase tracking-tight">{t('manageFields.title')}</h2>
        </div>
        <button 
          onClick={openAddModal}
          className="bg-[#FF2E2E] text-white font-bold py-2.5 px-6 rounded-xl hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all flex items-center gap-2"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          {t('manageFields.addBtn')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
        {fields.map(field => (
          <div key={field.id} className="bg-[#1A1A1A] border border-[#2A2A2A] rounded-2xl overflow-hidden hover:border-[#FF2E2E]/50 transition-all shadow-lg group flex flex-col">
            <div className="relative aspect-video overflow-hidden">
              <img 
                src={field.imageUrl || 'https://images.unsplash.com/photo-1459865264687-595d652de67e?auto=format&fit=crop&q=80&w=800'} 
                alt={field.name} 
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A1A1A] to-transparent opacity-80"></div>
              <div className="absolute bottom-4 left-4 right-4">
                <h3 className="text-xl font-black text-white mb-1 group-hover:text-[#FF2E2E] transition-colors">{field.name}</h3>
                <div className="flex items-center text-gray-300 text-sm gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FF2E2E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  <span className="truncate">{field.location}</span>
                </div>
              </div>
            </div>
            
            <div className="p-5 flex flex-col flex-1">
              <div className="font-bold text-xl text-[#FF2E2E] mb-4">
                {field.pricePerHour.toLocaleString()} <span className="text-sm font-normal text-gray-500">VND/h</span>
              </div>
              
              <div className="mt-auto flex gap-3 pt-4 border-t border-[#2A2A2A]">
                <button 
                  className="flex-1 bg-[#0F0F0F] text-white border border-[#2A2A2A] hover:bg-[#2A2A2A] font-bold py-2 px-4 rounded-xl transition-colors text-sm"
                  onClick={() => openEditModal(field)}
                >
                  {t('manageFields.edit')}
                </button>
                <button 
                  className="flex-1 bg-[#EF4444]/10 text-[#EF4444] border border-[#EF4444]/30 hover:bg-[#EF4444] hover:text-white font-bold py-2 px-4 rounded-xl transition-all text-sm hover:shadow-[0_0_10px_rgba(239,68,68,0.4)]"
                  onClick={() => handleDelete(field.id)}
                >
                  {t('manageFields.delete')}
                </button>
              </div>
            </div>
          </div>
        ))}
        {fields.length === 0 && (
          <div className="col-span-full py-16 text-center bg-[#1A1A1A]/50 backdrop-blur-md rounded-3xl border border-[#2A2A2A] relative overflow-hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-[#FF2E2E]/5 rounded-full blur-[80px]"></div>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#4B5563" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 relative z-10"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="3" y1="9" x2="21" y2="9"></line><line x1="9" y1="21" x2="9" y2="9"></line></svg>
            <p className="text-gray-400 text-lg relative z-10">{t('manageFields.noFields')}</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#0F0F0F]/80 backdrop-blur-sm z-50 flex justify-center items-center p-4">
          <div className="bg-[#1A1A1A] w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[#2A2A2A] shadow-2xl relative">
            <button 
              onClick={closeModal}
              className="absolute top-6 right-6 text-gray-500 hover:text-white transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
            
            <div className="p-8">
              <h3 className="text-2xl font-black text-white mb-6 border-b border-[#2A2A2A] pb-4 flex items-center gap-3">
                <div className="w-2 h-6 bg-[#FF2E2E] rounded-full"></div>
                {editingId ? t('manageFields.modalEdit') : t('manageFields.modalAdd')}
              </h3>
              
              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                <Input 
                  label={t('manageFields.fieldName')} 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                  placeholder="VD: Sân A - Sân 5 người"
                />
                <Input 
                  label={t('manageFields.location')} 
                  value={location} 
                  onChange={(e) => setLocation(e.target.value)} 
                  required 
                  placeholder="VD: Quận 1, TP.HCM"
                />
                <div className="grid grid-cols-1 gap-5">
                  <Input 
                    label={t('manageFields.price')} 
                    type="number" 
                    value={pricePerHour} 
                    onChange={(e) => setPricePerHour(Number(e.target.value))} 
                    required 
                    placeholder="200000"
                  />
                </div>
                <div className="bg-[#0F0F0F] p-5 rounded-2xl border border-[#2A2A2A]">
                  <label className="text-sm font-bold text-gray-400 block mb-3">{t('manageFields.image')}</label>
                  <input 
                    type="file" 
                    accept="image/*"
                    className="block w-full text-sm text-gray-400 file:mr-4 file:py-2.5 file:px-6 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#FF2E2E]/10 file:text-[#FF2E2E] hover:file:bg-[#FF2E2E]/20 cursor-pointer transition-colors"
                    onChange={handleImageUpload} 
                    required={!imageUrl}
                  />
                  {imageUrl && (
                    <div className="mt-4 relative rounded-xl overflow-hidden border border-[#2A2A2A]">
                      <img src={imageUrl} alt="Preview" className="w-full h-40 object-cover" />
                      <div className="absolute top-2 right-2 bg-[#22c55e] text-white text-xs font-bold px-2 py-1 rounded shadow-lg">
                        {t('manageFields.imageSelected')}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-300">{t('manageFields.description')}</label>
                  <textarea 
                    className="w-full bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF2E2E] focus:ring-1 focus:ring-[#FF2E2E] transition-all placeholder-gray-600 resize-none" 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    required
                    rows={4}
                    placeholder="Nhập mô tả chi tiết về sân bóng..."
                  />
                </div>

                <div className="flex gap-3 mt-4 pt-6 border-t border-[#2A2A2A]">
                  <button 
                    type="button" 
                    className="flex-1 bg-transparent border border-[#2A2A2A] text-gray-300 font-bold py-3 px-6 rounded-xl hover:bg-[#2A2A2A] hover:text-white transition-all"
                    onClick={closeModal}
                  >
                    {t('manageFields.cancel')}
                  </button>
                  <button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="flex-1 bg-[#FF2E2E] text-white font-bold py-3 px-6 rounded-xl hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                  >
                    {isSubmitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : t('manageFields.save')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
