/* 虚构演示数据 · 小脆宝 FXPal v0.1 原型
 * 全部为虚构数据，用于演示结构，不是任何真实患者记录。
 * 结构对应 docs/SPEC.md §4 的读模型草案（person / behaviorEvent / languageNote / supportPlan /
 * medChange / recheckNode / familyMember / metricSeries）。
 *
 * 三套档案（切换必须整页联动，不许串档）：
 *   A  患儿 · 幼儿刚确诊（2 岁 4 个月）：记录少，用来演示「刚起步」的真实形态
 *   B  患儿 · 学龄长期随访（8 岁 1 个月）：记录多，用来演示「长期记下来」的形态
 *   C  母亲 · 前突变携带者（36 岁）：与 A 同一家庭，用来演示「分档不共表」（DIFF-MATRIX D1）
 */
window.FXS_DEMO = {
  notice: '以下全部为虚构演示数据，不对应任何真实患者。',
  brand: '小脆宝 FXPal',
  buildVersion: 'v0.1.0 · 原型',
  buildDate: '2026-11-25',
  /* 指标目录（指标卡与一图秀共用同一份；组名/顺序/项数必须两页一致） */
  metricCatalog: {
    categories: [
      { id: 'growth', label: '生长与身体' },
      { id: 'sleep', label: '睡眠与作息' },
      { id: 'logging', label: '记录强度' }
    ],
    metrics: [
      { code: 'weight', label: '体重', short: '体重', unit: 'kg', category: 'growth', cat: 'measure', decimals: 1 },
      { code: 'height', label: '身高', short: '身高', unit: 'cm', category: 'growth', cat: 'measure', decimals: 0 },
      { code: 'nightwake', label: '夜间醒来次数', short: '夜醒', unit: '次/晚', category: 'sleep', cat: 'count', decimals: 0 },
      { code: 'sleeplatency', label: '入睡所需时间', short: '入睡', unit: '分钟', category: 'sleep', cat: 'count', decimals: 0 },
      { code: 'behaviorCount', label: '行为事件记录条数', short: '行为事件', unit: '条/月', category: 'logging', cat: 'count', decimals: 0 },
      { code: 'languageCount', label: '语言观察记录条数', short: '语言观察', unit: '条/月', category: 'logging', cat: 'count', decimals: 0 }
    ]
  },
  familyRelationOptions: ['本人', '母亲', '父亲', '外祖母', '外祖父', '姨母', '表姐妹', '兄弟', '姐妹', '其他亲属'],
  profiles: [
    /* ---------------- A：患儿 · 幼儿刚确诊 ---------------- */
    {
      id: 'A',
      name: '幼儿 · 刚确诊',
      personLabel: '患儿（化名：小禾）',
      ageText: '2 岁 4 个月',
      alleleText: '全突变（CGG >200）',
      cggRepeatText: '>200',
      alleleClass: '全突变',
      carrierTrack: false,
      testedState: '已检测',
      reportDate: '2026-10-02',
      lab: '某三甲医院 遗传室（演示）',
      anchorNote: '锚点日 = 确诊日 2026-10-02',
      anchorDate: '2026-10-02',
      nextVisit: '2026-12-09',
      nextVisitNote: '儿童保健随访（演示）',
      todayHint: '今天可以记：一次行为事件，或一次语言观察',
      behaviorEvents: [
        { id: 'A-b1', at: '2026-11-22 09:40', antecedent: ['人多', '噪音'], behavior: ['尖叫', '躺地'], durationMin: 12, handled: '抱到商场母婴室，等他自己停下来', afterState: '平静', who: '妈妈' },
        { id: 'A-b2', at: '2026-11-18 17:10', antecedent: ['转换'], behavior: ['尖叫', '跑开'], durationMin: 8, handled: '直接抱走；提前预告了但没起作用', afterState: '疲惫', who: '妈妈' },
        { id: 'A-b3', at: '2026-11-09 12:30', antecedent: ['等待'], behavior: ['重复提问', '抓头发'], durationMin: 15, handled: '给了视觉计时器，指着还剩几格', afterState: '平静', who: '爸爸' },
        { id: 'A-b4', at: '2026-10-28 08:50', antecedent: ['身体不适'], behavior: ['尖叫'], durationMin: 5, handled: '把任务缩短成两步', afterState: '平静', who: '外婆' },
        { id: 'A-b5', at: '2026-10-17 16:00', antecedent: ['被拒绝'], behavior: ['躺地'], durationMin: 10, handled: '坐在旁边不说话，等结束', afterState: '继续玩', who: '妈妈' },
        { id: 'A-b6', at: '2026-10-05 10:20', antecedent: ['不明'], behavior: ['自伤（咬手）'], durationMin: 6, handled: '给了咬胶，换到沙发上', afterState: '平静', who: '妈妈' }
      ],
      languageNotes: [
        { id: 'A-l1', at: '2026-11-20', type: 'spontaneous', utterance: '「要 水」', context: '早餐时杯子空了自己说', partner: '妈妈', supportUsed: '无' },
        { id: 'A-l2', at: '2026-11-14', type: 'echolalia', utterance: '把「我们去洗手好不好」整句重复三遍', context: '洗手前，妈妈刚说完', partner: '妈妈', supportUsed: '手势指向洗手间' },
        { id: 'A-l3', at: '2026-10-30', type: 'comprehension', utterance: '听到「把鞋拿过来」，去门口拿了鞋', context: '出门前', partner: '爸爸', supportUsed: '无' },
        { id: 'A-l4', at: '2026-10-12', type: 'nonverbal', utterance: '拉着妈妈的手往柜子方向走，指着饼干盒', context: '下午加餐前', partner: '妈妈', supportUsed: '无' }
      ],
      milestones: [
        { id: 'A-m1', text: '能用两个词组合表达需求（如「要 水」）', checked: true, at: '2026-11-20' },
        { id: 'A-m2', text: '听到两步指令能完成第一步', checked: true, at: '2026-10-30' },
        { id: 'A-m3', text: '会主动指物给人看（不只是要东西）', checked: false, at: '' },
        { id: 'A-m4', text: '能回答「这是什么」', checked: false, at: '' }
      ],
      supportPlans: [
        { id: 'A-s1', category: '视觉日程', modality: 'visual', scene: '早晨起床到出门', since: '2026-10-20', observations: [
          { at: '2026-11-21', text: '自己走到日程板前掀掉「穿衣」那一格。' },
          { at: '2026-11-05', text: '第一次不用提示就去看了板子。' }
        ] },
        { id: 'A-s2', category: '提前预告', modality: 'mixed', scene: '离开游乐场 / 切换活动', since: '2026-11-05', observations: [
          { at: '2026-11-18', text: '预告了两次仍哭闹，可能需要更长的提前量。' }
        ] }
      ],
      medChanges: [
        { id: 'A-mc1', drugName: '演示药名（虚构占位）', changedAt: '2026-11-12', doseBefore: '未记录', doseAfter: '照处方（演示未填具体）', reason: '复诊后调整（家长记录）', windowFrom: '2026-11-12', windowTo: '2026-11-26', linkedRefs: ['A-b1'] }
      ],
      recheckNodes: [],
      familyMembers: [
        { id: 'A-f1', relation: '本人（患儿）', tested: '已检测', reportDate: '2026-10-02', cggRepeatText: '>200', alleleClass: '全突变', lab: '某三甲医院 遗传室（演示）', clue: '—' },
        { id: 'A-f2', relation: '母亲', tested: '已检测', reportDate: '2026-10-02', cggRepeatText: '约 92', alleleClass: '前突变', lab: '某三甲医院 遗传室（演示）', clue: '本人有早绝经家族史（家属自述）' },
        { id: 'A-f3', relation: '父亲', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '—' },
        { id: 'A-f4', relation: '外祖母', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '家属自述 41 岁绝经' },
        { id: 'A-f5', relation: '姨母', tested: '不清楚', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '家属自述「好像查过，单子找不到了」' }
      ],
      series: {
        weight: [
          { at: '2026-06-10', value: 11.2, source: '社区体检（演示）' },
          { at: '2026-09-02', value: 11.8, source: '社区体检（演示）' },
          { at: '2026-11-19', value: 12.1, source: '家中体重秤（演示）' }
        ],
        height: [
          { at: '2026-09-02', value: 88, source: '社区体检（演示）' },
          { at: '2026-11-19', value: 90, source: '家中身高尺（演示）' }
        ],
        nightwake: [
          { at: '2026-10-15', value: 4, source: '家长夜间记录（演示）' },
          { at: '2026-11-15', value: 2, source: '家长夜间记录（演示）' }
        ],
        sleeplatency: [
          { at: '2026-11-10', value: 45, source: '家长手记（演示）' }
        ],
        behaviorCount: [
          { at: '2026-09', value: 1, source: '本台记录计数（演示）' },
          { at: '2026-10', value: 3, source: '本台记录计数（演示）' },
          { at: '2026-11', value: 2, source: '本台记录计数（演示）' }
        ],
        languageCount: [
          { at: '2026-10', value: 2, source: '本台记录计数（演示）' },
          { at: '2026-11', value: 2, source: '本台记录计数（演示）' }
        ]
      }
    },

    /* ---------------- B：患儿 · 学龄长期随访 ---------------- */
    {
      id: 'B',
      name: '学龄 · 长期随访',
      personLabel: '患儿（化名：小岚）',
      ageText: '8 岁 1 个月',
      alleleText: '全突变（CGG >200）',
      cggRepeatText: '>200',
      alleleClass: '全突变',
      carrierTrack: false,
      testedState: '已检测',
      reportDate: '2019-04-18',
      lab: '某儿童医院 遗传门诊（演示）',
      anchorNote: '锚点日 = 确诊日 2019-04-18',
      anchorDate: '2019-04-18',
      nextVisit: '2026-12-03',
      nextVisitNote: '发育行为门诊随访（演示）',
      todayHint: '今天可以记：学校那条支持策略的观察，或一次语言观察',
      behaviorEvents: [
        { id: 'B-b1', at: '2026-11-24 15:20', antecedent: ['转换', '等待'], behavior: ['重复提问', '拍桌子'], durationMin: 7, handled: '给视觉计时器 + 允许去走廊走一圈', afterState: '平静', who: '资源教师' },
        { id: 'B-b2', at: '2026-11-21 11:05', antecedent: ['噪音'], behavior: ['捂耳朵', '尖叫'], durationMin: 9, handled: '带到安静角，戴耳机 5 分钟', afterState: '疲惫', who: '班主任' },
        { id: 'B-b3', at: '2026-11-19 08:30', antecedent: ['被拒绝'], behavior: ['躺地'], durationMin: 4, handled: '先不劝，等他自己起来', afterState: '继续上课', who: '妈妈' },
        { id: 'B-b4', at: '2026-11-17 16:40', antecedent: ['人多'], behavior: ['跑开'], durationMin: 6, handled: '在门口等，牵回来', afterState: '平静', who: '外婆' },
        { id: 'B-b5', at: '2026-11-14 10:00', antecedent: ['身体不适'], behavior: ['拒绝任务', '哭'], durationMin: 20, handled: '把作业减到一半', afterState: '疲惫', who: '资源教师' },
        { id: 'B-b6', at: '2026-11-10 13:15', antecedent: ['不明'], behavior: ['自伤（咬手）'], durationMin: 5, handled: '给咬胶，换座位', afterState: '平静', who: '班主任' },
        { id: 'B-b7', at: '2026-11-06 09:10', antecedent: ['等待'], behavior: ['重复提问'], durationMin: 12, handled: '写下「还要等几格」给他看', afterState: '平静', who: '妈妈' },
        { id: 'B-b8', at: '2026-11-02 17:30', antecedent: ['转换'], behavior: ['尖叫'], durationMin: 3, handled: '提前 5 分钟预告后明显变短', afterState: '平静', who: '妈妈' },
        { id: 'B-b9', at: '2026-10-27 12:00', antecedent: ['噪音', '人多'], behavior: ['捂耳朵'], durationMin: 4, handled: '去图书角', afterState: '平静', who: '资源教师' },
        { id: 'B-b10', at: '2026-10-21 15:45', antecedent: ['被拒绝'], behavior: ['拍桌子'], durationMin: 6, handled: '把任务拆成两步', afterState: '平静', who: '班主任' },
        { id: 'B-b11', at: '2026-10-14 08:20', antecedent: ['身体不适'], behavior: ['拒绝任务'], durationMin: 18, handled: '当天请假回家', afterState: '疲惫', who: '妈妈' },
        { id: 'B-b12', at: '2026-10-08 10:30', antecedent: ['等待'], behavior: ['重复提问'], durationMin: 10, handled: '视觉计时器', afterState: '平静', who: '资源教师' },
        { id: 'B-b13', at: '2026-09-29 16:10', antecedent: ['转换'], behavior: ['跑开'], durationMin: 8, handled: '牵回来，重申规则', afterState: '平静', who: '妈妈' },
        { id: 'B-b14', at: '2026-09-18 09:50', antecedent: ['不明'], behavior: ['哭'], durationMin: 14, handled: '抱了一会儿', afterState: '平静', who: '妈妈' }
      ],
      languageNotes: [
        { id: 'B-l1', at: '2026-11-23', type: 'spontaneous', utterance: '「今天 小宇 没来，我有点不开心」', context: '放学路上自己说', partner: '妈妈', supportUsed: '无' },
        { id: 'B-l2', at: '2026-11-20', type: 'spontaneous', utterance: '「可以先看 五分钟 吗」——自己用计时器谈条件', context: '写作业前', partner: '爸爸', supportUsed: '视觉计时器' },
        { id: 'B-l3', at: '2026-11-13', type: 'echolalia', utterance: '重复老师整句「同学们把书翻到第七页」', context: '上课时，声音比老师大', partner: '资源教师', supportUsed: '手势提示' },
        { id: 'B-l4', at: '2026-11-08', type: 'comprehension', utterance: '听懂三步指令：拿书包、装水壶、到门口等', context: '出门前', partner: '妈妈', supportUsed: '口头一次' },
        { id: 'B-l5', at: '2026-10-30', type: 'spontaneous', utterance: '「我不想 去 那个 吵的地方」', context: '周末去商场前', partner: '妈妈', supportUsed: '无' },
        { id: 'B-l6', at: '2026-10-24', type: 'nonverbal', utterance: '把耳机递给妈妈，指着电视', context: '电视声音太大', partner: '妈妈', supportUsed: '无' },
        { id: 'B-l7', at: '2026-10-16', type: 'echolalia', utterance: '重复动画片台词一整段（音调模仿得很像）', context: '玩玩具时', partner: '外婆', supportUsed: '无' },
        { id: 'B-l8', at: '2026-10-09', type: 'comprehension', utterance: '听到「等一下再说」能停下来等 2 分钟', context: '妈妈在打电话', partner: '妈妈', supportUsed: '手势' },
        { id: 'B-l9', at: '2026-09-26', type: 'spontaneous', utterance: '「我 今天 帮老师 发本子了」', context: '晚饭时主动说', partner: '全家', supportUsed: '无' },
        { id: 'B-l10', at: '2026-09-20', type: 'nonverbal', utterance: '拉资源教师的手，指向自己的耳朵', context: '教室广播响', partner: '资源教师', supportUsed: '无' },
        { id: 'B-l11', at: '2026-09-12', type: 'echolalia', utterance: '重复「不可以跑」三遍（自己的语气）', context: '走廊里', partner: '班主任', supportUsed: '无' },
        { id: 'B-l12', at: '2026-09-05', type: 'comprehension', utterance: '看懂日程板上「体育课取消」后自己换了鞋', context: '早上到校', partner: '资源教师', supportUsed: '视觉日程' }
      ],
      milestones: [
        { id: 'B-m1', text: '能用完整句子说清一件今天发生的事', checked: true, at: '2026-11-23' },
        { id: 'B-m2', text: '会用「因为」讲原因', checked: true, at: '2026-10-30' },
        { id: 'B-m3', text: '能在被拒绝后自己提替代方案', checked: true, at: '2026-11-20' },
        { id: 'B-m4', text: '能接住别人的玩笑', checked: false, at: '' },
        { id: 'B-m5', text: '能在小组里轮流发言不打断', checked: false, at: '' }
      ],
      supportPlans: [
        { id: 'B-s1', category: '视觉日程', modality: 'visual', scene: '在校全天 + 早晨出门', since: '2024-09-02', observations: [
          { at: '2026-11-24', text: '取消体育课那天，他自己换了鞋，没有问人。' },
          { at: '2026-10-28', text: '板子被擦了没重写，那天出现了两次重复提问。' }
        ] },
        { id: 'B-s2', category: '提前预告', modality: 'mixed', scene: '活动切换 / 离开喜欢的地方', since: '2025-03-11', observations: [
          { at: '2026-11-02', text: '提前 5 分钟预告后，尖叫从 8 分钟缩到 3 分钟。' }
        ] },
        { id: 'B-s3', category: '安静角与降噪耳机', modality: 'visual', scene: '教室广播 / 食堂 / 商场', since: '2025-09-15', observations: [
          { at: '2026-11-21', text: '自己去拿了耳机，没等人给。' }
        ] },
        { id: 'B-s4', category: '任务拆分', modality: 'visual', scene: '写作业 / 抄写', since: '2026-02-20', observations: [
          { at: '2026-10-21', text: '拆成两步后能自己完成，不用陪。' }
        ] },
        { id: 'B-s5', category: '资源教师协作', modality: 'mixed', scene: '每周二、四下午', since: '2023-09-01', observations: [
          { at: '2026-11-14', text: '这周开始由资源教师带他做课前预告。' }
        ] }
      ],
      medChanges: [
        { id: 'B-mc1', drugName: '演示药名一（虚构占位）', changedAt: '2025-11-20', doseBefore: '未记录', doseAfter: '照处方（演示未填具体）', reason: '门诊调整（家长记录）', windowFrom: '2025-11-20', windowTo: '2025-12-04', linkedRefs: [] },
        { id: 'B-mc2', drugName: '演示药名一（虚构占位）', changedAt: '2026-04-15', doseBefore: '照处方（演示未填具体）', doseAfter: '照处方（演示未填具体）', reason: '复诊后调整（家长记录）', windowFrom: '2026-04-15', windowTo: '2026-04-29', linkedRefs: [] },
        { id: 'B-mc3', drugName: '演示药名二（虚构占位）', changedAt: '2026-11-12', doseBefore: '未用过', doseAfter: '照处方（演示未填具体）', reason: '入睡困难加重，门诊加用（家长记录）', windowFrom: '2026-11-12', windowTo: '', linkedRefs: ['B-b1', 'B-b6'] }
      ],
      recheckNodes: [],
      familyMembers: [
        { id: 'B-f1', relation: '本人（患儿）', tested: '已检测', reportDate: '2019-04-18', cggRepeatText: '>200', alleleClass: '全突变', lab: '某儿童医院 遗传门诊（演示）', clue: '—' },
        { id: 'B-f2', relation: '母亲', tested: '已检测', reportDate: '2019-05-06', cggRepeatText: '约 110', alleleClass: '前突变', lab: '某儿童医院 遗传门诊（演示）', clue: '家属自述 35 岁起月经不规律（待核）' },
        { id: 'B-f3', relation: '妹妹', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '4 岁，幼儿园老师说「话少」（家属自述）' },
        { id: 'B-f4', relation: '姨母', tested: '已检测', reportDate: '2020-08-12', cggRepeatText: '约 78', alleleClass: '前突变', lab: '外院（演示）', clue: '因家族史主动去查' },
        { id: 'B-f5', relation: '表姐', tested: '不清楚', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '家属自述「查过，结果没留」' },
        { id: 'B-f6', relation: '外祖母', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '—' }
      ],
      series: {
        weight: [
          { at: '2025-06-20', value: 22.4, source: '学校体检（演示）' },
          { at: '2026-01-12', value: 24.1, source: '门诊（演示）' },
          { at: '2026-06-18', value: 26.0, source: '学校体检（演示）' },
          { at: '2026-11-15', value: 27.3, source: '家中体重秤（演示）' }
        ],
        height: [
          { at: '2025-06-20', value: 121, source: '学校体检（演示）' },
          { at: '2026-01-12', value: 125, source: '门诊（演示）' },
          { at: '2026-06-18', value: 128, source: '学校体检（演示）' },
          { at: '2026-11-15', value: 131, source: '家中身高尺（演示）' }
        ],
        nightwake: [
          { at: '2026-07-10', value: 2, source: '家长夜间记录（演示）' },
          { at: '2026-08-10', value: 3, source: '家长夜间记录（演示）' },
          { at: '2026-09-10', value: 2, source: '家长夜间记录（演示）' },
          { at: '2026-10-10', value: 1, source: '家长夜间记录（演示）' },
          { at: '2026-11-10', value: 1, source: '家长夜间记录（演示）' }
        ],
        sleeplatency: [
          { at: '2026-07-10', value: 55, source: '家长手记（演示）' },
          { at: '2026-08-10', value: 48, source: '家长手记（演示）' },
          { at: '2026-09-10', value: 50, source: '家长手记（演示）' },
          { at: '2026-10-10', value: 42, source: '家长手记（演示）' },
          { at: '2026-11-10', value: 38, source: '家长手记（演示）' }
        ],
        behaviorCount: [
          { at: '2026-07', value: 3, source: '本台记录计数（演示）' },
          { at: '2026-08', value: 4, source: '本台记录计数（演示）' },
          { at: '2026-09', value: 4, source: '本台记录计数（演示）' },
          { at: '2026-10', value: 5, source: '本台记录计数（演示）' },
          { at: '2026-11', value: 5, source: '本台记录计数（演示）' }
        ],
        languageCount: [
          { at: '2026-07', value: 2, source: '本台记录计数（演示）' },
          { at: '2026-08', value: 2, source: '本台记录计数（演示）' },
          { at: '2026-09', value: 4, source: '本台记录计数（演示）' },
          { at: '2026-10', value: 3, source: '本台记录计数（演示）' },
          { at: '2026-11', value: 3, source: '本台记录计数（演示）' }
        ]
      }
    },

    /* ---------------- C：母亲 · 前突变携带者（与 A 同一家庭） ---------------- */
    {
      id: 'C',
      name: '母亲 · 前突变携带者',
      personLabel: '本人（化名：阿静）',
      ageText: '36 岁',
      alleleText: '前突变（CGG 约 92）',
      cggRepeatText: '约 92',
      alleleClass: '前突变',
      carrierTrack: true,
      testedState: '已检测',
      reportDate: '2026-10-02',
      lab: '某三甲医院 遗传室（演示）',
      anchorNote: '锚点日 = 本人拿到报告日 2026-10-02',
      anchorDate: '2026-10-02',
      nextVisit: '2027-03-16',
      nextVisitNote: '遗传咨询随访（演示）',
      todayHint: '今天可以记：一次复查节点，或补一位家系成员的检测状态',
      behaviorEvents: [],
      languageNotes: [],
      milestones: [],
      supportPlans: [],
      medChanges: [],
      recheckNodes: [
        { id: 'C-r1', dueAt: '2026-12-08', item: '妇科内分泌评估（月经周期记录带去）', site: '某三甲医院 妇科（演示）', resultText: '' },
        { id: 'C-r2', dueAt: '2027-03-16', item: '遗传咨询随访', site: '某三甲医院 遗传室（演示）', resultText: '' },
        { id: 'C-r3', dueAt: '2026-10-02', item: 'FMR1 重复数检测', site: '某三甲医院 遗传室（演示）', resultText: 'CGG 约 92（前突变）' }
      ],
      familyMembers: [
        { id: 'C-f1', relation: '本人', tested: '已检测', reportDate: '2026-10-02', cggRepeatText: '约 92', alleleClass: '前突变', lab: '某三甲医院 遗传室（演示）', clue: '因孩子确诊后做家系检测' },
        { id: 'C-f2', relation: '本人（患儿）', tested: '已检测', reportDate: '2026-10-02', cggRepeatText: '>200', alleleClass: '全突变', lab: '某三甲医院 遗传室（演示）', clue: '先证者' },
        { id: 'C-f3', relation: '姨母', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '家属自述「一直没怀上」（待核）' },
        { id: 'C-f4', relation: '外祖母', tested: '未检测', reportDate: '', cggRepeatText: '', alleleClass: '未检测', lab: '', clue: '家属自述 41 岁绝经' }
      ],
      series: {}
    }
  ]
};
