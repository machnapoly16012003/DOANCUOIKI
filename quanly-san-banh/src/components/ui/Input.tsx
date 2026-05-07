import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export const Input: React.FC<InputProps> = ({ label, id, className = '', ...props }) => {
  const inputId = id || label.replace(/\s+/g, '-').toLowerCase();
  
  return (
    <div className="flex flex-col gap-2 mb-4 w-full">
      <label htmlFor={inputId} className="text-sm font-semibold text-gray-300">{label}</label>
      <input 
        id={inputId}
        className={`bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#FF2E2E] focus:ring-1 focus:ring-[#FF2E2E] transition-all w-full placeholder-gray-600 ${className}`.trim()}
        {...props}
      />
    </div>
  );
};
