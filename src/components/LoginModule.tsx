import React, { useState, useEffect } from 'react';
import { User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { User as UserType } from '../types';

interface LoginModuleProps {
  onLoginSuccess: (user: UserType) => void;
}

export default function LoginModule({ onLoginSuccess }: LoginModuleProps) {
  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [id, setId] = useState('student123'); // Preset to make review super easy
  const [password, setPassword] = useState('password');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Mouse move effect for background floating orbs
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 30,
        y: (e.clientY / window.innerHeight - 0.5) * 30,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Update default account depending on selected tab
  const handleRoleChange = (newRole: 'student' | 'admin') => {
    setRole(newRole);
    setError('');
    if (newRole === 'admin') {
      setId('admin@edupulse.tech');
    } else {
      setId('student123');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, password, role }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || '登录失败，请重试');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setError(err.message || '网络连接或账号设置错误');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#f8fafc] px-4 md:px-0 font-sans">
      
      {/* Dynamic Background Glass Orbs */}
      <div 
        className="absolute rounded-full filter blur-[80px] bg-blue-100 opacity-60 w-[380px] h-[380px] transition-transform duration-300 pointer-events-none"
        style={{
          transform: `translate(${mousePos.x * 0.8}px, ${mousePos.y * 0.8}px)`,
          top: '-10%',
          left: '-5%',
        }}
      />
      <div 
        className="absolute rounded-full filter blur-[100px] bg-violet-100 opacity-50 w-[450px] h-[450px] transition-transform duration-300 pointer-events-none"
        style={{
          transform: `translate(${mousePos.x * 1.2}px, ${mousePos.y * 1.2}px)`,
          bottom: '-15%',
          right: '-5%',
        }}
      />
      <div 
        className="absolute rounded-full filter blur-[80px] bg-emerald-100 opacity-40 w-[240px] h-[240px] transition-transform duration-300 pointer-events-none"
        style={{
          transform: `translate(${mousePos.x * 0.5}px, ${mousePos.y * 0.5}px)`,
          top: '25%',
          right: '15%',
        }}
      />

      {/* Tech Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, #334155 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      <div className="w-full max-w-[485px] z-10 flex flex-col items-center">
        
        {/* Brand Identity / Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-blue-600 tracking-tight mb-2">
            EduPulse Tech
          </h1>
          <p className="text-sm text-slate-500 font-extrabold tracking-widest uppercase">
            精准学习生态系统
          </p>
        </div>

        {/* login Card */}
        <div className="w-full bg-white rounded-[1.25rem] border border-slate-200/80 p-8 shadow-xl relative overflow-hidden">
          
          {/* Accent top shimmer */}
          <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />

          {/* Role Changer Tabs */}
          <div className="flex border-b border-slate-100 mb-8">
            <button
              onClick={() => handleRoleChange('student')}
              className={`flex-1 py-4 text-sm font-semibold tracking-wider transition-all duration-300 border-b-2 text-center pb-3 ${
                role === 'student'
                  ? 'border-blue-650 text-blue-600 font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
              id="student-login-tab"
            >
              学生登录
            </button>
            <button
              onClick={() => handleRoleChange('admin')}
              className={`flex-1 py-4 text-sm font-semibold tracking-wider transition-all duration-300 border-b-2 text-center pb-3 ${
                role === 'admin'
                  ? 'border-blue-650 text-blue-600 font-extrabold'
                  : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
              id="admin-login-tab"
            >
              管理员登录
            </button>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            
            {/* ID Input */}
            <div className="space-y-2">
              <label className="text-xs uppercase tracking-widest text-slate-500 block font-bold">
                {role === 'admin' ? '管理员邮箱 / ID' : '学号 / 用户名'}
              </label>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <User size={20} />
                </span>
                <input
                  type="text"
                  required
                  value={id}
                  onChange={(e) => setId(e.target.value)}
                  placeholder={role === 'admin' ? 'admin@edupulse.tech ' : '请输入您的 ID'}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-4 pl-12 pr-4 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 transition-all placeholder:text-slate-400 text-sm"
                  id="login-username-input"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs uppercase tracking-widest text-slate-500 font-bold">
                  密码
                </label>
                <a href="#" className="text-xs text-blue-600 hover:text-blue-700 transition-colors font-semibold">
                  忘记密码？
                </a>
              </div>
              <div className="relative group">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors">
                  <Lock size={20} />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-4 pl-12 pr-12 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 transition-all placeholder:text-slate-400 text-sm"
                  id="login-password-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-4 py-3 text-xs">
                {error}
              </div>
            )}

            {/* Remember Me */}
            <div className="flex items-center space-x-3 py-1">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-55 border-slate-300 text-blue-600 focus:ring-blue-500 focus:ring-offset-white"
              />
              <label htmlFor="remember" className="text-sm text-slate-600 font-semibold cursor-pointer select-none">
                在此设备上记住我
              </label>
            </div>

            {/* Security Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 rounded-lg text-white font-bold tracking-wider transition-all duration-300 relative overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-650 hover:shadow-lg hover:brightness-105 active:scale-[0.99] flex items-center justify-center space-x-2"
              id="submit-login-button"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>安全登录</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Social SSO Integrations */}
          <div className="mt-8 pt-8 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400 mb-4 tracking-wider">或通过以下方式继续</p>
            <div className="flex justify-center space-x-4">
              <button className="p-3 rounded-full bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer">
                <img 
                  alt="Google" 
                  className="w-5 h-5 opacity-80" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBGcw36P3-RrJB-5_YCn1Gj9typs6p-G0kcINTMfCcaor9ZxPPv9sLFwy8IBxGo7V0ib6uk6xbskxdTL_H2NnpdD5h2KXu4DnFvyyynUBwQgRm7BM9J_OUx9re3CqpoBOtJ20WxlRxmOC4CN3LiZkmXp1KJdQrVA9AgC6rixUkcQs1QdrnspwPspe-EzarGdobyB35ElLmllEf9NfhK8p1elcCd-cT7W5vDJxcVcXNrx01knZFeYLCIe0-Xw7B39e9SADG3wCjYqx2u"
                />
              </button>
              <button className="p-3 rounded-full bg-slate-50 border border-slate-200 hover:bg-slate-100 transition-all cursor-pointer">
                <img 
                  alt="GitHub" 
                  className="w-5 h-5 opacity-80" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAYuK2WAWoQWH5mds91RbNLljV7jV8t6T5jtMdDd1Z2seokvt5AKksV7xvRc0wDnBUi4FJEGs-x-AsX-GLm9IenYrMI8SjrPH8MHCYa-fdt1cFeF3VoDLhRspoiHg9XsuaF5euZpaoC4vkua_VLAYYuP0uzUtYobuu95ejEYgLRFfVrxwaV7P2cRtUvtkSfdy_4kdon2UYQwIsm8nYZloTthd2O-HE62d0PiGMPWRmrk7-ZgQ4jziTA0WV7tGP8AFjXSPDUmx4TyB44"
                />
              </button>
            </div>
          </div>

        </div>

        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-slate-400 font-semibold">
          © 2026 EduPulse Tech Solutions. 所有系统运行正常。
        </footer>

      </div>
    </div>
  );
}
