import React, { useState } from 'react';
import { X, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';
import { authHelpers } from '../lib/supabase';

interface SignUpModalProps {
  onClose: () => void;
  onSwitchToLogin: () => void;
}

const SignUpModal: React.FC<SignUpModalProps> = ({ onClose, onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear success message when user starts typing
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Ime je obvezno';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Ime mora imeti vsaj 2 znaka';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email je obvezen';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email ni veljaven';
    }

    if (!formData.password) {
      newErrors.password = 'Geslo je obvezno';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Geslo mora imeti vsaj 6 znakov';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Potrditev gesla je obvezna';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Gesli se ne ujemata';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');
    
    if (validateForm()) {
      handleSignUp();
    }
  };

  const handleSignUp = async () => {
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');

    try {
      const { data, error } = await authHelpers.signUp(
        formData.email,
        formData.password,
        formData.name
      );

      if (error) {
        if (error.message.includes('already registered') || error.message.includes('User already registered')) {
          setErrors({ email: 'Ta email naslov je že registriran' });
        } else if (error.message.includes('Password should be at least 6 characters')) {
          setErrors({ password: 'Geslo mora imeti vsaj 6 znakov' });
        } else if (error.message.includes('Unable to validate email address')) {
          setErrors({ email: 'Email naslov ni veljaven' });
        } else if (error.message.includes('Invalid email')) {
          setErrors({ email: 'Email naslov ni veljaven' });
        } else {
          setErrors({ general: 'Prišlo je do napake pri registraciji. Poskusite znova.' });
          console.error('Supabase signup error:', error);
        }
        return;
      }

      if (data.user) {
        setSuccessMessage('Uspešno ste se registrirali! Dobrodošli v GOS skupnosti.');
        
        // Clear form
        setFormData({
          name: '',
          email: '',
          password: '',
          confirmPassword: ''
        });
        
        // Close modal after 2 seconds to show success message
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Sign up error:', error);
      setErrors({ general: 'Prišlo je do napake. Poskusite znova.' });
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Pridruži se GOS</h2>
            <p className="text-gray-600 text-sm mt-1">Ustvari svoj račun in odkrivaj dogodke</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            disabled={isLoading}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Success message */}
          {successMessage && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
              {successMessage}
            </div>
          )}

          {/* General error message */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {errors.general}
            </div>
          )}

          {/* Name field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Polno ime *
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                disabled={isLoading}
                required
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                placeholder="Vnesite vaše ime"
              />
            </div>
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Email field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email naslov *
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                disabled={isLoading}
                required
                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  errors.email ? 'border-red-500' : 'border-gray-300'
                } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                placeholder="vase.ime@email.com"
              />
            </div>
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Geslo *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                disabled={isLoading}
                required
                minLength={6}
                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  errors.password ? 'border-red-500' : 'border-gray-300'
                } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                placeholder="Vnesite geslo"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            <p className="text-xs text-gray-500 mt-1">Geslo mora imeti vsaj 6 znakov</p>
          </div>

          {/* Confirm Password field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Potrdite geslo *
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                disabled={isLoading}
                required
                className={`w-full pl-10 pr-12 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                placeholder="Ponovite geslo"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={isLoading}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>}
          </div>

          {/* Terms and conditions */}
          <div className="flex items-start space-x-2 pt-2">
            <input
              type="checkbox"
              id="terms"
              disabled={isLoading}
              className="mt-1 w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
              required
            />
            <label htmlFor="terms" className="text-sm text-gray-600">
              Strinjam se s{' '}
              <a href="#" className="text-purple-600 hover:text-purple-700 underline">
                pogoji uporabe
              </a>{' '}
              in{' '}
              <a href="#" className="text-purple-600 hover:text-purple-700 underline">
                pravilnikom o zasebnosti
              </a>
            </label>
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={isLoading}
            className={`w-full bg-gradient-to-r from-purple-600 to-cyan-600 text-white py-3 px-4 rounded-lg hover:from-purple-700 hover:to-cyan-700 transition-all duration-300 transform hover:scale-105 font-medium shadow-lg mt-6 ${
              isLoading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Ustvarjam račun...
              </div>
            ) : (
              'Ustvari račun'
            )}
          </button>

          {/* Login link */}
          <p className="text-center text-sm text-gray-600 mt-4">
            Že imate račun?{' '}
            <button
              type="button"
              disabled={isLoading}
              className="text-purple-600 hover:text-purple-700 font-bold text-base underline bg-purple-50 px-4 py-2 rounded-lg hover:bg-purple-100 transition-all"
              onClick={onSwitchToLogin}
            >
              Prijavite se
            </button>
          </p>
        </form>
      </div>
    </div>
  );
};

export default SignUpModal;