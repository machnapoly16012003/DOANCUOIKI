import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'danger';
  fullWidth?: boolean;
  size?: 'small' | 'medium' | 'large';
  style?: React.CSSProperties;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  style,
  ...props 
}) => {
  const baseClass = 'px-5 py-2.5 rounded-lg font-bold transition-all duration-300 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed';
  let variantClass = '';
  if (variant === 'primary') {
    variantClass = 'bg-[#FF2E2E] text-white hover:bg-[#E61C1C] hover:shadow-[0_0_15px_rgba(255,46,46,0.4)] border border-transparent';
  } else if (variant === 'outline') {
    variantClass = 'bg-transparent text-gray-300 border border-[#2A2A2A] hover:text-white hover:bg-[#2A2A2A]';
  } else if (variant === 'danger') {
    variantClass = 'bg-transparent text-[#FF2E2E] border border-[#FF2E2E] hover:bg-[#FF2E2E] hover:text-white hover:shadow-[0_0_15px_rgba(255,46,46,0.4)]';
  }

  const widthClass = fullWidth ? 'w-full' : '';
  
  return (
    <button 
      className={`${baseClass} ${variantClass} ${widthClass} ${className}`.trim()} 
      style={style}
      {...props}
    >
      {children}
    </button>
  );
};
