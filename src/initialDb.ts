import { DatabaseSchema, Question } from './types';

export const INITIAL_QUESTIONS: Question[] = [
  // 数学数学
  {
    id: 'math_q1',
    subject: '数学',
    type: 'practice',
    questionText: '计算 f(x) = sin(x²) + e^(3x) 关于 x 的导数 $f\'(x)$：',
    options: [
      '2x cos(x²) + 3e^(3x)',
      'cos(x²) + e^(3x)',
      '2x sin(x) + 3e^(3x)',
      'cos(2x) + 3e^(3x)'
    ],
    correctAnswer: 'A',
    explanation: '利用复合函数求导的链式法则：第一项 d(sin(x²))/dx = cos(x²) * d(x²)/dx = 2x cos(x²)；第二项 d(e^(3x))/dx = e^(3x) * 3 = 3e^(3x)。两项相加即得到 2x * cos(x²) + 3e^(3x)。',
    difficulty: '困难',
    topic: '微积分导数'
  },
  {
    id: 'math_q2',
    subject: '数学',
    type: 'practice',
    questionText: '已知等差数列 {a_n} 的前n项和为 S_n，且 a_3 = 5，a_7 = 13，求 S_10：',
    options: [
      '80',
      '90',
      '100',
      '110'
    ],
    correctAnswer: 'C',
    explanation: '等差数列中，公差 d = (a_7 - a_3)/(7 - 3) = (13 - 5)/4 = 2。因此 a_1 = a_3 - 2d = 5 - 4 = 1。S_10 = 10 * a_1 + 10*9/2 * d = 10 * 1 + 45 * 2 = 100。',
    difficulty: '中等',
    topic: '数列求和'
  },
  {
    id: 'math_q3',
    subject: '数学',
    type: 'test',
    questionText: '已知函数 f(x) = x³ - 3x + 1，求该函数在区间 [-2, 2] 上的最大值和最小值：',
    options: [
      '最大值为 3，最小值为 -1',
      '最大值为 3，最小值为 -3',
      '最大值为 1，最小值为 -1',
      '最大值为 1，最小值为 -3'
    ],
    correctAnswer: 'A',
    explanation: '求导 f\'(x) = 3x² - 3 = 3(x-1)(x+1)，令 f\'(x) = 0 得到驻点 x = ±1。计算区间端点和驻点处的函数值：f(-2) = -1，f(-1) = 3，f(1) = -1，f(2) = 3。对比数值，最大值为 3，最小值为 -1。',
    difficulty: '困难',
    topic: '导数与最值'
  },

  // 语文
  {
    id: 'chi_q1',
    subject: '语文',
    type: 'practice',
    questionText: '下列词语中划线字的注音完全正确的一项是：',
    options: [
      '徘徊（huái） 戛（jiá）然而止 义愤填膺（yīng）',
      '追溯（shuò） 吹毛求疵（cī） 锋芒毕露（lù）',
      '静谧（mì） 怡（yí）然自得 戛（gā）然而止',
      '哺（pǔ）育 顶礼膜（mó）拜 慷慨淋漓（lí）'
    ],
    correctAnswer: 'A',
    explanation: 'B项中，“追溯”中“溯”应读为 sù；C项中“戛然而止”中“戛”应读为 jiá；D项中“哺育”中“哺”应读为 bǔ。选项A注音完全正确。',
    difficulty: '简单',
    topic: '字音字形'
  },
  {
    id: 'chi_q2',
    subject: '语文',
    type: 'test',
    questionText: '陶渊明《饮酒（其五）》中“心远地自偏”上一句是：',
    options: [
      '结庐在人境',
      '而无车马喧',
      '问君何能尔',
      '采菊东篱下'
    ],
    correctAnswer: 'C',
    explanation: '全文为：“结庐在人境，而无车马喧。问君何能尔？心远地自偏。”因此“心远地自偏”上一句是“问君何能尔”。',
    difficulty: '中等',
    topic: '古诗词默写'
  },

  // 英语
  {
    id: 'eng_q1',
    subject: '英语',
    type: 'practice',
    questionText: 'Select the word that best fits the blank: "The scientific breakthrough was ________ because it solved a decade-long puzzle."',
    options: [
      'insignificant',
      'monumental',
      'temporary',
      'disastrous'
    ],
    correctAnswer: 'B',
    explanation: 'Because the breakthrough solved a decade-long puzzle, it must be of great historical or scientific significance. "Monumental" means great in importance or size, which fits perfectly.',
    difficulty: '中等',
    topic: '词汇辨析'
  },
  {
    id: 'eng_q2',
    subject: '英语',
    type: 'test',
    questionText: 'Choose the correct sentence that uses subjunctive mood properly:',
    options: [
      'If I am you, I will accept the offer immediately.',
      'If I were you, I would accept the offer immediately.',
      'If I had been you, I will accept the offer immediately.',
      'If I was you, I would accepted the offer immediately.'
    ],
    correctAnswer: 'B',
    explanation: 'In the present hypothetical conditional (subjunctive mood), the virtual past "were" is used for the "be" verb regardless of the subject, and the result clause uses "would/could + base verb". Thus, "If I were you, I would accept..." is correct.',
    difficulty: '困难',
    topic: '虚拟语气'
  },

  // 物理
  {
    id: 'phy_q1',
    subject: '物理',
    type: 'practice',
    questionText: '质量为 m 的物体静止在倾角为 θ 的粗糙斜面上，则关于斜面对该物体的支持力 N 和静摩擦力 f 的说法正确的是：',
    options: [
      'N = mg cosθ，f = mg sinθ',
      'N = mg sinθ，f = mg cosθ',
      'N = mg，f = mg tanθ',
      'N = mg cosθ，f = μmg cosθ'
    ],
    correctAnswer: 'A',
    explanation: '静止于斜面的物体在受力平衡状态下。垂直斜面方向受力平衡：N - mg cosθ = 0 => N = mg cosθ；沿着斜面方向受力平衡：f - mg sinθ = 0 => f = mg sinθ。此时静摩擦力不需要达到最大静摩擦力，所以不能表达为 μmg cosθ。',
    difficulty: '中等',
    topic: '力学与受力平衡'
  },
  {
    id: 'phy_q2',
    subject: '物理',
    type: 'test',
    questionText: '一个10Ω的定值电阻两端加上5V电压，在30s内产生的焦耳热是多少焦耳？',
    options: [
      '15J',
      '75J',
      '150J',
      '750J'
    ],
    correctAnswer: 'B',
    explanation: '焦耳热计算公式为 Q = I²Rt = (U/R)² * R * t = U² / R * t。带入数据得 Q = 5² / 10 * 30 = 25 / 10 * 30 = 2.5 * 30 = 75J。',
    difficulty: '简单',
    topic: '电路与焦耳定律'
  },

  // 政治
  {
    id: 'pol_q1',
    subject: '政治',
    type: 'practice',
    questionText: '我国宪法规定：“一切国家机关和国家工作人员必须依靠人民的支持，经常保持同人民的密切联系”。此条款体现的核心原则是：',
    options: [
      '人民主权原则',
      '法治国家原则',
      '三权分立原则',
      '国际主义原则'
    ],
    correctAnswer: 'A',
    explanation: '人民主权原则指出国家的一切权力属于人民，国家工作人员应当依靠并服务于人民、倾听人民呼声，体现了人民在国家政治生活中的主体地位。',
    difficulty: '中等',
    topic: '宪法学核心原则'
  },

  // 历史
  {
    id: 'his_q1',
    subject: '历史',
    type: 'practice',
    questionText: '1911年爆发的辛亥革命，其伟大的历史意义主要在于：',
    options: [
      '结束了封建君主专制制度，建立了民主共和国',
      '彻底扫除了帝国主义在中国的统治根基',
      '达成了全国人民的和平解放与民族独立',
      '确立了社会主义公有制的经济和制度根基'
    ],
    correctAnswer: 'A',
    explanation: '辛亥革命推翻了清王朝的反动统治，结束了统治中国两千多年的封建君主专制制度，建立了中华民国，极大地推动了中华民族的思想解放。但它没有彻底改变中国半殖民地半封建的社会性质，也就是没有彻底驱逐帝国主义。',
    difficulty: '简单',
    topic: '中国近代史'
  },

  // 生物
  {
    id: 'bio_q1',
    subject: '生物',
    type: 'practice',
    questionText: '下列关于绿色植物生命活动的叙述中，正确的是：',
    options: [
      '叶绿体是植物进行呼吸作用的主要场所',
      '光合作用的实质是合成分解有机物并储存能量',
      '植物通过根毛吸收的水分绝大部分通过蒸腾作用散失到空中',
      '在黑暗环境中，植物停止气体交换和能量散失'
    ],
    correctAnswer: 'C',
    explanation: '叶绿体是光合作用的场所，线粒体是呼吸作用的主要场所；光合作用是光能转化并储存有机物的过程；植物吸收的大部分水用于蒸腾作用以拉动水分矿物质上升及解热。黑暗中，植物仍有呼吸作用，不停止气体交换。',
    difficulty: '中等',
    topic: '植物生理学'
  },

  // 化学
  {
    id: 'chm_q1',
    subject: '化学',
    type: 'practice',
    questionText: '下列化学实验基本操作规范或现象解释中，合理的是：',
    options: [
      '稀释浓硫酸时，把水沿器壁缓慢倒入盛浓硫酸的烧杯中',
      '可用肥皂水来鉴别软水和硬水，软水起泡较多，硬水起泡少并有浮渣',
      '用过滤的方法能把溶液中溶解的食盐晶体快速分离出来',
      '用湿润的PH试纸测定酸溶液的PH，会使得测定结果更加偏酸'
    ],
    correctAnswer: 'B',
    explanation: 'A中稀释浓硫酸要“酸入水”否则会暴沸溅出；C中过滤分离的是不溶性固体沉淀而非溶解其中的食盐；D中湿润PH纸会稀释酸溶液，使其酸性减弱，导致测得的PH变大（偏碱倾向）。B项肥皂水检验软硬水是完全正确的科学现象。',
    difficulty: '中等',
    topic: '常见化学实验操作'
  },

  // 地理
  {
    id: 'geo_q1',
    subject: '地理',
    type: 'practice',
    questionText: '影响我国南方四川盆地气候温暖、多雾，且冬季气温明显高于同纬度长江中下游平原地区的主要自然因素是：',
    options: [
      '海陆分布因素',
      '秦岭与四周山脉的地形阻挡作用',
      '纬度偏低带来的太阳辐射',
      '洋流流经带来的暖湿气流'
    ],
    correctAnswer: 'B',
    explanation: '四川盆地四周山脉环绕，秦岭及北部大巴山对西伯利亚寒冷的北风和强烈冷空气起到了极强屏障阻挡作用，使得冷空气不易入侵，所以冬季比同纬度的东部平原更温暖，加上封闭地形，水汽不散，多云多雾。',
    difficulty: '中等',
    topic: '中国地形与气候'
  }
];

