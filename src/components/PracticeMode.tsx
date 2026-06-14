import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Clock, HelpCircle, Lightbulb, ChevronRight, HelpCircle as HelpIcon, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question, SubjectName, User } from '../types';

interface PracticeModeProps {
  user: User;
  subject: SubjectName;
  onBack: () => void;
}

export default function PracticeMode({ user, subject, onBack }: PracticeModeProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string>('');
  const [submitted, setSubmitted] = useState(false);
  const [feedback, setFeedback] = useState<{ isCorrect?: boolean; correctAnswer?: string; explanation?: string }>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [focusActive, setFocusActive] = useState(false);
  const [errorName, setErrorName] = useState('');
  const [hintAvailable, setHintAvailable] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // General Timer
  const [seconds, setSeconds] = useState(252); // Starts at 4m 12s matching mock
  useEffect(() => {
    const timerInterval = setInterval(() => {
      setSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timerInterval);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Fetch Subject Questions
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/questions?subject=${encodeURIComponent(subject)}&type=practice`);
        if (!res.ok) throw new Error('Fetch failed');
        const data = await res.json();
        setQuestions(data);
        if (data.length === 0) {
          setErrorName('该学科目前在题库中无此类型试题，请登录管理员后台“新增题目”加入！');
        }
      } catch (err) {
        setErrorName('解析科目题目出错，请稍后刷新重试');
      } finally {
        setLoading(false);
      }
    };
    loadQuestions();
  }, [subject]);

  const handleSubmit = async () => {
    if (!selectedOption) return;
    setSubmitting(true);
    try {
      const activeQuestion = questions[currentIndex];
      const res = await fetch('/api/practice/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          questionId: activeQuestion.id,
          selectedAnswer: selectedOption
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSubmitted(true);
      setFeedback({
        isCorrect: data.log.isCorrect,
        correctAnswer: data.correctAnswer,
        explanation: data.explanation
      });
    } catch (err: any) {
      alert(err.message || '网关故障，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    setSelectedOption('');
    setSubmitted(false);
    setFeedback({});
    setShowHint(false);
    setHintAvailable(false);
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
    } else {
      alert('太棒了！您已答完该学科下的所有练习题目，学情已更新，可返回仪表盘查看评估报表。');
      onBack();
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center text-slate-800 bg-slate-50 border border-slate-200 rounded-3xl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-extrabold">正在为您智能调度高质量沉浸式「{subject}」刷题题库...</p>
        </div>
      </div>
    );
  }

  if (errorName || questions.length === 0) {
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center text-slate-800 text-center p-8 bg-white border border-slate-200 rounded-2xl shadow-md">
        <p className="mb-4 font-black text-lg text-slate-900 flex items-center gap-2">
          <AlertCircle className="text-orange-500" />
          <span>调度提示</span>
        </p>
        <p className="mb-6 text-sm text-slate-500 max-w-md leading-relaxed font-semibold">{errorName || '该模块暂未配置默认练习题。'}</p>
        <button 
          onClick={onBack}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black shadow-md transition-transform active:scale-95 cursor-pointer"
        >
          返回大厅主页
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const progressPercent = Math.round(((currentIndex + 1) / questions.length) * 100);

  return (
    <div className={`w-full transition-all duration-500 bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-200 ${focusActive ? 'max-w-4xl mx-auto py-12' : ''}`}>
      
      {/* Immersive Focus toggle controller */}
      <div className="flex items-center justify-between mb-8 border-b border-slate-200 pb-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs text-slate-500 hover:text-slate-900 transition-colors uppercase font-black cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>返回学情大厅</span>
        </button>

        <button
          onClick={() => setFocusActive(!focusActive)}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black transition-all duration-350 cursor-pointer ${
            focusActive 
              ? 'bg-blue-600 text-white shadow-md'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 shadow-sm'
          }`}
          id="focus-toggle-btn"
        >
          <span className="material-symbols-outlined text-base">
            {focusActive ? 'visibility' : 'visibility_off'}
          </span>
          <span>{focusActive ? '常规模式' : '极客专注'}</span>
        </button>
      </div>

      {/* Main split dashboard practice layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Question canvas & illustration */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white border-2 border-slate-200 rounded-2xl p-6.5 space-y-6 shadow-md relative overflow-hidden">
            
            {/* Accent border top decoration */}
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600" />

            <div className="flex items-center justify-between pt-2">
              <span className="px-3 py-1 bg-indigo-100 border border-indigo-200 text-indigo-800 text-xs font-black rounded-lg">
                {subject} 🎯 {currentQ.topic}
              </span>
              <span className="text-xs text-slate-500 font-extrabold">
                已答进度: {currentIndex + 1} / {questions.length} 题
              </span>
            </div>

            {/* Immersive Progress Bar */}
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-500 transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Question description */}
            <div className="space-y-4 pt-1">
              <h1 className="text-lg md:text-xl font-black text-slate-900 leading-relaxed">
                {currentQ.questionText}
              </h1>
              <p className="text-xs text-slate-500 leading-relaxed font-bold">
                难度系数：<span className="text-rose-600 font-black">{currentQ.difficulty}</span> | 请运用九科核心解题定理法则拆解。
              </p>
            </div>
          </div>

          {/* High-tech subject diagrams mockup */}
          <div className="bg-white border-2 border-slate-200 rounded-2xl overflow-hidden h-52 relative flex items-center justify-center p-4 shadow-sm">
            <img 
              alt="Conceptual mathematics/science blueprint visualization" 
              className="w-full h-full object-cover rounded-xl opacity-20 filter hue-rotate-[220deg]"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7tmB0pE5ecXa3sTyNZ8jB3TbKhmhayJWrQCy3zSZqCUv8NN9XQ-qvQDzXvIbyhlwZvIq3nsPmkpw6ENEZ3_Bqja34TRMywf31oTTfFWJzWw4c1eHbopRUC9RV63KtRBqEpA6IrKVuMLPjJx0Xhyr1Es9HwwSi8P6rIbdgshpvY6uI5UG-O8abaflA-hqqJb1j5YuFdn0QXXFe-wiyA530xPjnhrz_P4Wf1gohNqsfRGiuYh57W1pXnnRkApjZSxr5-W4AW2t2sj7Z"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-50/90 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 flex items-center gap-2 text-xs text-slate-600 font-bold bg-white/80 p-1.5 px-3 rounded-md shadow-sm border border-slate-200">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              <span>智能AI多屏公式运算引擎已就绪</span>
            </div>
          </div>
        </div>

        {/* Right Side: Options and Timer actions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border-2 border-slate-200 rounded-3xl p-6 shadow-md space-y-6">
            
            {/* Header Timer */}
            <div className="flex justify-between items-center bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div>
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">答题秒表计时</p>
                <p className="text-2xl font-black text-slate-900 font-mono tracking-tight" id="practice-seconds-countdown">
                  {formatTimer(seconds)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-sm">
                <Clock size={20} />
              </div>
            </div>

            {/* Answer multiple choice options */}
            <div className="space-y-3">
              {currentQ.options.map((option, idx) => {
                const label = String.fromCharCode(65 + idx); // "A", "B", "C", "D"
                const isSelected = selectedOption === label;

                return (
                  <button
                    key={label}
                    disabled={submitted}
                    onClick={() => setSelectedOption(label)}
                    className={`w-full p-4 rounded-xl text-left border-2 flex items-center gap-4 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 border-blue-500 text-blue-900 font-black'
                        : 'bg-white border-slate-200 hover:border-slate-350 text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-black shrink-0 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 text-slate-500 bg-slate-50'
                    }`}>
                      {label}
                    </span>
                    <span className="text-sm leading-snug font-extrabold">{option}</span>
                  </button>
                );
              })}
            </div>

            {/* Action buttons */}
            <div className="space-y-4 pt-4 border-t border-slate-200">
              {!submitted ? (
                <button
                  onClick={handleSubmit}
                  disabled={!selectedOption || submitting}
                  className="w-full py-4 rounded-xl text-white font-black tracking-widest transition-all bg-gradient-to-r from-blue-600 to-indigo-650 disabled:opacity-50 disabled:hover:shadow-none hover:shadow-lg hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <span>立即提交核对</span>
                  )}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="w-full py-4 rounded-xl text-white font-black shadow-md tracking-wider transition-all bg-emerald-600 hover:bg-emerald-700 hover:scale-[1.01] active:scale-95 cursor-pointer flex items-center justify-center gap-2 animate-pulse"
                >
                  <span>下一题检测</span>
                  <ChevronRight size={18} />
                </button>
              )}

              {/* Get intelligent hints */}
              {!submitted && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHintAvailable(true);
                      setShowHint(!showHint);
                    }}
                    className="w-full py-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
                  >
                    <Lightbulb size={16} className="text-amber-500 animate-bounce" />
                    <span>{showHint ? '遮盖名师要点提示' : '获取解题公式路径提示'}</span>
                  </button>
                  <AnimatePresence>
                    {showHint && (
                      <motion.div 
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="bg-amber-50 border-2 border-amber-200 text-amber-950 rounded-xl p-4 text-xs leading-relaxed font-bold animate-pulse shadow-inner"
                      >
                        <p className="font-black text-amber-900 mb-1 flex items-center gap-1">
                          <Lightbulb size={14} />
                          <span>解题公式路径破局点：</span>
                        </p>
                        本题考核高频点 <strong>“{currentQ.topic}”</strong>。解决此类考题需要您耐心拆解题目中的已知量，配合所学通解定理，过滤掉极端的伪干扰选项。
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Instant Answer Feedback Explanations */}
            {submitted && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`rounded-2xl p-5 border-2 text-xs leading-relaxed shadow-sm ${
                  feedback.isCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950 font-bold'
                    : 'bg-rose-50 border-rose-200 text-rose-950 font-bold'
                }`}
              >
                <div className="flex items-center gap-2 mb-3 border-b border-current/20 pb-2">
                  <span className={`w-3.5 h-3.5 rounded-full ${feedback.isCorrect ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                  <p className="font-extrabold uppercase text-[11px] tracking-widest">
                    {feedback.isCorrect ? '恭喜！您的回答完美无瑕 🎉' : '非常遗憾，本算式题解答失准 ❌'}
                  </p>
                </div>
                <p className="mb-2 text-sm">正确标准答案是：<span className="px-3 py-1 rounded bg-white border border-current font-black text-base text-slate-900">{feedback.correctAnswer}</span></p>
                <p className="pt-2 leading-relaxed opacity-95">
                  <strong className="text-slate-900 font-extrabold">名师公式定理推演解法：</strong> <br />
                  <span className="block mt-1 font-semibold text-slate-705 whitespace-pre-line">{feedback.explanation}</span>
                </p>
              </motion.div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
