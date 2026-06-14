import React, { useState, useEffect } from 'react';
import { BookOpen, User as UserIcon, LogOut, Award, Settings, Bell, Sparkles, Activity, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, SubjectName, SystemAnnouncement } from './types';
import LoginModule from './components/LoginModule';
import StudentHome from './components/StudentHome';
import PracticeMode from './components/PracticeMode';
import ExamMode from './components/ExamMode';
import PerformanceDashboard from './components/PerformanceDashboard';
import AdminPortal from './components/AdminPortal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Student views: 'home' | 'stats' | 'practice' | 'test'
  // Admin views: 'admin'
  const [activeView, setActiveView] = useState<'home' | 'stats' | 'practice' | 'test' | 'admin'>('home');
  const [selectedSubject, setSelectedSubject] = useState<SubjectName | null>(null);
  
  // System general notifications
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);

  // Fetch initial state & notifications from Server
  const loadConfiguration = async () => {
    try {
      const res = await fetch('/api/announcements');
      if (res.ok) {
        const list = await res.json();
        setAnnouncements(list);
      }
    } catch (err) {
      console.warn('Network fetching notifications failed:', err);
    }
  };

  useEffect(() => {
    loadConfiguration();
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    if (user.role === 'admin' || user.role === 'editor') {
      setActiveView('admin');
    } else {
      setActiveView('home');
    }
    loadConfiguration(); // Refresh alerts list
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedSubject(null);
    setActiveView('home');
  };

  const handleSelectSubject = (subject: SubjectName, mode: 'practice' | 'test') => {
    setSelectedSubject(subject);
    setActiveView(mode);
  };

  // If user is not authenticated, render Login Gate
  if (!currentUser) {
    return <LoginModule onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col font-sans transition-all duration-300 antialiased selection:bg-[#0066ff] selection:text-white pb-12">
      
      {/* Upper Navigation Header Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between">
          
          {/* Logo and online status */}
          <div className="flex items-center gap-3">
            <span 
              onClick={() => {
                if (currentUser.role === 'student') setActiveView('home');
                else setActiveView('admin');
              }} 
              className="font-black text-slate-900 hover:text-blue-600 transition-colors cursor-pointer tracking-wider flex items-center gap-2 text-sm"
            >
              EduPulse Tech
            </span>
            <div className="hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-600 text-[9px] font-bold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              <span>智能云联接入</span>
            </div>
          </div>

          {/* Quick Tab Menus (Student specific) */}
          {currentUser.role === 'student' && (
            <nav className="flex space-x-1" id="student-main-nav">
              <button
                onClick={() => { setActiveView('home'); setSelectedSubject(null); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeView === 'home' || activeView === 'practice' || activeView === 'test'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:text-slate-805 hover:bg-slate-50/50'
                }`}
              >
                学习工作台
              </button>
              <button
                onClick={() => { setActiveView('stats'); setSelectedSubject(null); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeView === 'stats'
                    ? 'bg-slate-100 text-slate-900'
                    : 'text-slate-500 hover:text-slate-805 hover:bg-slate-50/50'
                }`}
              >
                提分评估中心
              </button>
            </nav>
          )}

          {/* Controls, Announcements Bell, User Profiler card */}
          <div className="flex items-center gap-4">
            
            {/* Realtime announcements notices list toggle dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotificationMenu(!showNotificationMenu);
                  loadConfiguration(); // Refresh alerts
                }}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 transition-colors flex items-center justify-center text-slate-600 relative border border-slate-200"
                id="announcements-toggle-bell"
              >
                <Bell size={18} />
                {announcements.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full" />
                )}
              </button>

              <AnimatePresence>
                {showNotificationMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-3 w-80 bg-white border border-slate-200 rounded-2xl shadow-xl p-4 overflow-hidden z-50 text-xs"
                  >
                    <div className="flex justify-between items-center pb-2.5 border-b border-slate-100 mb-3">
                      <span className="font-bold text-slate-900 text-sm">系统实时公告推送 ({announcements.length}条)</span>
                      <button 
                        onClick={() => setShowNotificationMenu(false)}
                        className="text-slate-400 hover:text-slate-700"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {announcements.map((item) => (
                        <div 
                          key={item.id} 
                          className={`p-3 rounded-xl border ${
                            item.type === 'warning' ? 'bg-rose-50 border border-rose-100 text-rose-700' :
                            item.type === 'success' ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' :
                            'bg-blue-50 border border-blue-100 text-blue-700'
                          }`}
                        >
                          <p className="font-bold text-slate-900 mb-1">{item.title}</p>
                          <p className="opacity-80 leading-relaxed text-[11px] mb-1.5">{item.content}</p>
                          <p className="text-[10px] text-slate-450 text-right font-semibold">
                            - {item.sender}
                          </p>
                        </div>
                      ))}
                      {announcements.length === 0 && (
                        <p className="text-center text-slate-400 py-8">目前暂时没有新的全校公告</p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* User Profile Card and Logout */}
            <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
              <img 
                src={currentUser.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/placeholder'} 
                alt={currentUser.name} 
                className="w-8 h-8 rounded-full border border-slate-200 bg-slate-100 object-cover"
              />
              <div className="hidden md:block text-left text-xs">
                <p className="font-bold text-slate-900 flex items-center gap-1">
                  <span>{currentUser.name}</span>
                  {currentUser.role === 'admin' && (
                    <ShieldCheck size={14} className="text-rose-500 shrink-0" />
                  )}
                </p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">
                  {currentUser.role === 'admin' ? '系统主控官' : '高三中考备考'}
                </p>
              </div>

              <button
                onClick={handleLogout}
                className="w-10 h-10 rounded-full bg-slate-100 hover:bg-rose-50 text-slate-500 hover:text-rose-600 border border-slate-200 ml-1"
                title="退出登录"
                id="logout-btn"
              >
                <LogOut size={16} />
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Container Stage Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 w-full flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView + (selectedSubject || '')}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="w-full"
          >
            {/* View routing */}
            {currentUser.role === 'admin' || currentUser.role === 'editor' ? (
              /* Admin views */
              <AdminPortal adminUser={currentUser} />
            ) : (
              /* Student views */
              <>
                {activeView === 'home' && (
                  <StudentHome user={currentUser} onSelectSubject={handleSelectSubject} />
                )}
                
                {activeView === 'stats' && (
                  <PerformanceDashboard user={currentUser} />
                )}

                {activeView === 'practice' && selectedSubject && (
                  <PracticeMode 
                    user={currentUser} 
                    subject={selectedSubject} 
                    onBack={() => { setActiveView('home'); setSelectedSubject(null); }} 
                  />
                )}

                {activeView === 'test' && selectedSubject && (
                  <ExamMode 
                    user={currentUser} 
                    subject={selectedSubject} 
                    onBack={() => { setActiveView('home'); setSelectedSubject(null); }} 
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </main>

    </div>
  );
}