export const getInitialDb = (): DatabaseSchema => {
  return {
    users: [
      {
        id: 'student123',
        username: 'student123',
        name: '张小明',
        role: 'student',
        targetScore: 715,
        currentScore: 642,
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuC29_9R475IEKuS0EyRZeVjNawEUbjJpFCOrZz7rSlFtEt1EMfKgFrIr6vhf9bt_V47qu_DvLdf2D0yHUZPn-oxnzBq0sOc5TYSFbhGaUWAUUU0rHTHvi1l9wuPvTkBIwQ8NTENPoVSMhedAmxaFfBdo5N-x9pWEtAcGCuDEFoSG70FtLDOl0GrXm1FuMV0Purs43uMK4NAniLz_yiDhZ-y2nfW0OVW42GBkqGDJPwqSbCuQrz1ygUNT0VpDx94dfSLdetBr0bQeo6m',
        subjectsPerformance: {
          '语文': 78,
          '数学': 92,
          '英语': 79,
          '物理': 88,
          '政治': 85,
          '历史': 56,
          '生物': 72,
          '化学': 84,
          '地理': 65
        }
      },
      {
        id: 'liam_editor',
        username: 'liam',
        name: 'Liam Donovan',
        role: 'editor',
        targetScore: 0,
        currentScore: 0,
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3S1fwWSymYDj8h61c1aPzm5-mK-thqtJXTnM66MxCV8NobX7MC9tjygzXRU3eFN__5_BFF6loe61fJEp9RFHdfBnbFbYs2uJ2ANYkl4CuA80qk5h-sa6MI2k2FPERQF02cgsqlo0c8sC4fdTvREEOVPqtCxGfc4MFVaK3ObGb9TmfvpmxUB-vT49qEeWYquSUcDWy6sRdn8ItRER2y5eaRn6VxBt0awXkQOapMx5sKdzmIYALdSglqMdd52Ad3NymjUrYTiY57epX',
      },
      {
        id: 'admin@edupulse.tech',
        username: 'admin',
        name: 'Aris Thorne 博士',
        role: 'admin',
        targetScore: 750,
        currentScore: 0,
        avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB3S1fwWSymYDj8h61c1aPzm5-mK-thqtJXTnM66MxCV8NobX7MC9tjygzXRU3eFN__5_BFF6loe61fJEp9RFHdfBnbFbYs2uJ2ANYkl4CuA80qk5h-sa6MI2k2FPERQF02cgsqlo0c8sC4fdTvREEOVPqtCxGfc4MFVaK3ObGb9TmfvpmxUB-vT49qEeWYquSUcDWy6sRdn8ItRER2y5eaRn6VxBt0awXkQOapMx5sKdzmIYALdSglqMdd52Ad3NymjUrYTiY57epX',
      }
    ],
    questions: INITIAL_QUESTIONS,
    studyLogs: [
      {
        id: 'log1',
        userId: 'student123',
        subject: '数学',
        questionId: 'math_q1',
        selectedAnswer: 'A',
        isCorrect: true,
        timestamp: new Date(Date.now() - 3600000 * 24 * 3).toISOString()
      },
      {
        id: 'log2',
        userId: 'student123',
        subject: '语文',
        questionId: 'chi_q1',
        selectedAnswer: 'A',
        isCorrect: true,
        timestamp: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
      },
      {
        id: 'log3',
        userId: 'student123',
        subject: '数学',
        questionId: 'math_q2',
        selectedAnswer: 'B', // wrong answer
        isCorrect: false,
        timestamp: new Date(Date.now() - 3600000 * 24 * 1).toISOString()
      }
    ],
    testSessions: [
      // score histories for trend calculation
      {
        id: 'test_s1',
        userId: 'student123',
        subject: '数学',
        score: 75,
        totalQuestions: 10,
        correctCount: 7,
        answers: [],
        timestamp: '2026-09-15T10:00:00.000Z'
      },
      {
        id: 'test_s2',
        userId: 'student123',
        subject: '数学',
        score: 82,
        totalQuestions: 10,
        correctCount: 8,
        answers: [],
        timestamp: '2026-10-15T14:30:00.000Z'
      },
      {
        id: 'test_s3',
        userId: 'student123',
        subject: '数学',
        score: 88,
        totalQuestions: 10,
        correctCount: 9,
        answers: [],
        timestamp: '2026-11-20T09:15:00.000Z'
      },
      {
        id: 'test_s4',
        userId: 'student123',
        subject: '数学',
        score: 94,
        totalQuestions: 10,
        correctCount: 9,
        answers: [],
        timestamp: '2026-12-15T16:00:00.000Z'
      }
    ],
    announcements: [
      {
        id: 'ann1',
        title: '2026高三/中考物理大纲优化调整',
        content: '教育部最新发布本届物理学科大纲，力学各比例增加了5%，实验操作要点优化，请物理任课审核题库是否同步覆盖。',
        sender: 'Aris Thorne 博士',
        timestamp: new Date(Date.now() - 3600000 * 2).toISOString(),
        type: 'warning'
      },
      {
        id: 'ann2',
        title: '数据异地加密全量备份成功完成',
        content: '系统今日已安全迁移本季度所有期末测试和每日学情记录至云专线备份。系统运行全面正常稳定。',
        sender: '系统自动化总监',
        timestamp: new Date(Date.now() - 3600000 * 5).toISOString(),
        type: 'success'
      }
    ]
  };
};
