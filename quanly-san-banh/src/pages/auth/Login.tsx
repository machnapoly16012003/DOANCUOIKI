import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('user@test.com');
  const [password, setPassword] = useState('password');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const data = await authService.login(email, password);
      login(data);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0F0F0F] via-[#1A1A1A] to-[#0F0F0F] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute -top-40 -right-40 w-80 h-80 bg-[#FF2E2E]/5 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-[#FF2E2E]/5 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-14 h-14 bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(255,46,46,0.2)]">
            <span className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-br from-[#FF2E2E] to-white">D</span>
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-white mb-1">{t('auth.welcome')}</h1>
          <p className="text-sm text-gray-400">Đăng nhập để bắt đầu</p>
        </div>

        {/* Card */}
        <div className="bg-[#0F0F0F]/40 backdrop-blur-xl border border-[#2A2A2A]/50 rounded-2xl p-6 shadow-xl">
          {error && <div className="bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#EF4444] px-4 py-2 rounded-lg mb-4 text-xs text-center">{error}</div>}

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <Input 
              label={t('auth.email')} 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input 
              label={t('auth.password')} 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button type="submit" fullWidth disabled={isLoading} className="mt-2">
              {isLoading ? t('auth.loggingIn') : t('auth.loginBtn')}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-[#2A2A2A]/30 text-center text-xs text-gray-400">
            {t('auth.noAccount')} <Link to="/register" className="text-[#FF2E2E] font-semibold hover:text-[#E61C1C] transition-colors">{t('auth.signupBtn')}</Link>
          </div>
        </div>

        {/* Demo Credentials */}
        <div className="mt-6 text-center">
          <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3">Demo Accounts</p>
          <div className="space-y-2 text-xs text-gray-500">
            <div className="bg-[#0F0F0F]/30 py-1.5 px-3 rounded-lg border border-[#2A2A2A]/30">
              <span className="text-white">User:</span> user@test.com / password
            </div>
            <div className="bg-[#0F0F0F]/30 py-1.5 px-3 rounded-lg border border-[#2A2A2A]/30">
              <span className="text-[#FF2E2E]">Admin:</span> admin@test.com / password
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
