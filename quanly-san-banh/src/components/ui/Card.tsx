import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', style, onClick }) => {
  return (
    <div 
      className={`bg-[#1A1A1A]/80 backdrop-blur-md border border-[#2A2A2A] rounded-2xl shadow-lg ${className}`.trim()}
      style={onClick ? { cursor: 'pointer', ...style } : style}
      onClick={onClick}
    >
      {children}
    </div>
  );
};
