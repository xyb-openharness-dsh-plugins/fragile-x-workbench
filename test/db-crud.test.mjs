import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（吴小凡/郑小朵）、建档、新增 FXS 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    const dotsKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key)
    assert.ok(dotsKeys.includes('SENSORY_ANXIETY_OVERLOAD_GRADE'))
    assert.ok(dotsKeys.includes('SOCIAL_GAZE_COMMUNICATION_GRADE'))
    assert.ok(dotsKeys.includes('SLEEP_HYPERACTIVITY_GRADE'))

    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '吴小凡')
    assert.equal(boot.profiles[1].name, '郑小朵')
    assert.ok(boot.profiles[0].fmr1Record.cggRepeatVerbatim.includes('>200'))
    assert.ok(boot.profiles[1].fmr1Record.cggRepeatVerbatim.includes('29 / >200'))

    const created = createSubject(db, { name: '吴小禾', ageYears: 3, tag: '3岁 · FMR1全突变 · 妈妈代记', cggRepeatVerbatim: '>200', alleleClassVerbatim: '全突变' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'ABCC_FX_IRRITABILITY', value: 16, unit: '分' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'st_speech_therapy', title: '言语 ST 训练', startDate: '2026-11-20', weeklyHours: 3 } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'sensory_behavior', profileKey: created.profileKey, payload: { antecedentTags: '噪音、转换', observableBehavior: '捂耳', durationMin: 6, sensoryOverloadLevel: 2, socialGazeLevel: 2, sleepHyperLevel: 1 } })
    assert.equal(r3.ok, true)
    const r4 = addRecord(db, { kind: 'family_carrier', profileKey: created.profileKey, payload: { relationLabel: '母亲', testedStatus: '已检测', cggRepeatVerbatim: '29 / 88', alleleClassVerbatim: '前突变' } })
    assert.equal(r4.ok, true)
    const r5 = saveHospital(db, { profileKey: created.profileKey, name: '国家儿童医学中心', dept: '发育行为儿科' })
    assert.equal(r5.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
