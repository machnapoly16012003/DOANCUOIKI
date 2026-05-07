import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Field } from '../../types';
import { fieldService } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';

export const Home: React.FC = () => {
  const [fields, setFields] = useState<Field[]>([]);
  const [filteredFields, setFilteredFields] = useState<Field[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [searchTime, setSearchTime] = useState('17:00');
  
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(window.innerWidth < 768 ? 4 : 8);
  
  const { t } = useLanguage();

  useEffect(() => {
    const fetchFields = async () => {
      try {
        const data = await fieldService.getAll();
        setFields(data);
        setFilteredFields(data);
      } catch (error) {
        console.error('Failed to fetch fields', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFields();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setItemsPerPage(window.innerWidth < 768 ? 4 : 8);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const removeAccents = (str: string) => {
    return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  };

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    let result = fields;
    if (searchTerm.trim()) {
      const lowerTerm = removeAccents(searchTerm.toLowerCase());
      result = result.filter(f => 
        removeAccents(f.name.toLowerCase()).includes(lowerTerm) || 
        removeAccents(f.location.toLowerCase()).includes(lowerTerm)
      );
    }
    setFilteredFields(result);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(filteredFields.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentFields = filteredFields.slice(startIndex, startIndex + itemsPerPage);

  if (isLoading) return <div className="spinner"></div>;

  return (
    <>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">Nền tảng đặt sân thể thao số 1 Việt Nam</h1>
          <p className="hero-subtitle">Tìm kiếm, đặt sân nhanh chóng và quản lý lịch chơi dễ dàng cùng Dant Sport.</p>
        </div>
      </section>

      {/* Overlapping Search Box */}
      <div className="search-box-wrapper">
        <form className="search-box" onSubmit={handleSearch}>
          <input 
            type="text" 
            placeholder="Tìm tên sân, khu vực..." 
            className="search-input" 
            style={{ flex: 2 }} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="search-divider"></div>
          <input 
            type="date" 
            className="search-input" 
            value={searchDate}
            onChange={(e) => setSearchDate(e.target.value)}
          />
          <div className="search-divider"></div>
          <input 
            type="time" 
            className="search-input" 
            value={searchTime}
            onChange={(e) => setSearchTime(e.target.value)}
          />
          <div className="search-divider"></div>
          <button type="submit" className="search-btn">Tìm kiếm ngay</button>
        </form>
      </div>

      <div className="container mb-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{t('home.availableFields')}</h2>
        </div>

        <div className="grid grid-cols-1 grid-cols-sm-2 grid-cols-md-3 grid-cols-lg-4">
          {currentFields.map(field => (
            <Link to={`/book/${field.id}`} key={field.id} className="listing-card">
              <div className="listing-image-wrapper">
                <img 
                  src={field.imageUrl} 
                  alt={field.name} 
                  className="listing-image"
                />
              </div>
              <div className="listing-card-content">
                <div className="listing-category">SÂN BÓNG ĐÁ</div>
                <h3 className="listing-title">{field.name}</h3>
                
                <div className="listing-location">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: '2px' }}>
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                  <span className="truncate">{field.location}</span>
                </div>
                
                <div className="listing-footer">
                  <span className="text-sm text-secondary">Giá từ</span>
                  <div className="listing-price">{field.pricePerHour.toLocaleString()}đ<span className="text-sm text-secondary font-normal"> / giờ</span></div>
                </div>
              </div>
            </Link>
          ))}
          {filteredFields.length === 0 && <p className="text-secondary">{t('home.noFields')}</p>}
        </div>

        {/* Pagination UI */}
        {totalPages > 1 && (
          <div className="pagination-container">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="pagination-btn"
            >
              Trước
            </button>
            
            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNumber = idx + 1;
              if (
                totalPages <= 5 ||
                pageNumber === 1 ||
                pageNumber === totalPages ||
                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)
              ) {
                return (
                  <button
                    key={idx}
                    onClick={() => setCurrentPage(pageNumber)}
                    className={`pagination-btn ${currentPage === pageNumber ? 'active' : ''}`}
                  >
                    {pageNumber}
                  </button>
                );
              } else if (
                pageNumber === currentPage - 2 ||
                pageNumber === currentPage + 2
              ) {
                return <span key={idx} className="pagination-ellipsis">...</span>;
              }
              return null;
            })}

            <button 
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="pagination-btn"
            >
              Sau
            </button>
          </div>
        )}
      </div>
    </>
  );
};
