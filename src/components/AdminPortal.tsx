import React, { useState, useEffect } from 'react';
import { Plus, Users, BookOpen, Send, Clock, Shield, Search, Filter, CheckCircle, Trash, TrendingUp, Award, BarChart2, AlertTriangle, CheckSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Question, SubjectName, SystemAnnouncement } from '../types';

interface AdminPortalProps {
  adminUser: User;
}

export default function AdminPortal({ adminUser }: AdminPortalProps) {
  const [activeAdminSubTab, setActiveAdminSubTab] = useState<'questions' | 'students' | 'notices'>('questions');
  
  // State from backend
  const [dbStats, setDbStats] = useState<any>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [announcements, setAnnouncements] = useState<SystemAnnouncement[]>([]);
  const [questionsList, setQuestionsList] = useState<Question[]>([]);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<SubjectName | 'all'>('all');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'all' | 'practice' | 'test'>('all');

  // New Question Form Status
  const [newSubject, setNewSubject] = useState<SubjectName>('数学');
  const [newType, setNewType] = useState<'practice' | 'test'>('practice');
  const [newText, setNewText] = useState('');
  const [newOptionsStr, setNewOptionsStr] = useState('选项一,选项二,选项三,选项四');
  const [newCorrect, setNewCorrect] = useState('A');
  const [newExplanation, setNewExplanation] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<'简单' | '中等' | '困难'>('中等');
  const [newTopic, setNewTopic] = useState('');

  // New Notice Form Status
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeType, setNoticeType] = useState<'info' | 'warning' | 'success'>('info');

  const [formSuccessMessage, setFormSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Fetch Admin Stats & lists
  const loadAdminDb = async () => {
    try {
      const statsRes = await fetch('/api/db-state');
      if (statsRes.ok) {
        const stats = await statsRes.json();
        setDbStats(stats);
        setAnnouncements(stats.announcements || []);
      }

      const usersRes = await fetch('/api/users');
      if (usersRes.ok) {
        const users = await usersRes.json();
        setUsersList(users);
      }

      const questionsRes = await fetch('/api/questions');
      if (questionsRes.ok) {
        const questions = await questionsRes.json();
        setQuestionsList(questions);
      }
    } catch (err) {
      console.warn('Backend load err:', err);
    }
  };

  useEffect(() => {
    loadAdminDb();
  }, []);

  const handleCreateQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText || !newExplanation || !newTopic) {
      alert('请确保题干、解析和考点完整填写');
      return;
    }
    setSubmitting(true);
    try {
      const optionsArray = newOptionsStr.split(',').map(s => s.trim());
      if (optionsArray.length !== 4) {
        alert('请输入恰好 4 个英文逗号分隔的选项（例如：微积分,线代,高数,几何）');
        setSubmitting(false);
        return;
      }

      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: newSubject,
          type: newType,
          questionText: newText,
          options: optionsArray,
          correctAnswer: newCorrect.toUpperCase(),
          explanation: newExplanation,
          difficulty: newDifficulty,
          topic: newTopic
        })
      });

      if (!res.ok) throw new Error('Failed to insert question');

      setFormSuccessMessage('✅ 恭喜，该考纲试卷精编新题已成功录入系统题库！');
      setNewText('');
      setNewExplanation('');
      setNewTopic('');
      await loadAdminDb();
      
      setTimeout(() => setFormSuccessMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || '录入失败，检查后台网络');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle || !noticeContent) {
      alert('通知标题和具体通文内容不能为空');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: noticeTitle,
          content: noticeContent,
          type: noticeType,
          sender: adminUser.name
        })
      });

      if (!res.ok) throw new Error('Publish announcement failure');

      setFormSuccessMessage('✅ 全校级教学通知公告成功面向全体成员静默推送发布！');
      setNoticeTitle('');
      setNoticeContent('');
      await loadAdminDb();

      setTimeout(() => setFormSuccessMessage(''), 4000);
    } catch (err: any) {
      alert(err.message || '发布通知失败');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateRole = async (userId: string, targetRole: string) => {
    try {
      const res = await fetch('/api/users/update-role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role: targetRole })
      });
      if (!res.ok) throw new Error('Role update failed');
      
      alert(`用户 ID 为 ${userId} 的系统分配权限已成功修改为: ${targetRole}`);
      await loadAdminDb();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!window.confirm('您确定要从共享题库中彻底删除这道试题吗？')) return;
    try {
      const res = await fetch(`/api/questions/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setFormSuccessMessage('🗑️ 该试题已成功从试卷数据库中移除。');
        await loadAdminDb();
        setTimeout(() => setFormSuccessMessage(''), 4000);
      } else {
        alert('删除失败，可能没有对应的后台接口。');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAnnouncement = async (id: string) => {
    if (!window.confirm('您确定要撤下这条通知公告吗？')) return;
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setFormSuccessMessage('🗑️ 通知公告撤回成功。');
        await loadAdminDb();
        setTimeout(() => setFormSuccessMessage(''), 4000);
      } else {
        alert('撤回失败，可能没有对应的后台接口。');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const subjects: SubjectName[] = ['语文', '数学', '英语', '物理', '政治', '历史', '生物', '化学', '地理'];

  const filteredQuestions = questionsList.filter(q => {
    const matchSubject = selectedSubjectFilter === 'all' || q.subject === selectedSubjectFilter;
    const matchType = selectedTypeFilter === 'all' || q.type === selectedTypeFilter;
    return matchSubject && matchType;
  });

  // Calculate high contrast subject performance charts
  const getSubjectColor = (sub: SubjectName) => {
    const colors: Record<SubjectName, string> = {
      '语文': 'bg-rose-500',
      '数学': 'bg-blue-600',
      '英语': 'bg-indigo-600',
      '物理': 'bg-cyan-600',
      '政治': 'bg-amber-600',
      '历史': 'bg-emerald-600',
      '生物': 'bg-pink-600',
      '化学': 'bg-violet-600',
      '地理': 'bg-teal-600'
    };
    return colors[sub] || 'bg-slate-500';
  };

  return (
    <div className="w-full text-slate-800 space-y-8 font-sans bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-200">
      
      {/* Header Admin summary bar */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-650 text-white shadow-md">
              <Shield size={24} />
            </span>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight" id="admin-main-header">
                EduPulse Tech 管理后台系统
              </h1>
              <p className="text-xs md:text-sm text-slate-600 mt-1 font-medium">
                管理员账号: <span className="text-blue-600 font-extrabold">{adminUser.name}</span> | 主理人专席权限
              </p>
            </div>
          </div>
        </div>

        {/* Dynamic statistics metrics block with higher contrast */}
        <div className="flex flex-wrap gap-4 items-center">
          <div className="px-5 py-3 rounded-2xl bg-white border-2 border-blue-200 text-xs text-slate-600 shadow-md flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-50 text-blue-600 font-bold">
              <BookOpen size={16} />
            </div>
            <div>
              <p className="font-bold text-slate-450">题库总数</p>
              <p className="text-xl font-black text-slate-900 font-mono leading-none">{dbStats?.questionsCount || questionsList.length || 11}</p>
            </div>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-white border-2 border-violet-200 text-xs text-slate-600 shadow-md flex items-center gap-3">
            <div className="p-2 rounded-lg bg-violet-50 text-violet-600 font-bold">
              <Users size={16} />
            </div>
            <div>
              <p className="font-bold text-slate-450">活跃用户</p>
              <p className="text-xl font-black text-slate-900 font-mono leading-none">{usersList.length || 3}</p>
            </div>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-white border-2 border-emerald-200 text-xs text-slate-600 shadow-md flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 font-bold">
              <TrendingUp size={16} />
            </div>
            <div>
              <p className="font-bold text-slate-450">全网练习链</p>
              <p className="text-xl font-black text-emerald-600 font-mono leading-none">{dbStats?.logsCount || 23}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Operations toggle sub tabs - Vivid style */}
      <div className="flex border-b-2 border-slate-200 bg-white p-1 rounded-xl shadow-sm">
        <button
          onClick={() => setActiveAdminSubTab('questions')}
          className={`flex-1 md:flex-none text-center px-6 py-3.5 text-xs tracking-wider font-black transition-all rounded-lg uppercase cursor-pointer flex items-center justify-center gap-2 ${
            activeAdminSubTab === 'questions'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
          id="admin-questions-tab"
        >
          <BookOpen size={16} />
          <span>分科目题库管理</span>
        </button>
        <button
          onClick={() => setActiveAdminSubTab('students')}
          className={`flex-1 md:flex-none text-center px-6 py-3.5 text-xs tracking-wider font-black transition-all rounded-lg uppercase cursor-pointer flex items-center justify-center gap-2 ${
            activeAdminSubTab === 'students'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
          id="admin-students-tab"
        >
          <Users size={16} />
          <span>学生监控与权限授予</span>
        </button>
        <button
          onClick={() => setActiveAdminSubTab('notices')}
          className={`flex-1 md:flex-none text-center px-6 py-3.5 text-xs tracking-wider font-black transition-all rounded-lg uppercase cursor-pointer flex items-center justify-center gap-2 ${
            activeAdminSubTab === 'notices'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
          id="admin-notices-tab"
        >
          <Send size={16} />
          <span>全校广播公告发布</span>
        </button>
      </div>

      {formSuccessMessage && (
        <div className="bg-emerald-50 border-l-4 border-emerald-500 text-emerald-800 rounded-r-xl p-4 text-sm font-bold shadow-sm flex items-center gap-2 animate-bounce">
          <CheckCircle size={18} className="text-emerald-500 shrink-0" />
          <span>{formSuccessMessage}</span>
        </div>
      )}

      {/* Panels with rich color design */}
      <div>
        {activeAdminSubTab === 'questions' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
            
            {/* Left Column: List with Filters - High Contrast Light Theme */}
            <div className="xl:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl space-y-6 shadow-md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                    <span className="w-2.5 h-6 rounded bg-blue-600 inline-block" />
                    题库核心试题库
                  </h2>
                  <p className="text-xs text-slate-500 font-medium">包含系统默认生成的经典中考考题与您刚才添加的数据</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    value={selectedSubjectFilter}
                    onChange={(e) => setSelectedSubjectFilter(e.target.value as any)}
                    className="p-2 rounded-lg bg-orange-50 border-2 border-orange-200 text-xs text-orange-950 font-extrabold focus:outline-none"
                  >
                    <option value="all">所有科目 🎯</option>
                    {subjects.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>

                  <select
                    value={selectedTypeFilter}
                    onChange={(e) => setSelectedTypeFilter(e.target.value as any)}
                    className="p-2 rounded-lg bg-teal-50 border-2 border-teal-200 text-xs text-teal-950 font-extrabold focus:outline-none"
                  >
                    <option value="all">所有模块 📚</option>
                    <option value="practice">每日练习</option>
                    <option value="test">每周测试</option>
                  </select>
                </div>
              </div>

              {/* Questions Stream list */}
              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                {filteredQuestions.map(q => (
                  <div key={q.id} className="p-5 rounded-2xl bg-slate-50 border-2 border-slate-200 hover:border-blue-300 transition-all space-y-4">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-blue-600 text-white font-black text-[10px] tracking-wide shadow-sm">
                          {q.subject}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-slate-200 text-slate-800 font-extrabold text-[10px] tracking-wide">
                          {q.type === 'practice' ? '每日练习' : '每周模拟'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-700 font-black text-[10.5px]">
                          难易度: {q.difficulty}
                        </span>
                        <span className="text-slate-500 font-bold text-xs">
                          考点: <strong className="text-indigo-650 font-black">{q.topic}</strong>
                        </span>
                      </div>
                    </div>

                    <p className="font-extrabold text-slate-900 leading-relaxed text-sm">{q.questionText}</p>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-800">
                      {q.options.map((opt, i) => (
                        <div key={i} className="bg-white border-2 border-slate-200 p-3 rounded-xl text-xs font-black select-none shadow-sm flex items-center gap-2 hover:border-slate-300">
                          <span className="w-5 h-5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-black shrink-0">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col md:flex-row justify-between md:items-center bg-emerald-50 p-3.5 rounded-xl border-2 border-emerald-250 gap-2">
                      <div>
                        <p className="text-emerald-800 font-black flex items-center gap-1.5 text-xs">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                          标准正确本源答案: <span className="px-2.5 py-0.5 rounded-md bg-emerald-200 text-emerald-950 font-black text-sm">{q.correctAnswer}</span>
                        </p>
                        {q.explanation && (
                          <p className="text-slate-600 text-[11px] mt-1.5 font-medium leading-relaxed pl-1">
                            <span className="font-bold text-slate-700">解析:</span> {q.explanation}
                          </p>
                        )}
                      </div>

                      <button 
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-200 text-rose-600 hover:text-rose-800 border border-rose-200 transition-colors flex items-center justify-center gap-1 font-bold text-[11px] cursor-pointer self-end md:self-center shrink-0"
                        title="删除试题"
                      >
                        <Trash size={14} />
                        <span>删除</span>
                      </button>
                    </div>
                  </div>
                ))}
                {filteredQuestions.length === 0 && (
                  <div className="text-center text-slate-500 py-16 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-300">
                    <p className="text-base font-black mb-1">🔍 暂无符合筛选条件题库记录</p>
                    <p className="text-xs">请右侧选择配置，录入新试题到此学科</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Append New Question Form */}
            <div className="xl:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl space-y-6 shadow-md">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
                    <Plus size={20} />
                  </div>
                  <span>自主录入考情新题库</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">录入的学术新考题会根据您设定的标签学科自动推送到考生的练习与对应科目周考中。</p>
              </div>

              <form onSubmit={handleCreateQuestion} className="space-y-4 text-xs">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">所属一级学科</label>
                    <select
                      value={newSubject}
                      onChange={(e) => setNewSubject(e.target.value as any)}
                      className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 font-extrabold focus:outline-none focus:bg-white focus:border-blue-500"
                    >
                      {subjects.map(s => <option key={s} value={s}>{s} 🎯</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">板块归属</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 font-extrabold focus:outline-none focus:bg-white focus:border-blue-500"
                    >
                      <option value="practice">每日练习 ✏️</option>
                      <option value="test">每周测试 📝</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">考点/章节细项 (如: 三角函数、受力平衡)</label>
                  <input
                    type="text"
                    required
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="请输入考点"
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 font-extrabold placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">精编题目的精确题干</label>
                  <textarea
                    required
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                    placeholder="请输入中考或高考精选的题干信息..."
                    rows={4}
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 text-xs font-bold placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-slate-700 uppercase font-extrabold tracking-wider block">四个选项 (英文逗号分隔)</label>
                    <span className="text-[10px] text-orange-650 bg-orange-50 px-2 py-0.5 rounded-full font-black">必须刚好4个选项</span>
                  </div>
                  <input
                    type="text"
                    required
                    value={newOptionsStr}
                    onChange={(e) => setNewOptionsStr(e.target.value)}
                    placeholder="例如: 选项一,选项二,选项三,选项四"
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 font-extrabold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">标准正确选项</label>
                    <select
                      value={newCorrect}
                      onChange={(e) => setNewCorrect(e.target.value)}
                      className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 font-extrabold focus:outline-none focus:bg-white focus:border-blue-500"
                    >
                      <option value="A">A 🌟</option>
                      <option value="B">B 🌟</option>
                      <option value="C">C 🌟</option>
                      <option value="D">D 🌟</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">命题预设难度</label>
                    <select
                      value={newDifficulty}
                      onChange={(e) => setNewDifficulty(e.target.value as any)}
                      className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 font-extrabold focus:outline-none focus:bg-white focus:border-blue-500"
                    >
                      <option value="简单">★ 简单</option>
                      <option value="中等">★★ 中等</option>
                      <option value="困难">★★★ 困难</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">名师思维精解/习题解析：</label>
                  <textarea
                    required
                    value={newExplanation}
                    onChange={(e) => setNewExplanation(e.target.value)}
                    placeholder="请输入对正解答案的详细公式链解析，方便答题后显示给学生..."
                    rows={4}
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 text-xs font-bold placeholder:text-slate-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 rounded-xl text-white font-black tracking-widest transition-all duration-300 bg-gradient-to-r from-blue-600 to-indigo-650 hover:shadow-lg active:scale-95 cursor-pointer text-center text-sm"
                >
                  {submitting ? '🚀 录入数据库中...' : '录入试题并广播通知'}
                </button>
              </form>
            </div>

          </div>
        )}

        {activeAdminSubTab === 'students' && (
          <div className="space-y-6">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md">
              <div className="flex items-center gap-2 mb-2 border-b border-slate-100 pb-3">
                <span className="w-2.5 h-6 rounded bg-indigo-600 inline-block" />
                <h2 className="text-lg font-black text-slate-900">学生数智化多维度学情轨迹与授权矩阵</h2>
              </div>
              <p className="text-xs text-slate-500 mb-6 font-medium">管理员权限：可以对各年级备考学子分配独立的子平台主控官、题库编辑、班主任监控或普通学员等身份权限。</p>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-100 text-slate-700">
                      <th className="py-4 px-4 font-black uppercase tracking-wider">姓名 / 学号账户ID</th>
                      <th className="py-4 px-4 font-black uppercase tracking-wider">学情掌握指数</th>
                      <th className="py-4 px-4 font-black uppercase tracking-wider text-center">理科优势(各学科细分指标)</th>
                      <th className="py-4 px-4 font-black uppercase tracking-wider">权限组别</th>
                      <th className="py-4 px-4 font-black uppercase tracking-wider text-center">修改角色身份</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(u => (
                      <tr key={u.id} className="border-b border-slate-200 hover:bg-slate-50/80 transition-colors">
                        <td className="py-4.5 px-4 flex items-center gap-3">
                          <img 
                            src={u.avatarUrl || 'https://lh3.googleusercontent.com/aida-public/placeholder'} 
                            alt={u.name} 
                            className="w-10 h-10 rounded-full border-2 border-slate-200 object-cover bg-slate-50 shadow-sm"
                          />
                          <div>
                            <p className="font-black text-slate-900 text-sm">{u.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono font-bold mt-0.5">{u.id}</p>
                          </div>
                        </td>
                        <td className="py-4.5 px-4 text-slate-800 font-bold">
                          {u.role === 'student' ? (
                            <div className="flex items-center gap-2">
                              <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 font-black text-xs">
                                现分: {u.currentScore || 642}分
                              </span>
                              <span className="text-slate-400">→</span>
                              <span className="px-2 py-1 rounded bg-blue-100 text-blue-800 font-black text-xs">
                                目标: {u.targetScore || 715}分
                              </span>
                            </div>
                          ) : <span className="text-slate-400 font-extrabold">--</span>}
                        </td>
                        <td className="py-4.5 px-4 text-center text-xs font-mono">
                          {u.role === 'student' && u.subjectsPerformance ? (
                            <div className="flex flex-wrap gap-2.5 justify-center">
                              {Object.entries(u.subjectsPerformance).map(([sub, score]) => (
                                <div key={sub} className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg p-1.5 px-2.5 shadow-sm text-[11px]">
                                  <span className={`w-2 h-2 rounded-full ${getSubjectColor(sub as SubjectName)}`} />
                                  <span className="font-extrabold text-slate-700">{sub}</span> 
                                  <span className="font-black text-slate-900">{score}%</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-indigo-600 font-black tracking-wider leading-relaxed bg-indigo-50 border border-indigo-200 px-3 py-1 rounded-full text-[11px]">全域智能安全管理</span>
                          )}
                        </td>
                        <td className="py-4.5 px-4">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm ${
                            u.role === 'admin' ? 'bg-gradient-to-r from-rose-500 to-red-650 text-white' :
                            u.role === 'editor' ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white' :
                            u.role === 'moderator' ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white' :
                            'bg-gradient-to-r from-emerald-500 to-green-650 text-white'
                          }`}>
                            {u.role === 'admin' ? '主控官' : u.role === 'editor' ? '题库编辑' : u.role === 'moderator' ? '值守教师' : '学员'}
                          </span>
                        </td>
                        <td className="py-4.5 px-4 text-center">
                          <select
                            value={u.role}
                            onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                            className="bg-white text-slate-900 text-xs border-2 border-slate-200 font-black p-2 rounded-xl focus:outline-none focus:border-blue-500 cursor-pointer shadow-sm"
                          >
                            <option value="student">学员 (student)</option>
                            <option value="editor">题库编辑 (editor)</option>
                            <option value="moderator">班主任监控 (moderator)</option>
                            <option value="admin">平台主控管理 (admin)</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Simulated Realtime Student Log Activity Stream Heatmap - Highly Contrast Light Theme */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-md space-y-4">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-600 animate-pulse">
                  <Clock size={18} />
                </div>
                <span>全校在练监控动态流 (实时智能追踪)</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">系统实时分析并汇总记录模拟考生成绩与错题波动，提供高频热点反馈。</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 border-2 border-blue-200/80 rounded-2xl space-y-2">
                  <p className="text-[11px] font-black text-blue-600 uppercase tracking-widest">1分钟前数据抓取</p>
                  <p className="font-extrabold text-slate-900 text-xs leading-relaxed">张小明同学 成功完成了「数学 - 三角函数公式」核心自检练习</p>
                  <span className="inline-block bg-teal-500 text-white text-[10px] px-2 py-0.5 rounded-md font-black">正确率 100% (优秀)</span>
                </div>
                
                <div className="p-4 bg-violet-50 border-2 border-violet-200/80 rounded-2xl space-y-2">
                  <p className="text-[11px] font-black text-violet-600 uppercase tracking-widest">3分钟前模考反馈</p>
                  <p className="font-extrabold text-slate-900 text-xs leading-relaxed">李丽丽同学 完成了「物理 - 受力平衡与牛顿力学」高分精编测试</p>
                  <span className="inline-block bg-indigo-600 text-white text-[10px] px-2 py-0.5 rounded-md font-black">模考评分: 94分 (超八中线)</span>
                </div>

                <div className="p-4 bg-orange-50 border-2 border-orange-200/80 rounded-2xl space-y-2">
                  <p className="text-[11px] font-black text-orange-600 uppercase tracking-widest">5分钟前安全广播</p>
                  <p className="font-extrabold text-slate-900 text-xs leading-relaxed">系统主控发布了「2026年重点中考数学学情风向标」政策解读</p>
                  <span className="inline-block bg-emerald-600 text-white text-[10px] px-2 py-0.5 rounded-md font-black">系统静默广播成功</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeAdminSubTab === 'notices' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
            
            {/* NOTICE PUBLISH MODULE */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-6 shadow-md">
              <div>
                <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-orange-100 text-orange-600">
                    <Send size={20} />
                  </div>
                  <span>发布全校级广播公告</span>
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 font-medium">发帖成功后，重要政策通告将全速广播静默推送至所有学员的通知铃铛与登录主页上。</p>
              </div>

              <form onSubmit={handleCreateAnnouncement} className="space-y-4 text-xs">
                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">公告主标题</label>
                  <input
                    type="text"
                    required
                    value={noticeTitle}
                    onChange={(e) => setNoticeTitle(e.target.value)}
                    placeholder="请输入公告标题（例如：关于2026年高频易错点精编计划变更通知）"
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 font-extrabold placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1">通知通文详细内容</label>
                  <textarea
                    required
                    value={noticeContent}
                    onChange={(e) => setNoticeContent(e.target.value)}
                    placeholder="请详细叙述国家课标变更或近期全真模拟考试的考纲高阶指导要点细节..."
                    rows={6}
                    className="w-full bg-slate-50 p-3 rounded-xl border-2 border-slate-200 text-slate-900 focus:outline-none focus:bg-white focus:border-blue-500 text-xs font-bold placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="text-slate-700 uppercase font-extrabold tracking-wider block mb-1.5">标注级别属性 (指定色彩属性)</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setNoticeType('info')}
                      className={`p-3 rounded-xl border-2 font-black cursor-pointer transition-all text-xs ${
                        noticeType === 'info'
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md'
                          : 'bg-blue-50 border-blue-200 text-blue-800 hover:bg-blue-100/50'
                      }`}
                    >
                      信息通报 (Info)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoticeType('warning')}
                      className={`p-3 rounded-xl border-2 font-black cursor-pointer transition-all text-xs ${
                        noticeType === 'warning'
                          ? 'bg-rose-600 border-rose-600 text-white shadow-md'
                          : 'bg-rose-50 border-rose-200 text-rose-800 hover:bg-rose-100/50'
                      }`}
                    >
                      重大警示 (Warning)
                    </button>
                    <button
                      type="button"
                      onClick={() => setNoticeType('success')}
                      className={`p-3 rounded-xl border-2 font-black cursor-pointer transition-all text-xs ${
                        noticeType === 'success'
                          ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                          : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100/50'
                      }`}
                    >
                      捷报大捷 (Success)
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 bg-gradient-to-r from-blue-600 to-indigo-650 hover:shadow-lg active:scale-95 cursor-pointer rounded-xl text-white font-black text-sm tracking-widest text-center"
                >
                  {submitting ? '🚀 公告全量分发广播中...' : '立即向全体成员广播此公告 →'}
                </button>
              </form>
            </div>

            {/* ONGOING SYSTEM NOTIFICATIONS LIST */}
            <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-6 shadow-md">
              <div>
                <h3 className="text-lg font-black text-slate-900">当前正在公示公告清单 ({announcements.length}条)</h3>
                <p className="text-xs text-slate-500 mt-1 font-medium">管理员拥有对公示贴和学业要闻的撤消与追溯管理权。</p>
              </div>

              <div className="space-y-4 max-h-[460px] overflow-y-auto pr-2">
                {announcements.map(notice => (
                  <div 
                    key={notice.id} 
                    className={`p-5 rounded-2xl border-2 text-xs space-y-3 relative ${
                      notice.type === 'warning' ? 'bg-rose-50 border-rose-200 text-rose-950' :
                      notice.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-950' :
                      'bg-blue-50 border-blue-200 text-blue-950'
                    }`}
                  >
                    <div className="flex justify-between items-center border-b border-slate-200/60 pb-2">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${
                          notice.type === 'warning' ? 'bg-rose-500' :
                          notice.type === 'success' ? 'bg-emerald-505 bg-emerald-500' :
                          'bg-blue-500'
                        }`} />
                        <h4 className="font-black text-slate-900 text-sm">{notice.title}</h4>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono font-extrabold">{new Date(notice.timestamp).toLocaleDateString()}</span>
                    </div>
                    <p className="leading-relaxed font-bold whitespace-pre-wrap">{notice.content}</p>
                    <div className="text-[10px] text-slate-500 pt-2 border-t border-slate-200/50 flex justify-between items-center">
                      <span>发布作者: <strong className="text-slate-800 font-extrabold">{notice.sender}</strong></span>
                      
                      <button 
                        onClick={() => handleDeleteAnnouncement(notice.id)}
                        className="text-rose-600 hover:text-rose-800 font-bold hover:underline cursor-pointer flex items-center gap-1 text-[11px]"
                      >
                        <Trash size={12} />
                        <span>撤下通知</span>
                      </button>
                    </div>
                  </div>
                ))}
                {announcements.length === 0 && (
                  <p className="text-center text-slate-400 text-xs py-12 font-medium">暂无正在分发的公告历史通知记录。</p>
                )}
              </div>
            </div>

          </div>
        )}
      </div>

    </div>
  );
}
