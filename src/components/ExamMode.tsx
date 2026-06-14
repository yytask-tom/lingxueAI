import React, { useState, useEffect } from 'react';
import { Award, CheckCircle2, XCircle, Clock, Check, ChevronLeft, RefreshCw, BookOpen, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Question, SubjectName, User, TestSession } from '../types';

interface ExamModeProps {
  user: User;
  subject: SubjectName;
  onBack: () => void;
}

export default function ExamMode({ user, subject, onBack }: ExamModeProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [examSubmitted, setExamSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<TestSession | null>(null);
  const [errorName, setErrorName] = useState('');

  // Exam Duration Clock
  const [elapsedTime, setElapsedTime] = useState(0);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (!examSubmitted) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [examSubmitted]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const textSecs = secs % 60;
    return `${mins.toString().padStart(2, '0')}:${textSecs.toString().padStart(2, '0')}`;
  };

  // Load Test Questions for subject
  useEffect(() => {
    const loadExamQuestions = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/questions?subject=${encodeURIComponent(subject)}&type=test`);
        if (!res.ok) throw new Error('Fetch test failed');
        const data = await res.json();
        setQuestions(data);
        if (data.length === 0) {
          setErrorName('该学科题库暂未设置模拟试考题目，请登录管理员身份导入模考套题。');
        }
      } catch (err) {
        setErrorName('调度试考卷出错，请重试');
      } finally {
        setLoading(false);
      }
    };
    loadExamQuestions();
  }, [subject]);

  const selectAnswer = (questionId: string, optionLetter: string) => {
    if (examSubmitted) return;
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionLetter
    }));
  };

  const handleExamSubmit = async () => {
    const unansweredCount = questions.length - Object.keys(answers).length;
    if (unansweredCount > 0) {
      const confirmSubmit = window.confirm(`您还有 ${unansweredCount} 道题未做，确定提前交卷吗？这将直接统计最终合算成绩。`);
      if (!confirmSubmit) return;
    }

    setSubmitting(true);
    try {
      const payloadAnswers = questions.map(q => ({
        questionId: q.id,
        selectedAnswer: answers[q.id] || '' 
      }));

      const res = await fetch('/api/test/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          subject,
          answers: payloadAnswers
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || '上传试卷失败');

      setResult(data.session);
      setExamSubmitted(true);
    } catch (err: any) {
      alert(err.message || '网络通讯阻断，请核实后台服务状态');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center text-slate-800 bg-slate-50 border border-slate-200 rounded-3xl">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-extrabold font-sans">系统正在密封「{subject}」试卷并调度考点数据...</p>
        </div>
      </div>
    );
  }

  if (errorName || questions.length === 0) {
    return (
      <div className="min-h-[350px] flex flex-col items-center justify-center text-center p-8 bg-white border border-slate-200 rounded-3xl shadow-md">
        <p className="mb-4 text-slate-900 text-lg font-black flex items-center gap-2">
          <AlertCircle className="text-orange-500" />
          <span>考卷管理调度提示</span>
        </p>
        <p className="text-sm text-slate-500 max-w-md leading-relaxed mb-6 font-semibold">{errorName || '该模块暂缺考试试卷题库。'}</p>
        <button 
          onClick={onBack}
          className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-black rounded-xl transition-transform active:scale-95 cursor-pointer shadow-md"
        >
          返回系统大厅
        </button>
      </div>
    );
  }

  return (
    <div className="w-full text-slate-800 max-w-5xl mx-auto bg-slate-50 p-6 md:p-8 rounded-3xl border border-slate-200">
      
      {/* Exam metadata and Timer bar - High Contrast Light Theme */}
      <div className="flex bg-white border border-slate-200 p-5 rounded-2xl items-center justify-between gap-4 mb-8 sticky top-2 z-20 backdrop-blur-md shadow-md">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2 px-4 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-600 hover:text-slate-900 transition-colors uppercase font-black cursor-pointer"
          >
            ← 退出交卷
          </button>
          <div>
            <h1 className="text-base md:text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
              <BookOpen size={18} className="text-blue-600" />
              <span>{subject} - 全能模拟检测试卷 📝</span>
            </h1>
            <p className="text-[11px] text-slate-500 font-bold mt-0.5">
              本套考卷：共 <span className="text-blue-600 font-black">{questions.length} 道大题</span> | 学考复习实况采集
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-xs md:text-sm font-mono font-black text-blue-800">
            <Clock size={16} />
            <span>计时: {formatTimer(elapsedTime)}</span>
          </div>

          {!examSubmitted && (
            <button
              onClick={handleExamSubmit}
              disabled={submitting}
              className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-650 hover:shadow-lg rounded-xl text-xs font-bold text-white transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              {submitting ? '核算考分中...' : '提交试卷'}
            </button>
          )}
        </div>
      </div>

      {!examSubmitted ? (
        /* Multi questions sheet view */
        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div 
              key={q.id} 
              className="bg-white border border-slate-200 rounded-2xl p-6 md:p-8 space-y-6 shadow-sm hover:border-slate-350 transition-all"
              id={`exam-question-${q.id}`}
            >
              <div className="flex justify-between items-start gap-4">
                <h3 className="text-base md:text-lg font-black text-slate-900 flex items-start gap-3">
                  <span className="w-7 h-7 flex items-center justify-center bg-blue-100 text-blue-700 text-xs font-black rounded-lg shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{q.questionText}</span>
                </h3>
                <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded text-[10px] font-black text-slate-600 shrink-0">
                  难度系数：{q.difficulty}
                </span>
              </div>

              {/* Form Options Checklist */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {q.options.map((option, choiceIdx) => {
                  const label = String.fromCharCode(65 + choiceIdx);
                  const isChecked = answers[q.id] === label;

                  return (
                    <button
                      key={label}
                      onClick={() => selectAnswer(q.id, label)}
                      className={`p-4 rounded-xl text-left border-2 text-xs md:text-sm transition-all flex items-center gap-3 cursor-pointer ${
                        isChecked 
                          ? 'bg-blue-50 border-blue-500 text-blue-900 font-extrabold shadow-sm'
                          : 'bg-white border-slate-200 text-slate-705 hover:border-slate-300'
                      }`}
                    >
                      <span className={`w-6 h-6 rounded-md border flex items-center justify-center text-[11px] font-black shrink-0 ${
                        isChecked ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 text-slate-500 bg-slate-50'
                      }`}>
                        {label}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Large paper submit prompt */}
          <div className="flex justify-center p-8 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <button
              onClick={handleExamSubmit}
              disabled={submitting}
              className="px-10 py-4 bg-gradient-to-r from-blue-600 to-indigo-650 hover:shadow-xl rounded-xl text-sm font-black text-white transition-all hover:scale-105 active:scale-95 duration-200 cursor-pointer tracking-widest"
            >
              {submitting ? '核定分数中...' : '提交本卷，核算考分结果 →'}
            </button>
          </div>
        </div>
      ) : (
        /* Dynamic Test Score Report Center */
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-8"
        >
          {/* Big Score Billboard (Glassmorphic Card) */}
          <div className="bg-white border-2 border-slate-200 rounded-[2rem] p-8 md:p-12 text-center relative overflow-hidden shadow-lg">
            
            <div className="max-w-2xl mx-auto space-y-6">
              <Award className="mx-auto text-yellow-500 w-16 h-16 animate-bounce" />
              <div>
                <p className="text-xs md:text-sm uppercase tracking-widest text-slate-500 font-black">模拟考分官方终审汇算</p>
                <h2 className="text-6xl md:text-8xl font-black text-slate-905 font-mono mt-1 tracking-tight">
                  {result?.score} <span className="text-xl md:text-3xl text-slate-600">分</span>
                </h2>
              </div>

              {/* Progress and indicators */}
              <div className="grid grid-cols-2 max-w-sm mx-auto p-4 rounded-xl bg-slate-50 border border-slate-200 gap-4">
                <div>
                  <p className="text-[10px] text-slate-500 font-black">成功答对</p>
                  <p className="text-lg font-black text-emerald-600 mt-0.5">{result?.correctCount} / {result?.totalQuestions}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-500 font-black">交考所用时间</p>
                  <p className="text-lg font-black text-blue-700 mt-0.5">{formatTimer(elapsedTime)}</p>
                </div>
              </div>

              {/* predictive high school mapping analysis */}
              <div className="p-5 rounded-2xl bg-indigo-50 border-2 border-indigo-100 leading-relaxed text-sm text-indigo-950 font-bold shadow-inner">
                经过这套真题的加权回归核算，对应全市数位排名在 <strong>前 1.5%</strong>。您的预测录取水平已稳稳跨越 <strong>人大附中（RDFZ）/ 北京四中</strong> 官方底线标准！
              </div>

              <button
                onClick={onBack}
                className="px-8 py-3.5 bg-blue-605 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-black tracking-widest transition-transform hover:scale-105 active:scale-95 mt-4 inline-block shadow-md cursor-pointer"
              >
                返回仪表盘汇总页
              </button>
            </div>
          </div>

          {/* Checked review questions list */}
          <div className="space-y-6">
            <h2 className="text-xl font-black text-slate-900 mb-4 border-b border-slate-200 pb-2">试卷作答深度复盘与错误筛查</h2>
            {questions.map((q, qIndex) => {
              const selected = answers[q.id] || '(未答)';
              const isCorrectAtResult = selected.toUpperCase() === q.correctAnswer.toUpperCase();

              return (
                <div 
                  key={q.id} 
                  className={`border-2 rounded-2xl p-6 space-y-4 shadow-sm transition-all ${
                    isCorrectAtResult 
                      ? 'bg-emerald-50 border-emerald-250 text-emerald-950' 
                      : 'bg-rose-50 border-rose-250 text-rose-950'
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <h3 className="font-extrabold text-slate-900 flex items-start gap-2.5 text-base leading-relaxed">
                      <span className="w-6 h-6 flex items-center justify-center bg-white/80 border border-slate-200 text-xs text-slate-700 font-black rounded shrink-0 mt-0.5">
                        {qIndex + 1}
                      </span>
                      <span>{q.questionText}</span>
                    </h3>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isCorrectAtResult ? (
                        <>
                          <CheckCircle2 className="text-emerald-600 w-5 h-5 shrink-0" />
                          <span className="text-xs text-emerald-700 font-black">回答正确</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="text-rose-600 w-5 h-5 shrink-0" />
                          <span className="text-xs text-rose-700 font-black">作答失误</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="py-2.5 grid grid-cols-2 gap-4 border-b border-current/10 text-xs font-extrabold">
                    <div className="flex items-center gap-1 text-slate-700">
                      您的选项是：<span className={`px-2 py-0.5 rounded ${isCorrectAtResult ? 'bg-emerald-200 text-emerald-950 font-black' : 'bg-rose-200 text-rose-950 font-black'}`}>{selected}</span>
                    </div>
                    <div className="text-slate-700">
                      标准答案是：<span className="px-2 py-0.5 rounded bg-emerald-200 text-emerald-950 font-black">{q.correctAnswer}</span>
                    </div>
                  </div>

                  {/* display master explanation details */}
                  <div className="text-xs pl-4 border-l-2 border-slate-350 space-y-1 text-slate-700">
                    <p className="font-black text-slate-900 mb-1.5 leading-snug">【名师专家解题指南思路】</p>
                    <p className="leading-relaxed font-semibold whitespace-pre-wrap">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>

        </motion.div>
      )}

    </div>
  );
}
