import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { authService } from '../../services/api';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';

export const Register: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      const data = await authService.register(name, email, password);
      login(data);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <Card className="login-card">
        <h2 className="login-title">{t('auth.createAccount')}</h2>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <Input 
            label={t('auth.fullname')} 
            type="text" 
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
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

          <div className="mt-6">
            <Button type="submit" fullWidth disabled={isLoading}>
              {isLoading ? t('auth.signingUp') : t('auth.signupBtn')}
            </Button>
          </div>
        </form>

        <p className="login-footer">
          {t('auth.haveAccount')} <Link to="/login" className="login-link">{t('auth.loginBtn')}</Link>
        </p>
      </Card>
    </div>
  );
};
