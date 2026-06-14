import React from 'react';
import { BookOpen, Timer, Award, TrendingUp, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { User, SubjectName, SUBJECT_GRADIENTS, SUBJECT_ICONS } from '../types';

interface StudentHomeProps {
  user: User;
  onSelectSubject: (subject: SubjectName, mode: 'practice' | 'test') => void;
}

export default function StudentHome({ user, onSelectSubject }: StudentHomeProps) {
  const [activeTab, setActiveTab] = React.useState<'practice' | 'test'>('practice');

  // Available subjects matching product catalog
  const subjects: SubjectName[] = [
    '语文', '数学', '英语', '物理', '政治', '历史', '生物', '化学', '地理'
  ];

  return (
    <div className="w-full text-slate-800">
      {/* Hero Welcome Unit */}
      <header className="mb-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight mb-2"
              id="student-welcome-title"
            >
              欢迎回来，{user.name} 同学！
            </motion.h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-2xl font-medium">
              你今天已经高效完成了规划任务的 <span className="text-blue-600 font-extrabold">85%</span>。保持专注状态，中考提分势在必得！
            </p>
          </div>

          {/* Toggle Daily practice vs test mode */}
          <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200/80 shadow-inner">
            <button
              onClick={() => setActiveTab('practice')}
              className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase transition-all duration-300 cursor-pointer ${
                activeTab === 'practice'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'
              }`}
              id="toggle-practice-tab"
            >
              每日练习
            </button>
            <button
              onClick={() => setActiveTab('test')}
              className={`px-6 py-2.5 rounded-lg text-xs font-bold uppercase transition-all duration-300 cursor-pointer ${
                activeTab === 'test'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-500 hover:bg-slate-200/50 hover:text-slate-700'
              }`}
              id="toggle-test-tab"
            >
              每周测试
            </button>
          </div>
        </div>

        {/* Dynamic Study Logs Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          {/* Stat 1: Study Time */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-4 hover:bg-slate-50/50 shadow-sm hover:shadow transition-all">
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-500 shadow-[0_0_15px_rgba(0,102,255,0.2)] flex items-center justify-center text-white">
              <Timer size={24} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">今日学时记录</p>
              <p className="text-2xl font-extrabold text-slate-900">4小时 20分</p>
            </div>
          </div>

          {/* Stat 2: Mastered Nodes */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-4 hover:bg-slate-50/50 shadow-sm hover:shadow transition-all">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
              <BookOpen size={24} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">核心知识点突破</p>
              <p className="text-2xl font-extrabold text-slate-900">12 / 15 个</p>
            </div>
          </div>

          {/* Stat 3: Increment Percent */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center gap-4 hover:bg-slate-50/50 shadow-sm hover:shadow transition-all">
            <div className="w-12 h-12 rounded-lg bg-violet-50 border border-violet-100 flex items-center justify-center text-violet-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400 font-bold">预计提分增长率</p>
              <p className="text-2xl font-extrabold text-emerald-600">+14.2%</p>
            </div>
          </div>
        </div>
      </header>

      {/* 9 Subjects Portal Grid */}
      <section className="mb-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-950 tracking-tight">学科学情门户</h2>
            <p className="text-xs text-slate-500 mt-1">每个板块包含诊断练习与历年模考试卷，点击选择科目即可启动考题</p>
          </div>
          <button className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-750 hover:underline font-bold uppercase tracking-wider cursor-pointer">
            点击立即诊断学情
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {subjects.map((sub, index) => {
            const mastery = user.subjectsPerformance?.[sub] || 60;
            const bgGradient = SUBJECT_GRADIENTS[sub];
            const iconName = SUBJECT_ICONS[sub];

            return (
              <motion.div
                key={sub}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                onClick={() => onSelectSubject(sub, activeTab)}
                className="bg-white border border-slate-200 rounded-2xl p-6 group hover:bg-slate-50/50 hover:border-blue-400/50 hover:shadow-md transition-all duration-300 cursor-pointer relative overflow-hidden flex flex-col justify-between min-h-[160px]"
                id={`subject-card-${sub}`}
              >
                {/* Floating translucent background glyph */}
                <div className="absolute top-2 right-2 p-2 opacity-[0.05] group-hover:opacity-[0.08] group-hover:scale-110 transition-all text-slate-800 text-7xl select-none">
                  <span className="material-symbols-outlined text-7xl">{iconName}</span>
                </div>

                <div className="flex items-center gap-3 mb-6">
                  {/* Subject icon badge */}
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
                    style={{ background: bgGradient }}
                  >
                    <span className="material-symbols-outlined text-lg">{iconName}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight group-hover:text-blue-600 transition-colors">
                      {sub}
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      {activeTab === 'practice' ? '沉浸式智能刷题' : '试卷模拟大联考'}
                    </p>
                  </div>
                </div>

                {/* Subject progress bar inside DB */}
                <div className="mt-auto">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-xs text-slate-500 font-semibold">当前掌握进度</span>
                    <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-650 transition-colors">{mastery}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-1000"
                      style={{ 
                        width: `${mastery}%`,
                        background: bgGradient
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Bottom Interactive Advancing Banner */}
      <section className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-600 to-indigo-650 p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl text-white">
        <div className="relative z-10 text-center md:text-left">
          <h2 className="text-2xl font-extrabold text-white mb-3">
            智学系统深度护航中考
          </h2>
          <p className="text-sm text-blue-100/90 max-w-lg mb-8 leading-relaxed font-medium">
            EduPulse 收集并精算近五年来各省市满分考卷，智能定位您的易错点并形成错题回龙训练，真正助您突破学习分水岭。
          </p>
          <div className="flex flex-wrap gap-4 justify-center md:justify-start">
            <button className="px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider text-indigo-600 bg-white hover:bg-slate-50 shadow transition-transform duration-300 hover:scale-[1.03] active:scale-95 cursor-pointer">
              立即探索优质课件
            </button>
            <button className="px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider text-blue-105 border border-white/20 hover:bg-white/10 transition-colors cursor-pointer">
              在线答疑申请
            </button>
          </div>
        </div>

        {/* Video placeholder element */}
        <div className="relative w-full max-w-[340px] aspect-video rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-slate-950">
          <img 
            alt="Study space visualization" 
            className="w-full h-full object-cover grayscale brightness-50 contrast-125 pointer-events-none"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBw0V5Y08x_zNpAiDFGm5SwBPc3i3vSHZylnBoqxRf0_Ewie4MWh1r7W7QZQscALCpOTXgTgNKWMTgabH0HTQv-XIqr5bN0-_XWII4ddy28ATz8-tZmXqBIcWxKUPoemoLe1C8zVgAgKnsItpn2qW1t2tksQJ9IOQOW35QFA1T2Fi46u9xQ_qkrBxfnH6-LaJ3-CEFXfFnrcrEkK_AFnEcCAjAJVXHjq1Ufn_KrsN7VQW_7mXm9zGXBU4BJq0MpC_OxyxY1hs9mZ2OQ"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[2px]">
            <button className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-600 to-indigo-650 flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all cursor-pointer">
              <span className="material-symbols-outlined text-2xl pl-1">play_arrow</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
