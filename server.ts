import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { DatabaseSchema, User, Question, StudyLog, TestSession, SystemAnnouncement } from './src/types';
import { getInitialDb } from './src/initialDb';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Path to JSON Local DB
const DB_PATH = path.join(process.cwd(), 'src', 'db.json');

// Initialize Gemini SDK with telemetry header
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key.includes('MY_GEMINI_API_KEY')) {
      throw new Error('GEMINI_API_KEY environment variable is not configured yet. Please add it via Settings.');
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Database Helper Functions
async function initDb(): Promise<DatabaseSchema> {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = getInitialDb();
      await fs.promises.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const raw = await fs.promises.readFile(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Error reading/initializing database, falling back to in-memory initial state:', error);
    return getInitialDb();
  }
}

async function saveDb(db: DatabaseSchema): Promise<void> {
  try {
    await fs.promises.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error status writing database:', error);
  }
}

// REST Endpoints
// 1. Get database snapshot (General metrics)
app.get('/api/db-state', async (req, res) => {
  const db = await initDb();
  res.json({
    usersCount: db.users.length,
    questionsCount: db.questions.length,
    logsCount: db.studyLogs.length,
    sessionsCount: db.testSessions.length,
    announcements: db.announcements
  });
});

// 2. Authentication Login
app.post('/api/login', async (req, res) => {
  const { id, password, role } = req.body; // role can be "student" or "admin"
  if (!id || !password) {
    return res.status(400).json({ error: '请输入账号和密码' });
  }

  const db = await initDb();
  let user: User | undefined;

  if (role === 'admin') {
    // Admin login matches admin@edupulse.tech or "admin"
    user = db.users.find(u => (u.id === id || u.username === id) && u.role !== 'student');
  } else {
    // Student login checks standard students
    user = db.users.find(u => (u.id === id || u.username === id) && u.role === 'student');
  }

  if (!user) {
    return res.status(401).json({ error: '账号不存在或权限不配，请尝试 student123 或 admin 登录' });
  }

  // Demonstration: Allow any password for demonstration ease
  res.json({ message: '登录成功', user });
});

// 3. User lists and roles (Admin interface)
app.get('/api/users', async (req, res) => {
  const db = await initDb();
  res.json(db.users);
});

app.post('/api/users/update-role', async (req, res) => {
  const { userId, role } = req.body;
  if (!userId || !role) {
    return res.status(400).json({ error: '缺少参数 userId 或 role' });
  }

  const db = await initDb();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: '未找到该用户' });
  }

  user.role = role;
  await saveDb(db);
  res.json({ success: true, user });
});

// 4. Questions Catalog
app.get('/api/questions', async (req, res) => {
  const { subject, type } = req.query;
  const db = await initDb();
  let result = db.questions;

  if (subject) {
    result = result.filter(q => q.subject === subject);
  }
  if (type) {
    result = result.filter(q => q.type === type);
  }

  res.json(result);
});

// 5. Create questions
app.post('/api/questions', async (req, res) => {
  const { subject, type, questionText, options, correctAnswer, explanation, difficulty, topic } = req.body;
  if (!subject || !type || !questionText || !options || !correctAnswer || !explanation || !difficulty || !topic) {
    return res.status(400).json({ error: '题库所有表单字段均为必填' });
  }

  const db = await initDb();
  const newQuestion: Question = {
    id: `${type}_q_${Date.now()}`,
    subject,
    type,
    questionText,
    options,
    correctAnswer,
    explanation,
    difficulty,
    topic
  };

  db.questions.push(newQuestion);
  await saveDb(db);
  res.json({ success: true, question: newQuestion });
});

// 6. Practice Progress logger
app.post('/api/practice/submit', async (req, res) => {
  const { userId, questionId, selectedAnswer } = req.body;
  if (!userId || !questionId || !selectedAnswer) {
    return res.status(400).json({ error: '提交失败，学号和问题ID及指定答案为必填' });
  }

  const db = await initDb();
  const question = db.questions.find(q => q.id === questionId);
  if (!question) {
    return res.status(404).json({ error: '未找到当前题目' });
  }

  const isCorrect = question.correctAnswer.toUpperCase() === selectedAnswer.toUpperCase();
  const newLog: StudyLog = {
    id: `log_${Date.now()}`,
    userId,
    subject: question.subject,
    questionId,
    selectedAnswer,
    isCorrect,
    timestamp: new Date().toISOString()
  };

  db.studyLogs.push(newLog);

  // Slightly change subject progress stats
  const student = db.users.find(u => u.id === userId);
  if (student && student.subjectsPerformance) {
    const currentPerformance = student.subjectsPerformance[question.subject] || 60;
    const delta = isCorrect ? 3 : -1;
    student.subjectsPerformance[question.subject] = Math.min(100, Math.max(0, currentPerformance + delta));
  }

  await saveDb(db);
  res.json({ success: true, log: newLog, correctAnswer: question.correctAnswer, explanation: question.explanation });
});

