import React, { useState } from 'react';
import { User, Mail, Lock, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

export const AuthForm = ({ mode = 'signin', onSuccess }) => {
  const { signIn, signUp, loading, error, clearError } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    displayName: '',
    department: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFormError('');
    clearError();
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      setFormError('E-posta ve şifre gereklidir');
      return false;
    }

    if (mode === 'signup' && !formData.displayName) {
      setFormError('Ad Soyad gereklidir');
      return false;
    }

    if (formData.password.length < 6) {
      setFormError('Şifre en az 6 karakter olmalıdır');
      return false;
    }

    if (!formData.email.includes('@')) {
      setFormError('Geçerli bir e-posta adresi girin');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      let result;
      
      if (mode === 'signup') {
        result = await signUp(formData.email, formData.password, {
          displayName: formData.displayName,
          department: formData.department
        });
      } else {
        result = await signIn(formData.email, formData.password);
      }

      if (result.success) {
        onSuccess?.();
      }
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '20px'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '40px',
        width: '100%',
        maxWidth: '400px',
        boxShadow: '0 20px 60px rgba(0,0,0,0.15)'
      }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: '60px',
            height: '60px',
            backgroundColor: '#fde8e6',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <User size={30} style={{ color: '#c0392b' }} />
          </div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#2c3e50', marginBottom: '8px' }}>
            Kızılay PMO
          </h1>
          <p style={{ fontSize: '14px', color: '#7f8c8d' }}>
            {mode === 'signin' ? 'Hesabınıza giriş yapın' : 'Yeni hesap oluşturun'}
          </p>
        </div>

        {/* Error Display */}
        {(error || formError) && (
          <div style={{
            backgroundColor: '#fadbd8',
            border: '1px solid #c0392b',
            borderRadius: '6px',
            padding: '12px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <AlertCircle size={16} style={{ color: '#c0392b' }} />
            <span style={{ fontSize: '13px', color: '#c0392b' }}>
              {error || formError}
            </span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === 'signup' && (
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#2c3e50' }}>
                Ad Soyad
              </label>
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="Adınız Soyadınız"
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1.5px solid #e9ecef',
                  borderRadius: '6px',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3498db'}
                onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
              />
            </div>
          )}

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#2c3e50' }}>
              E-posta
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#95a5a6'
              }} />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="ornek@email.com"
                style={{
                  width: '100%',
                  padding: '10px 12px 10px 40px',
                  border: '1.5px solid #e9ecef',
                  borderRadius: '6px',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3498db'}
                onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
              />
            </div>
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#2c3e50' }}>
              Şifre
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#95a5a6'
              }} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="En az 6 karakter"
                style={{
                  width: '100%',
                  padding: '10px 40px 10px 40px',
                  border: '1.5px solid #e9ecef',
                  borderRadius: '6px',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3498db'}
                onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: '#95a5a6'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {mode === 'signup' && (
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '13px', fontWeight: '500', color: '#2c3e50' }}>
                Departman (Opsiyonel)
              </label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleChange}
                placeholder="IT, Yönetim, Mühendislik vb."
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  border: '1.5px solid #e9ecef',
                  borderRadius: '6px',
                  fontSize: '14px',
                  transition: 'all 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3498db'}
                onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: loading ? '#95a5a6' : '#c0392b',
              color: 'white',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              marginBottom: '16px'
            }}
            onMouseOver={(e) => !loading && (e.target.style.backgroundColor = '#e74c3c')}
            onMouseOut={(e) => !loading && (e.target.style.backgroundColor = '#c0392b')}
          >
            {loading ? 'İşleniyor...' : (mode === 'signin' ? 'Giriş Yap' : 'Kayıt Ol')}
          </button>
        </form>

        {/* Footer */}
        <div style={{ textAlign: 'center', fontSize: '13px' }}>
          {mode === 'signin' ? (
            <>
              Hesabınız yok mu?{' '}
              <button
                type="button"
                onClick={() => window.location.href = '/signup'}
                style={{
                  color: '#c0392b',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Kayıt Ol
              </button>
            </>
          ) : (
            <>
              Zaten hesabınız var mı?{' '}
              <button
                type="button"
                onClick={() => window.location.href = '/signin'}
                style={{
                  color: '#c0392b',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                Giriş Yap
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthForm;
