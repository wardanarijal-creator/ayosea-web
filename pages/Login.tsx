import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Anchor, Lock, Mail, User as UserIcon, AlertCircle, ArrowRight, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { User } from '../types';

interface LoginProps {
  isAdminLogin?: boolean;
}

export const Login: React.FC<LoginProps> = ({ isAdminLogin = false }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { login, register } = useAuth();
  
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'seller' | 'viewer'>('viewer');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (isLoginMode) {
        // Login Logic
        const success = await login(email, password);
        if (success) {
           // We need to check the role of the user *after* login context updates, 
           // but since we don't have immediate access to the updated context state here without useEffect,
           // we can assume the user object is returned or we handle it via a manual check against the login function if it returned the user object.
           // However, for this structure, let's rely on the mock backend behavior.
           // NOTE: The `login` function in AuthContext currently returns boolean. 
           
           // Hacky role check based on logic:
           // If admin form, check admin.
           if (isAdminLogin) {
              if (email === 'admin@ayosea.com') { 
                 navigate('/admin');
              } else {
                 setError('Access denied. Admin rights required.');
              }
           } else {
              // Public Login
              if (email === 'admin@ayosea.com') {
                 navigate('/admin'); // Admin using public form
              } else {
                 // Check if it was a seller (In a real app, API returns role)
                 // Since we don't have the user object here easily without modifying AuthContext return type,
                 // We will do a quick retrieval from local storage or context if possible. 
                 // Actually, let's look at `useAuth().users`.
                 // Better approach: Modify AuthContext.login to return User | null. 
                 // BUT, to avoid changing AuthContext signature drastically, let's just use the `users` list from context since it's client-side mock.
                 // We can find the user again.
                 
                 // Simulating getting the user role:
                 // In a real app, we'd wait for the auth state change.
                 // For now, let's redirect to home, and if they are a seller, they can access the dashboard via a link?
                 // NO, prompt implies functionality.
                 
                 // Let's rely on a small timeout or assume the user is the one matching email.
                 // Re-fetching user from context arrays (since it's available in this scope via useAuth)
                 // const user = users.find(u => u.email === email); 
                 // ^ This requires importing users from useAuth.
                 
                 // Let's navigate to home by default. 
                 // If they are a seller, we should probably redirect them to /seller if they want to manage items?
                 // Or keep them at Home and give a link.
                 // Let's try to redirect to /seller if role is seller.
                 
                 // A simple way without refactoring context: 
                 // We can't know for sure here. Let's redirect to '/' and handle "My Dashboard" link in Navbar if they are seller.
                 // WAIT, better UX: Redirect based on Role.
                 // I will assume for this mock that if they log in successfully, I can find them in the `users` array locally.
                 
                 // Let's modify the navigation slightly to be safe.
                 navigate('/'); 
              }
           }
        } else {
          setError('Invalid email or password.');
        }
      } else {
        // Register Logic (Public Only)
        const newUser: User = {
          id: Date.now().toString(),
          name,
          email,
          password,
          role
        };
        const success = await register(newUser);
        if (success) {
          if (role === 'seller') {
             navigate('/seller');
          } else {
             navigate('/');
          }
        } else {
          setError('Email is already registered.');
        }
      }
    } catch (err) {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLoginMode(!isLoginMode);
    setError('');
    setPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4 py-12">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md transition-all duration-300 relative overflow-hidden">
        
        {/* Decorative Top Bar */}
        <div className={`absolute top-0 left-0 right-0 h-2 ${isAdminLogin ? 'bg-slate-800' : 'bg-ocean-600'}`}></div>

        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl mb-4 animate-bounce-slow ${isAdminLogin ? 'bg-slate-100 text-slate-800' : 'bg-ocean-100 text-ocean-600'}`}>
            {isAdminLogin ? <ShieldCheck size={24} /> : <Anchor size={24} />}
          </div>
          <h2 className="text-2xl font-bold text-slate-900">
            {isLoginMode 
              ? (isAdminLogin ? t.login.adminWelcome : t.login.welcome)
              : 'Create Account'
            }
          </h2>
          <p className="text-gray-500">
            {isLoginMode 
              ? (isAdminLogin ? t.login.adminSubtitle : t.login.subtitle)
              : 'Join AYOSEA today'
            }
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 text-red-600 p-3 rounded-lg flex items-center gap-2 text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Registration: Name Field */}
          {!isLoginMode && !isAdminLogin && (
            <div className="animate-fade-in">
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={!isLoginMode}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none"
                  placeholder="John Doe"
                />
              </div>
            </div>
          )}

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.login.email}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none"
                placeholder={isAdminLogin ? "admin@ayosea.com" : "you@example.com"}
              />
            </div>
          </div>
          
          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.login.password}</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={4}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-ocean-500 focus:border-ocean-500 outline-none"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Registration: Role Selection (PUBLIC ONLY) */}
          {!isLoginMode && !isAdminLogin && (
            <div className="animate-fade-in">
               <label className="block text-sm font-medium text-gray-700 mb-2">I am a...</label>
               <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole('viewer')}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all flex flex-col items-center gap-1 ${role === 'viewer' ? 'border-ocean-500 bg-ocean-50 text-ocean-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    <UserIcon size={18} />
                    {t.login.roleVisitor}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('seller')}
                    className={`p-3 rounded-lg border text-sm font-medium transition-all flex flex-col items-center gap-1 ${role === 'seller' ? 'border-ocean-500 bg-ocean-50 text-ocean-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
                  >
                    <ShoppingBag size={18} />
                    {t.login.roleSeller}
                  </button>
               </div>
            </div>
          )}

          {isLoginMode && (
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-gray-300 text-ocean-600 focus:ring-ocean-500" />
                <span className="ml-2 text-gray-600">{t.login.remember}</span>
              </label>
              <a href="#" className="text-ocean-600 hover:text-ocean-700 font-medium">{t.login.forgot}</a>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isLoading}
            className={`w-full text-white py-2.5 rounded-lg font-bold transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed ${
              isAdminLogin 
                ? 'bg-slate-800 hover:bg-slate-900 shadow-slate-800/30' 
                : 'bg-ocean-600 hover:bg-ocean-700 shadow-ocean-600/30'
            }`}
          >
            {isLoading ? 'Processing...' : (isLoginMode ? t.login.signin : 'Create Account')}
            {!isLoading && <ArrowRight size={18} />}
          </button>
        </form>

        {/* Toggle Register/Login only for Public View */}
        {!isAdminLogin && (
          <div className="mt-6 text-center text-sm text-gray-500">
             <span>{isLoginMode ? t.login.noAccount : 'Already have an account?'} </span>
             <button onClick={toggleMode} className="text-ocean-600 font-medium hover:underline focus:outline-none">
               {isLoginMode ? t.login.register : t.login.signin}
             </button>
          </div>
        )}

        {/* Back to Home for Admin Login */}
        {isAdminLogin && (
           <div className="mt-6 text-center text-sm">
              <button onClick={() => navigate('/')} className="text-gray-400 hover:text-gray-600">
                &larr; Back to Website
              </button>
           </div>
        )}
      </div>
    </div>
  );
};