// 7. Full Test Session submitter
app.post('/api/test/submit', async (req, res) => {
  const { userId, subject, answers } = req.body; // answers is Array<{ questionId, selectedAnswer }>
  if (!userId || !subject || !Array.isArray(answers)) {
    return res.status(400).json({ error: '测试交卷失败，数据格式不正确' });
  }

  const db = await initDb();
  let correctCount = 0;
  const totalQuestions = answers.length;

  const logs: Array<{ questionId: string; selectedAnswer: string; isCorrect: boolean }> = [];

  for (const ans of answers) {
    const q = db.questions.find(item => item.id === ans.questionId);
    if (q) {
      const isCorrect = q.correctAnswer.toUpperCase() === ans.selectedAnswer.toUpperCase();
      if (isCorrect) correctCount++;
      logs.push({
        questionId: ans.questionId,
        selectedAnswer: ans.selectedAnswer,
        isCorrect
      });
    }
  }

  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  const session: TestSession = {
    id: `session_${Date.now()}`,
    userId,
    subject,
    score,
    totalQuestions,
    correctCount,
    answers: logs,
    timestamp: new Date().toISOString()
  };

  db.testSessions.push(session);

  // Update subject analytics metrics
  const student = db.users.find(u => u.id === userId);
  if (student) {
    if (!student.subjectsPerformance) student.subjectsPerformance = {};
    student.subjectsPerformance[subject] = Math.round((student.subjectsPerformance[subject] || 60) * 0.4 + score * 0.6);
    student.currentScore = Math.min(750, Math.max(student.currentScore, 600 + Math.floor((score - 50) * 1.5)));
  }

  await saveDb(db);
  res.json({ success: true, session });
});

app.get('/api/statistics/student/:userId', async (req, res) => {
  const { userId } = req.params;
  const db = await initDb();

  const logs = db.studyLogs.filter(l => l.userId === userId);
  const testSessions = db.testSessions.filter(s => s.userId === userId);
  const student = db.users.find(u => u.id === userId);

  res.json({
    student,
    logs,
    testSessions,
    radarPerformance: student?.subjectsPerformance || {}
  });
});

// 8. Publish System Notifications
app.get('/api/announcements', async (req, res) => {
  const db = await initDb();
  res.json(db.announcements);
});

app.post('/api/announcements', async (req, res) => {
  const { title, content, sender, type } = req.body;
  if (!title || !content || !sender) {
    return res.status(400).json({ error: '通知标题、具体内容和发布者均为必填' });
  }

  const db = await initDb();
  const notice: SystemAnnouncement = {
    id: `ann_${Date.now()}`,
    title,
    content,
    sender,
    type: type || 'info',
    timestamp: new Date().toISOString()
  };

  db.announcements.unshift(notice);
  await saveDb(db);
  res.json({ success: true, announcement: notice });
});

// 9. AI Powered Score Up Analysis (Gemini API Integration)
app.post('/api/ai-analyze', async (req, res) => {
  const { userId, subjectsPerformance, currentScore, targetScore } = req.body;
  if (!userId) {
    return res.status(400).json({ error: '未指定要分析的学号' });
  }

  try {
    const ai = getGemini();
    const prompt = `
你可以作为AI特级名师，为高三/中考生制定精准的中考/高考提分备考方案。
学生数据如下：
- 当前估分评分：${currentScore || 642}分
- 目标学校分数线/目标分数：${targetScore || 715}分
- 各个科目的详细掌握度（满分100）：
  ${JSON.stringify(subjectsPerformance || {
      '语文': 78,
      '数学': 92,
      '英语': 79,
      '物理': 88,
      '政治': 85,
      '历史': 56,
      '生物': 72,
      '化学': 84,
      '地理': 65
    }, null, 2)}

请对九个科目的长短板进行深度诊断，结合提分趋势预测以下内容，以非常专业、真诚鼓励、启发性的名师口吻进行中肯精妙的分析：
1. 优势学科保持机制，弱势学科（如历史等偏弱科目）的高速提分战术。
2. 科目分数的合理分配目标推荐（如何从现在的${currentScore || 642}提升到最终极的目标${targetScore || 715}分）。
3. 学习心理和提分瓶颈解决方案。
请用 HTML 直观优雅的富文本表示分析，结构清晰，带有适当的科技风强调标志，如 <strong> 或 <ul> 标签或彩色亮色高亮区块。
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ analysis: response.text });
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    res.status(500).json({
      error: 'AI分析暂时不可用',
      details: error.message || '请确保在 secrets 面板中正确填入了真实的 GEMINI_API_KEY。'
    });
  }
});

// Configure Vite and Express integration
async function startServer() {
  await initDb();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduPulse Tech Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
