/* 小脆宝 FragxPal · 脆性 X 综合征（Fragile X Syndrome，FXS · 罕见病 R3 #29）家长代记工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（31 项指标）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 3 项离散散点 chartMode:'dots' 不连线）；
 *  3. FMR1 CGG 重复与甲基化原文照录、ABC-C FXS 6 因子与 Vineland-3 报告原值、感统焦虑 ABC 日记、语言四类分轨、共患病四独立轨道与家系携带者清单（0 推算、0 总评）；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床试验走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '表达面与评估面并置', subs: [{ key: 'overview', label: '全景并置总览' }, { key: 'alerts', label: '共患病与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量与观察明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（感统/眼神/睡眠）' }] },
    { key: 'treatment', label: '基因与康复/感统', sub: 'FMR1原文与ABC日记', subs: [{ key: 'regimen_plan', label: 'ST/OT康复、IEP与观察窗' }, { key: 'genetic_profile', label: 'FMR1 CGG重复与FMRP原文' }, { key: 'sensory_behavior', label: '感统超敏与焦虑ABC日记' }] },
    { key: 'care', label: '语言、共患病与家系', sub: '分轨记录与携带者清单', subs: [{ key: 'language_comm', label: '语言沟通四类分轨' }, { key: 'abcc_vineland', label: 'ABC-C 6因子与Vineland原值' }, { key: 'comorbidities', label: '癫痫/中耳炎/心超MVP/斜视' }, { key: 'family_pedigree', label: '家系携带者筛查清单' }] },
    { key: 'trials', label: '临床研究', sub: 'FXS 精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/量表/脑电图/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录药物' }, { key: 'hospitals', label: '就诊医院与MDT' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '家长问题清单与私密区', subs: [{ key: 'prep', label: '复诊准备与问题清单' }, { key: 'feelings', label: '家长私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'language_comm',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 7,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.sensoryBehaviorLogs, prof.languageCommLogs, prof.abccVinelandLogs, prof.comorbidityScreens, prof.familyCarrierScreens, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      st_speech_therapy: '#1e5a8a',
      ot_sensory_therapy: '#0f766e',
      iep_school_support: '#2f855a',
      parent_behavior_coaching: '#6b4c9a',
      symptom_med_window: '#c05621'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      st_speech_therapy: '言语语言治疗（ST）与沟通训练',
      ot_sensory_therapy: '作业治疗（OT）与感觉统合支持',
      iep_school_support: '学校/幼儿园 IEP 个别化教育支持',
      parent_behavior_coaching: 'ABA / CBT 行为支持与家长培训',
      symptom_med_window: '对症处方用药观察窗口（照处方抄录）',
      other: '其他照护/随访支持记录'
    }
    return map[kind] || kind || '随访支持记录'
  }

  function commKindLabel(kind) {
    var map = {
      spontaneous: '自发表达',
      echolalia: '仿说/重复言语',
      comprehension: '语言理解',
      nonverbal: '非口语沟通'
    }
    return map[kind] || kind || '沟通观察'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'fragile-x:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var gp = prof.fmr1Record || {}
    var lines = [
      '【小脆宝 FragxPal · 脆性 X 综合征（FXS）家长代记复诊客观摘要（已排除全部私密记录）】',
      '患儿：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      'FMR1 分子报告原话：' + (gp.cggRepeatVerbatim || '未登记') + ' ｜ 照抄档位：' + (gp.alleleClassVerbatim || '未检测') + ' ｜ 甲基化：' + (gp.methylationVerbatim || '未登记'),
      '最新核心随访指标（评估原值与家长表达面分轨并列）：'
    ]
    var keys = ['VINELAND_ABC_SCORE', 'ABCC_FX_IRRITABILITY', 'ABCC_FX_SOC_AVOIDANCE', 'ABCC_FX_HYPERACTIVITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE', 'WEEKLY_MELTDOWN_COUNT', 'SPONTANEOUS_PHRASE_LEN', 'SLEEP_LATENCY_MIN', 'WEEKLY_ST_OT_HOURS', 'OTITIS_MEDIA_ANNUAL_EPISODES', 'SEIZURE_MONTHLY_COUNT', 'AORTIC_ROOT_ZSCORE']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('家长待问发育行为/遗传/康复多学科门诊医生问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的发育行为儿科/遗传咨询复诊沟通用语（只并列事实，不做因果推断、不推算扩增概率、不给用药加减量建议）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'SENSORY_ANXIETY_OVERLOAD_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 可自调/平稳</span>' : (v === 2 ? '<span class="tag">2 级 · 预告可平复</span>' : '<span class="tag">' + v + ' 级 · 需环境撤离</span>')
    if (def.key === 'SOCIAL_GAZE_COMMUNICATION_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 熟人多轮互动</span>' : (v === 2 ? '<span class="tag">2 级 · 侧视问候</span>' : '<span class="tag">' + v + ' 级 · 回避直视</span>')
    if (def.key === 'SLEEP_HYPERACTIVITY_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 节律平稳</span>' : '<span class="tag">' + v + ' 级 · 持续观察</span>'
    if (def.key === 'FMR1_CGG_REPEAT_UPPER') return '<span class="tag">主峰 ' + fmtNum(v, 0) + ' 次</span>'
    if (def.key === 'FMR1_METHYLATION_PCT') return '<span class="tag">' + fmtNum(v, 1) + '%</span>'
    if (def.key === 'FMRP_BLOOD_EXPRESSION_PCT') return '<span class="tag">' + fmtNum(v, 1) + '%</span>'
    if (def.key === 'SEIZURE_MONTHLY_COUNT') return v === 0 ? '<span class="tag ok">0 次/月</span>' : '<span class="tag">' + fmtNum(v, 0) + ' 次/月</span>'
    if (def.key === 'AORTIC_ROOT_ZSCORE') return '<span class="tag">Z ' + (v >= 0 ? '+' : '') + fmtNum(v, 2) + '</span>'
    return '<span class="tag">' + fmtNum(v, def.decimals) + ' ' + esc(def.unit) + '</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史记录</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var gp = prof.fmr1Record || {}
    var sens = labsFor(prof, 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'all').pop()
    var gaze = labsFor(prof, 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'all').pop()
    var vin = labsFor(prof, 'VINELAND_ABC_SCORE', 'all').pop()
    var irr = labsFor(prof, 'ABCC_FX_IRRITABILITY', 'all').pop()
    var socAv = labsFor(prof, 'ABCC_FX_SOC_AVOIDANCE', 'all').pop()
    var stOt = labsFor(prof, 'WEEKLY_ST_OT_HOURS', 'all').pop()

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>共患病独立轨道与复诊准备提醒（本台无综合严重度总评）</h2><p>家长感统/语言日常观察、外院 ABC-C/Vineland 原值与癫痫/中耳炎/心超/眼科各自独立记账</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>表达面（家长感统与眼神观察）</span><strong>感统 ' + (sens ? fmtNum(sens.value, 0) + ' 级' : '—') + ' · 眼神 ' + (gaze ? fmtNum(gaze.value, 0) + ' 级' : '—') + '</strong><small>分轨记录可观察事实，不与量表合成总分</small></div>' +
          '<div class="stat-box"><span>评估面（外院量表报告原值）</span><strong>Vineland ' + (vin ? fmtNum(vin.value, 0) : '—') + ' · 易激惹 ' + (irr ? fmtNum(irr.value, 0) : '—') + '</strong><small>ABC-C 社交回避 ' + (socAv ? fmtNum(socAv.value, 0) + ' 分' : '—') + ' · 照录外院评估单</small></div>' +
          '<div class="stat-box"><span>FMR1 档位（报告原文）与康复</span><strong>' + esc(gp.alleleClassVerbatim || '未检测') + ' · ST/OT ' + (stOt ? fmtNum(stOt.value, 1) + 'h/周' : '—') + '</strong><small>这是报告原文；它意味着什么，这一句需要问你的医生</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">家长待问发育行为/遗传/康复多学科门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '家长整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #29 脆性 X 综合征（Fragile X Syndrome，FXS）· 家长代记本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '确诊随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离家长私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>表达面（家长感统与社交观察）</span><strong>感统过载 ' + (sens ? fmtNum(sens.value, 0) + ' 级' : '—') + ' · 眼神 ' + (gaze ? fmtNum(gaze.value, 0) + ' 级' : '—') + '</strong><small>最近观察：' + (sens ? esc(sens.date) : '—') + ' · 行为/语言/IEP分轨记录</small></div>' +
        '<div class="stat-box"><span>评估面（Vineland-3 与 ABC-C 原值）</span><strong>Vineland ' + (vin ? fmtNum(vin.value, 0) : '—') + ' · 易激惹 ' + (irr ? fmtNum(irr.value, 0) : '—') + ' / 回避 ' + (socAv ? fmtNum(socAv.value, 0) : '—') + '</strong><small>最近评估：' + (vin ? esc(vin.date) : '—') + ' · 照录机构原值</small></div>' +
        '<div class="stat-box"><span>FMR1 报告原文与家系轨道</span><strong>' + esc(gp.alleleClassVerbatim || '未检测') + '（' + esc(gp.cggRepeatVerbatim ? gp.cggRepeatVerbatim.split('（')[0].trim() : '待补') + '）</strong><small>癫痫 / 中耳炎 / 心超MVP / 斜视 四独立轨道</small></div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>门诊随访与照护计划（病历原话照录 · 可疑抽搐发作或急性耳痛请及时就医）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大 FXS 家长代记随访分组（31 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记评估/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>家长常用入口</h2><p>记录 ST/OT 康复与 IEP 策略、打开多指标一图秀、登记语言四类观察或整理家系携带者筛查清单</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + 康复/IEP/观察窗泳道 + 感统/眼神/睡眠 3 项离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录康复、IEP 或用药观察窗</strong><span>言语 ST、感统 OT、学校视觉日程 IEP 与对症用药观察窗口</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入语言、共患病与家系清单</strong><span>自发/仿说/理解/非口语分轨、癫痫/中耳炎/心超MVP 及家系 CGG 筛查</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成多学科复诊沟通草稿</strong><span>脱敏客观记录一键填入 AI 面板，家长私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开评估与家长观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检测/评估机构与来源方式</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新记录</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var trs = state.showEpisodes ? (prof.treatments || []) : []
    var laneCount = Math.max(3, trs.length)
    var W = 840, padT = 20 + laneCount * 18, padB = 34
    var H = 262 + padT
    var padL = 46, padR = 168
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + idx * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? (def.key === 'SLEEP_HYPERACTIVITY_GRADE' ? 3 : 4) : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '门诊/家长代记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>脆性 X 综合征多指标行为、语言与康复随访一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道 ST/OT/IEP/观察窗历程；感统焦虑过载、眼神社交与睡眠多动 3 项严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示康复/IEP泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="脆性 X 综合征多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 各条连续曲线按自身全期范围独立归一化（不可跨线直比），只呈现同一时间轴上同时发生了什么，不代表因果关系；3 项离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var gp = prof.fmr1Record || {}
    if (sub === 'genetic_profile') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>FMR1 基因 CGG 重复、甲基化与 FMRP 蛋白表达原话照录</h2><p>这是报告上的原文；它意味着什么、是否需要家系扩展检测，这一句需要问你的医生（本台绝不做数值推导或扩增概率估计）</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与位点</span><strong>' + esc(gp.geneSymbolText || 'FMR1 (Xq27.3)') + '</strong></div>' +
          '<div class="kv-item"><span>照抄报告档位</span><strong>' + esc(gp.alleleClassVerbatim || '未检测') + '</strong></div>' +
          '<div class="kv-item"><span>代记家长与分工</span><strong>' + esc(gp.caregiverProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((gp.reportOrg || '—') + ' · ' + (gp.specimenDate || '—')) + '</strong></div>' +
          '<div class="kv-item"><span>报告编号备注</span><strong>' + esc(gp.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>基因档案摘要标签</span><strong>' + esc(gp.subtypeLabel || '—') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">CGG 三核苷酸重复数原文（照抄报告）</h3><p class="para">' + esc(gp.cggRepeatVerbatim || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">FMR1 启动子甲基化与双 X 失活原文</h3><p class="para">' + esc(gp.methylationVerbatim || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">外周血 FMRP 蛋白表达报告原文</h3><p class="para">' + esc(gp.fmrpProteinVerbatim || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">家系验证与遗传咨询摘要原话</h3><p class="para">' + esc(gp.inheritanceNote || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'sensory_behavior') {
      var list = filterPublicRecords(prof.sensoryBehaviorLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>感觉统合超敏与焦虑爆发诱因 ABC 日记</h2><p>按「前因 Antecedent → 可观察行为 Behavior → 安抚处理与时长」客观记录，与语言/IEP 分轨不合成总分</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-sensory-behavior">＋ 登记感统/焦虑 ABC 事件</button></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.observedOn) + ' · ' + esc(m.timepointLabel) + ' ｜ 【前因】' + esc(m.antecedentTags || '—') + ' ｜ 【表现】' + esc(m.observableBehavior || '—') + '（' + fmtNum(m.durationMin, 0) + ' 分钟）</strong>' +
            '<p class="item-body">安抚与后续：' + esc(m.calmingStrategyNote || '') + '</p>' +
            '<small>感统过载 ' + esc(m.sensoryOverloadLevel != null ? m.sensoryOverloadLevel + ' 级' : '—') + ' · 眼神社交 ' + esc(m.socialGazeLevel != null ? m.socialGazeLevel + ' 级' : '—') + ' · 睡眠多动 ' + esc(m.sleepHyperLevel != null ? m.sleepHyperLevel + ' 级' : '—') + ' · ' + esc(m.recorderOrg || '家长代记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无感统与焦虑 ABC 日记</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>言语 ST / 作业 OT 康复训练、学校 IEP 策略与对症用药观察窗口（同步一图秀泳道）</h2><p>持续支持策略与对症处方观察窗分项登记，本台不评价单一方案优劣、不给剂量建议</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录康复/IEP/观察窗</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '进行中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.weeklyHours != null ? ' · 每周 ' + t.weeklyHours + ' 课时' : '') + (t.modalityText ? ' · 呈现方式：' + esc(t.modalityText) : '') + (t.observationNote ? ' · 观察：' + esc(t.observationNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无康复/IEP或观察窗记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录康复/IEP/观察窗</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'abcc_vineland') {
      var avs = filterPublicRecords(prof.abccVinelandLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>ABC-C FXS 6 因子与 Vineland-3 适应行为评估报告原值台账</h2><p>全部原值照录自外院发育行为评估单，工作台不自造总分、不换算发育商</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-abcc-vineland">＋ 登记量表评估原值</button></div>' +
        '<ul class="list">' + (avs.map(function (a) {
          return '<li><div><strong>' + esc(a.assessedOn) + ' · 【ABC-C 6因子】易激惹 ' + fmtNum(a.abccIrritability, 0) + ' / 多动 ' + fmtNum(a.abccHyperactivity, 0) + ' / 社交回避 ' + fmtNum(a.abccSocialAvoidance, 0) + ' / 退缩 ' + fmtNum(a.abccLethargy, 0) + ' / 刻板 ' + fmtNum(a.abccStereotypy, 0) + ' / 言语 ' + fmtNum(a.abccInappropriateSp, 0) + '</strong>' +
            '<p class="item-body">【Vineland-3 原值】沟通 ' + fmtNum(a.vinelandComm, 0) + ' · 日常自理 ' + fmtNum(a.vinelandDailyLiving, 0) + ' · 社会化 ' + fmtNum(a.vinelandSocialization, 0) + ' ｜ ' + esc(a.reportSummaryNote || '') + '</p>' +
            '<small>评估机构：' + esc(a.assessorOrg || '发育行为门诊') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无量表评估记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'comorbidities') {
      var cms = filterPublicRecords(prof.comorbidityScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>共患病四条独立随访轨道（癫痫 EEG / 中耳炎 / 心超 MVP / 眼科斜视）</h2><p>各专科检查日期、报告原文摘录与下次复查计划独立记录，本台不设整体严重度总评</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-comorbidity">＋ 登记共患病专科筛查</button></div>' +
        '<ul class="list">' + (cms.map(function (c) {
          return '<li><div><strong>' + esc(c.screenedOn) + ' · ' + esc(c.trackTitle) + (c.episodeCount != null ? '（发作计数：' + fmtNum(c.episodeCount, 0) + ' 次）' : '') + '</strong>' +
            '<p class="item-body">专科报告原文：' + esc(c.findingVerbatim || '—') + '</p>' +
            '<small>下次复查安排：' + esc(c.nextDueNote || '—') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无共患病专科记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'family_pedigree') {
      var fms = filterPublicRecords(prof.familyCarrierScreens)
      var untested = fms.filter(function (f) { return f.testedStatus === '未检测' })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家系 FMR1 携带者筛查清单（只记录状态与原文，不推算扩增概率）</h2><p>谁需要检测、什么时候检测，这一句需要问你的医生（或遗传咨询师）。清单不含电话住址，导出前请核对第三人隐私。</p></div>' +
        '<div class="toolbar"><button type="button" class="btn-ghost" data-action="export-family-csv">导出遗传咨询清单（CSV）</button><button type="button" class="btn-primary" data-action="add-family-carrier">＋ 登记家系成员</button></div></div>' +
        '<ul class="list">' + (fms.map(function (f) {
          return '<li><div><strong>' + esc(f.relationLabel) + '</strong> <span class="tag">' + esc(f.testedStatus) + '</span> <span class="tag">' + esc(f.alleleClassVerbatim || '未检测') + '</span>' +
            '<p class="item-body">CGG 报告原文：' + esc(f.cggRepeatVerbatim || '未检测/暂无') + (f.fxtasFxpoiClueNote ? ' ｜ 家属线索/独立随访：' + esc(f.fxtasFxpoiClueNote) : '') + '</p>' +
            '<small>' + esc(f.reportDate || '无报告日期') + (f.labOrg ? ' · ' + esc(f.labOrg) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无家系成员记录</li>') + '</ul>' +
        '<h3 class="sub-h3">状态为「未检测」的成员（' + untested.length + ' 人 · 仅作状态登记，无任何检测建议）</h3>' +
        '<p class="para">' + (untested.length ? untested.map(function (u) { return esc(u.relationLabel) + '（状态：未检测）' }).join('、') : '当前清单无未检测成员。') + '</p>' +
      '</section>'
    }

    var lgs = filterPublicRecords(prof.languageCommLogs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>语言与沟通四类分轨观察（自发 / 仿说 / 理解 / 非口语）</h2><p>原话照录不润色；里程碑仅记录勾选与日期，不做达成率百分比或进度条</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-language-comm">＋ 登记语言沟通观察</button></div>' +
      '<ul class="list">' + (lgs.map(function (l) {
        return '<li><div><strong>' + esc(l.observedOn) + ' · 【' + esc(commKindLabel(l.commKind)) + '】' + esc(l.utteranceVerbatim) + '</strong>' + (l.milestoneFlag ? ' <span class="tag ok">里程碑事实</span>' : '') +
          '<p class="item-body">场景：' + esc(l.sceneContext || '—') + ' ｜ 互动对象：' + esc(l.partnerRole || '—') + ' ｜ 辅助方式：' + esc(l.supportUsed || '无') + '</p>' +
          (l.note ? '<small>' + esc(l.note) + '</small>' : '') + '</div></li>'
      }).join('') || '<li class="muted">暂无语言沟通观察记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供家长在多学科复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.FragxTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>脆性 X 综合征（FXS）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照客观快照字段；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 FXS 研究方向</option>' +
          '<option value="fxs_targeted_neuro"' + (state.trialPrefs.subtype === 'fxs_targeted_neuro' ? ' selected' : '') + '>神经通路/行为药物（ZYN002 / Zatolmilast / Metformin）</option>' +
          '<option value="fxs_behavior_language"' + (state.trialPrefs.subtype === 'fxs_behavior_language' ? ' selected' : '') + '>言语训练、家长介导与行为康复</option>' +
          '<option value="fxs_natural_history"' + (state.trialPrefs.subtype === 'fxs_natural_history' ? ' selected' : '') + '>FORWARD 自然史与 FMR1 家系队列</option>' +
          '<option value="fxs_pediatric_china"' + (state.trialPrefs.subtype === 'fxs_pediatric_china' ? ' selected' : '') + '>儿童青少年 / 中国中心观察</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选 NCT / ZYN002 / Zatolmilast / Metformin / FORWARD…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>家长照处方抄录的在服药物台账</h2><p>固定标注「以处方为准」；FXS 个体对药物副作用较敏感，本台不计算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在服药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与罕见病多学科（MDT）团队联络备忘</h2><p>记录发育行为儿科、医学遗传科、小儿神经科、耳鼻喉科、心内科、眼科与康复机构</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机评估单与观察文本解析（候选核对入库）</h2><p>粘贴 FMR1 基因报告、ABC-C 6 因子、Vineland-3 或家长观察文本，在本机抽取 FXS 核心指标候选（in_use=0），家长核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\nABC-C易激惹: 16 分\nABC-C社交回避: 7 分\nVineland-3综合分: 67 分\n入睡潜伏期: 25 分钟"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查与评估报告原文摘录（' + reps.length + ' 份）</h2><p>FMR1 分子检测、Vineland-3/ABC-C、睡眠 EEG、心超与耳鼻喉关键原文摘录</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>代记家长私密感受与照护情绪区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条家长私密记录</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '家长私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '代记家长') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>发育行为、遗传与康复多学科复诊问题清单（' + prep.length + ' 条）</h2><p>由代记家长提前列好要带去门诊的评估原件与待问问题，一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '家长整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.FRAGILE_X_LIVE_API) {
      fetch((window.FRAGILE_X_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'export-family-csv') {
      var rows = filterPublicRecords(prof.familyCarrierScreens)
      var lines = ['关系代称,检测状态,报告日期,CGG原文,照抄档位,机构,家系线索备注']
      rows.forEach(function (r) {
        lines.push([r.relationLabel, r.testedStatus, r.reportDate || '', r.cggRepeatVerbatim || '', r.alleleClassVerbatim || '', r.labOrg || '', (r.fxtasFxpoiClueNote || '').replace(/,/g, '；')].join(','))
      })
      showToast('提示：导出清单包含其他家庭成员检测信息（不含电话住址），已整理 ' + rows.length + ' 人供遗传咨询使用')
      return
    }

    if (act === 'create-subject') {
      openDialog('新建患儿档案（家长代记）',
        '<label class="fld"><span>患儿称呼/化名 *</span><input name="name" required placeholder="如：吴小禾"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="18" placeholder="如：4"></label>' +
        '<label class="fld"><span>FMR1 档位与代记家长标签</span><input name="tag" placeholder="如：4岁 · FMR1全突变 · 妈妈代记"></label>' +
        '<label class="fld"><span>确诊或随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'fragx-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建脆性 X 综合征（FXS）家长代记随访档案', headline: v.name.trim() + ' 的本机家长代记档案，可陆续录入 FMR1 基因原文、ABC-C/Vineland 评估、感统焦虑 ABC 日记、言语 ST/OT 课时与家系携带者筛查。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE'],
            fmr1Record: {}, treatments: [], sensoryBehaviorLogs: [], languageCommLogs: [], abccVinelandLogs: [], comorbidityScreens: [], familyCarrierScreens: [], labs: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.FRAGILE_X_LIVE_API) {
            fetch((window.FRAGILE_X_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新患儿档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建患儿档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记评估或家长观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>测量/评估数值 *</span><input name="value" type="number" step="any" required placeholder="输入客观数值"></label>' +
        '<label class="fld"><span>随访阶段</span><input name="carePhase" placeholder="如：半年度评估 / IEP执行期"></label>' +
        '<label class="fld"><span>机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: v.carePhase || '随访期', method: '手工登记', org: '家长代记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录康复训练、IEP 策略或对症用药观察窗（同步一图秀泳道）',
        '<label class="fld"><span>支持类别 *</span><select name="courseKind">' +
          '<option value="st_speech_therapy">言语语言治疗（ST）与沟通训练</option>' +
          '<option value="ot_sensory_therapy">作业治疗（OT）与感觉统合支持</option>' +
          '<option value="iep_school_support">学校/幼儿园 IEP 个别化教育支持</option>' +
          '<option value="parent_behavior_coaching">ABA / CBT 行为支持与家长培训</option>' +
          '<option value="symptom_med_window">对症处方用药观察窗口（照处方抄录）</option>' +
          '<option value="other">其他随访支持事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：言语 ST + 感统 OT / 视觉日程 IEP"></label>' +
        '<label class="fld"><span>具体内容或处方原文抄录</span><textarea name="regimenText" rows="2" placeholder="记录训练目标、IEP 支持方式或处方观察说明（以处方为准）"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（进行中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>每周课时（小时/周，选填）</span><input name="weeklyHours" type="number" step="0.5"></label>' +
        '<label class="fld"><span>呈现方式与观察记录</span><input name="observationNote" placeholder="如：视觉日程+5分钟沙漏预告，转场平稳"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, weeklyHours: v.weeklyHours !== '' ? Number(v.weeklyHours) : null, modalityText: '家长/康复协同', observationNote: v.observationNote || '', statusText: v.endDate ? '已完成' : '进行中', org: '家长代记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-sensory-behavior') {
      openDialog('登记感统超敏与焦虑爆发 ABC 事件',
        '<label class="fld"><span>日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>场景标签</span><input name="timepointLabel" value="日常转换观察"></label>' +
        '<label class="fld"><span>前因触发因素（必填）*</span><input name="antecedentTags" required placeholder="如：噪音、人多、活动转换、等待"></label>' +
        '<label class="fld"><span>可观察行为表现</span><input name="observableBehavior" placeholder="如：捂耳、尖叫、重复提问、咬手"></label>' +
        '<label class="fld"><span>持续时长（分钟）</span><input name="durationMin" type="number" min="0" value="8"></label>' +
        '<label class="fld"><span>感统焦虑过载观察分级（0–4 级）</span><input name="sensoryOverloadLevel" type="number" min="0" max="4" value="2"></label>' +
        '<label class="fld"><span>眼神社交参与分级（0–4 级）</span><input name="socialGazeLevel" type="number" min="0" max="4" value="2"></label>' +
        '<label class="fld"><span>睡眠与多动观察分级（0–3 级）</span><input name="sleepHyperLevel" type="number" min="0" max="3" value="1"></label>' +
        '<label class="fld"><span>安抚措施与平复结果</span><input name="calmingStrategyNote"></label>',
        function (v) {
          var rec = {
            observedOn: v.observedOn || today,
            timepointLabel: v.timepointLabel || '日常观察',
            antecedentTags: v.antecedentTags || '',
            observableBehavior: v.observableBehavior || '',
            durationMin: v.durationMin !== '' ? Number(v.durationMin) : null,
            sensoryOverloadLevel: v.sensoryOverloadLevel !== '' ? Number(v.sensoryOverloadLevel) : null,
            socialGazeLevel: v.socialGazeLevel !== '' ? Number(v.socialGazeLevel) : null,
            sleepHyperLevel: v.sleepHyperLevel !== '' ? Number(v.sleepHyperLevel) : null,
            calmingStrategyNote: v.calmingStrategyNote || '',
            recorderOrg: '家长代记'
          }
          persistRecord('sensory_behavior', rec, function (p) { p.sensoryBehaviorLogs = [rec].concat(p.sensoryBehaviorLogs || []) })
        })
      return
    }

    if (act === 'add-language-comm') {
      openDialog('登记语言与沟通观察（四类分轨）',
        '<label class="fld"><span>日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>沟通类别 *</span><select name="commKind"><option value="spontaneous">自发表达</option><option value="echolalia">仿说/重复言语</option><option value="comprehension">语言理解</option><option value="nonverbal">非口语沟通</option></select></label>' +
        '<label class="fld"><span>原话或沟通动作照录 *</span><input name="utteranceVerbatim" required placeholder="原样记录孩子说的话或手势动作"></label>' +
        '<label class="fld"><span>发生场景</span><input name="sceneContext" placeholder="如：放学路上 / 绘本共读"></label>' +
        '<label class="fld"><span>互动对象与辅助方式</span><input name="supportUsed" placeholder="如：视觉日程 / 无"></label>',
        function (v) {
          var rec = { observedOn: v.observedOn || today, commKind: v.commKind, utteranceVerbatim: v.utteranceVerbatim.trim(), sceneContext: v.sceneContext || '', partnerRole: '代记家长', supportUsed: v.supportUsed || '无', milestoneFlag: false }
          persistRecord('language_comm', rec, function (p) { p.languageCommLogs = [rec].concat(p.languageCommLogs || []) })
        })
      return
    }

    if (act === 'add-abcc-vineland') {
      openDialog('登记外院 ABC-C 6 因子与 Vineland-3 原值',
        '<label class="fld"><span>评估日期 *</span><input name="assessedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>ABC-C 易激惹</span><input name="abccIrritability" type="number" step="1"></label>' +
        '<label class="fld"><span>ABC-C 社交回避</span><input name="abccSocialAvoidance" type="number" step="1"></label>' +
        '<label class="fld"><span>ABC-C 多动冲动</span><input name="abccHyperactivity" type="number" step="1"></label>' +
        '<label class="fld"><span>Vineland-3 沟通标准分</span><input name="vinelandComm" type="number" step="1"></label>' +
        '<label class="fld"><span>Vineland-3 日常生活标准分</span><input name="vinelandDailyLiving" type="number" step="1"></label>' +
        '<label class="fld"><span>Vineland-3 社会化标准分</span><input name="vinelandSocialization" type="number" step="1"></label>' +
        '<label class="fld"><span>评估机构与摘要</span><input name="reportSummaryNote"></label>',
        function (v) {
          var rec = {
            assessedOn: v.assessedOn || today,
            abccIrritability: v.abccIrritability !== '' ? Number(v.abccIrritability) : null,
            abccSocialAvoidance: v.abccSocialAvoidance !== '' ? Number(v.abccSocialAvoidance) : null,
            abccHyperactivity: v.abccHyperactivity !== '' ? Number(v.abccHyperactivity) : null,
            vinelandComm: v.vinelandComm !== '' ? Number(v.vinelandComm) : null,
            vinelandDailyLiving: v.vinelandDailyLiving !== '' ? Number(v.vinelandDailyLiving) : null,
            vinelandSocialization: v.vinelandSocialization !== '' ? Number(v.vinelandSocialization) : null,
            assessorOrg: '发育行为门诊',
            reportSummaryNote: v.reportSummaryNote || ''
          }
          persistRecord('abcc_vineland', rec, function (p) { p.abccVinelandLogs = [rec].concat(p.abccVinelandLogs || []) })
        })
      return
    }

    if (act === 'add-comorbidity') {
      openDialog('登记共患病独立专科随访',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>专科轨道 *</span><select name="organTrack"><option value="epilepsy_eeg">癫痫与睡眠脑电图 EEG</option><option value="ent_otitis">耳鼻喉与中耳炎/听力</option><option value="cardiac_mvp">心脏超声（二尖瓣MVP/主动脉根部）</option><option value="ophthalmology_strabismus">眼科斜视与屈光</option></select></label>' +
        '<label class="fld"><span>检查报告原文摘录 *</span><textarea name="findingVerbatim" rows="2" required></textarea></label>' +
        '<label class="fld"><span>下次复查安排</span><input name="nextDueNote"></label>',
        function (v) {
          var map = { epilepsy_eeg: '神经内科与睡眠脑电图（EEG）', ent_otitis: '耳鼻喉与中耳炎/听力', cardiac_mvp: '心脏超声（MVP/主动脉根部）', ophthalmology_strabismus: '眼科斜视与屈光筛查' }
          var rec = { screenedOn: v.screenedOn || today, organTrack: v.organTrack, trackTitle: map[v.organTrack] || '专科筛查', findingVerbatim: v.findingVerbatim || '', nextDueNote: v.nextDueNote || '', org: '专科门诊' }
          persistRecord('comorbidity', rec, function (p) { p.comorbidityScreens = [rec].concat(p.comorbidityScreens || []) })
        })
      return
    }

    if (act === 'add-family-carrier') {
      openDialog('登记家系成员 FMR1 检测状态（不填电话住址）',
        '<label class="fld"><span>亲属关系代称 *</span><input name="relationLabel" required placeholder="如：姨母 / 外祖母 / 表姐"></label>' +
        '<label class="fld"><span>检测状态 *</span><select name="testedStatus"><option value="未检测">未检测</option><option value="已检测">已检测</option><option value="不清楚">不清楚</option></select></label>' +
        '<label class="fld"><span>CGG 报告原文（未测留空）</span><input name="cggRepeatVerbatim" placeholder="如：29 / 88 次"></label>' +
        '<label class="fld"><span>照抄档位</span><select name="alleleClassVerbatim"><option value="未检测">未检测</option><option value="前突变">前突变</option><option value="全突变">全突变</option><option value="中间型">中间型</option><option value="正常">正常</option></select></label>' +
        '<label class="fld"><span>FXTAS/FXPOI 家族线索备注</span><input name="fxtasFxpoiClueNote" placeholder="仅记家属自述事实，不作推论"></label>',
        function (v) {
          var rec = { relationLabel: v.relationLabel.trim(), testedStatus: v.testedStatus, reportDate: null, cggRepeatVerbatim: v.cggRepeatVerbatim || null, alleleClassVerbatim: v.alleleClassVerbatim, labOrg: null, fxtasFxpoiClueNote: v.fxtasFxpoiClueNote || '' }
          persistRecord('family_carrier', rec, function (p) { p.familyCarrierScreens = (p.familyCarrierScreens || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增家长复诊待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问发育行为/遗传/康复多学科医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：ABC-C变化 / 睡眠观察窗 / 家系检测咨询"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '家长整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条家长私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：融合教育沟通或携带者情绪随记"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '家长私密随记', body: v.body.trim(), author: '代记家长', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在服药物',
        '<label class="fld"><span>药物名称 *</span><input name="name" required placeholder="照处方原文填写"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="以纸质处方为准，不自行调量"></label>' +
        '<label class="fld"><span>开具科室/观察备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记资料原件',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_FMR1与Vineland评估报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：发育行为儿科 / 医学遗传科"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.FRAGILE_X_LIVE_API) {
            fetch((window.FRAGILE_X_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出脆性 X 综合征核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['ABCC_FX_IRRITABILITY', 'SENSORY_ANXIETY_OVERLOAD_GRADE', 'SOCIAL_GAZE_COMMUNICATION_GRADE', 'SLEEP_HYPERACTIVITY_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.FRAGILE_X_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.FRAGILE_X_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.FRAGILE_X_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.FRAGILE_X_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[fragxpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.FRAGILE_X_APP) {
      window.FRAGILE_X_APP.state.trialRecords = t.records
      if (t.total) window.FRAGILE_X_APP.state.trialSnapshotTotal = t.total
      if (window.FRAGILE_X_APP.state.page === 'trials') window.FRAGILE_X_APP.render()
    }
  }).catch(function () {})
})()
