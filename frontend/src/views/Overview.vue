<template>
  <div v-if="!store.children.length">
    <el-empty description="欢迎使用！先添加孩子和学科，再录入成绩">
      <el-button type="primary" @click="$router.push('/children')">去添加孩子</el-button>
      <el-button @click="$router.push('/subjects')">去添加学科</el-button>
    </el-empty>
  </div>

  <div v-else>
    <div class="toolbar">
      <el-select v-model="childId" style="width: 140px" @change="load">
        <el-option v-for="c in store.children" :key="c.id" :value="c.id" :label="c.name" />
      </el-select>
      <el-button @click="$router.push('/list')">成绩</el-button>
      <el-button @click="$router.push('/charts')">成长</el-button>
    </div>

    <el-card shadow="never" class="avg-card">
      <div v-if="avgStats.count" class="avg-line">
        <div class="avg-main">
          <div class="avg-num">{{ ratePercent(avgStats.rate) }}</div>
          <div class="avg-label">平均得分率 · 共 {{ avgStats.count }} 次成绩</div>
        </div>
        <div class="avg-subjects">
          <span v-for="s in avgStats.subjects" :key="s.id" class="avg-item">
            <i class="dot" :style="{ background: s.color }" />
            {{ s.name }} <b>{{ ratePercent(s.rate) }}</b>
            <span class="muted">·{{ s.count }} 次</span>
          </span>
        </div>
      </div>
      <div v-else class="muted">当前时间范围内暂无成绩</div>
    </el-card>

    <h3>得分率成长曲线</h3>
    <el-card shadow="never">
      <div class="chart-filter">
        <el-radio-group v-model="rangeType" size="small" @change="renderChart">
          <el-radio-button value="term">本学期</el-radio-button>
          <el-radio-button value="year">本学年</el-radio-button>
          <el-radio-button value="all">全部</el-radio-button>
          <el-radio-button value="custom">自定义</el-radio-button>
        </el-radio-group>
        <el-date-picker
          v-if="rangeType === 'custom'"
          v-model="customRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          start-placeholder="开始"
          end-placeholder="结束"
          @change="renderChart"
          style="width: 240px"
        />
        <!-- 图例（学科、考试场次）：与筛选栏齐平，可点选 -->
        <div class="legend-btns">
          <span
            v-for="g in legendItems"
            :key="g.name"
            class="legend-item"
            :class="{ off: offNames.has(g.name) }"
            @click="toggleSeries(g.name)"
          >
            <i class="dot" :style="{ background: offNames.has(g.name) ? '#c0c4cc' : g.color }" />{{ g.name }}
          </span>
        </div>
      </div>
      <el-empty v-if="!chartCount" description="当前时间范围内暂无成绩数据" :image-size="60" />
      <div v-show="chartCount" ref="chartEl" style="height: 155px"></div>
    </el-card>

    <h3>最近考试</h3>
    <el-empty v-if="!ov.recent_exams.length" description="还没有考试场次，去「成绩列表 → 考试场次」新建" :image-size="80" />
    <el-row :gutter="12" v-else>
      <el-col v-for="e in ov.recent_exams" :key="e.id" :xs="24" :sm="12" :lg="8">
        <el-card shadow="hover" class="exam-card clickable" @click="$router.push(`/exam/${e.id}`)">
          <div class="exam-title">
            <span class="title-left">
              <b>{{ e.name }}</b>
              <span class="star" :class="{ on: e.starred }" title="加星/取消星" @click.stop="toggleExamStar(e)">★</span>
            </span>
            <el-tag size="small" type="info">{{ e.type }}</el-tag>
          </div>
          <div class="exam-meta">
            {{ e.date }} · {{ gradeLabel(e.grade) }} · {{ e.term }}
          </div>
          <div class="exam-line" v-if="e.subject_names && e.subject_names.length">
            {{ e.subject_names.join('、') }}
          </div>
          <div class="exam-line">
            总分 <b>{{ e.earned_sum }}</b> / {{ e.total_sum }} · 得分率
            <b>{{ ratePercent(e.rate) }}</b>
          </div>
          <div class="exam-line" v-if="rankTagsLine(e.year_rank, e.class_rank, e.tags)">
            {{ rankTagsLine(e.year_rank, e.class_rank, e.tags) }}
          </div>
          <div class="exam-line">备注：{{ e.note || '无' }}</div>
        </el-card>
      </el-col>
    </el-row>

    <h3 style="margin-top: 3px">各科最新成绩</h3>
    <el-empty v-if="!ov.subject_latest.length" description="还没有成绩记录" :image-size="80" />
    <el-row :gutter="12" v-else>
      <el-col v-for="s in ov.subject_latest" :key="s.subject_id" :xs="12" :sm="8" :lg="6">
        <el-card
          shadow="hover"
          class="subject-card clickable"
          @click="$router.push({ path: '/list', query: { subject_id: s.subject_id, child_id: childId } })"
        >
          <span class="color-dot" :style="{ background: s.subject_color }" />
          <b>{{ s.title || s.subject_name }}</b>
          <span class="star" :class="{ on: s.starred }" title="加星/取消星" @click.stop="toggleScoreStar(s)">★</span>
          <div class="subject-line">{{ s.latest_display }}</div>
          <div class="subject-line">得分率 <b>{{ ratePercent(s.latest_rate) }}</b></div>
          <div class="subject-line muted">{{ [s.meta, s.latest_date].filter(Boolean).join(' · ') }}</div>
          <div class="subject-line" v-if="rankTagsLine(s.grade_rank, s.class_rank, s.tags)">
            {{ rankTagsLine(s.grade_rank, s.class_rank, s.tags) }}
          </div>
          <div class="subject-line">备注：{{ s.note || '无' }}</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import * as echarts from 'echarts'
import { ElMessage } from 'element-plus'
import { api, errMsg } from '../api'
import { store, setChild } from '../store'
import { gradeLabel, inferTerm, ratePercent, rankText } from '../utils'

const childId = ref(store.childId)
const ov = ref({ recent_exams: [], subject_latest: [] })

// ---------- 得分率成长曲线 ----------
const rangeType = ref('all')
const customRange = ref(null)
const chartEl = ref(null)
let chart = null
const allScores = ref([])
const allExams = ref([])

function currentTerm() {
  return inferTerm(new Date().toISOString().slice(0, 10))
}
// 学期/学年的日期区间（与成长曲线页一致）
function termRangeOf(term) {
  const [a, b] = term.split(' ')[0].split('-').map(Number)
  if (/第(一|1)学期/.test(term)) return [`${a}-08-01`, `${b}-01-31`]
  return [`${b}-02-01`, `${b}-07-31`]
}
function inRange(dateStr) {
  if (rangeType.value === 'all') return true
  if (rangeType.value === 'term') {
    const [from, to] = termRangeOf(currentTerm())
    return dateStr >= from && dateStr <= to
  }
  if (rangeType.value === 'year') {
    const [a, b] = currentTerm().split(' ')[0].split('-').map(Number)
    return dateStr >= `${a}-08-01` && dateStr <= `${b}-07-31`
  }
  if (rangeType.value === 'custom') {
    if (!customRange.value) return false
    return dateStr >= customRange.value[0] && dateStr <= customRange.value[1]
  }
  return true
}

// 过滤后参与绘图的数据条数（决定显示图表还是空提示）
const chartCount = computed(() => {
  return (
    allScores.value.filter((x) => inRange(x.date)).length +
    allExams.value.filter((x) => inRange(x.date)).length
  )
})

// 当前时间范围内的平均得分率（每次成绩等权），以及各科平均
const avgStats = computed(() => {
  const rows = allScores.value.filter((x) => inRange(x.date) && Number.isFinite(Number(x.rate)))
  const bySubject = new Map()
  let sum = 0
  for (const r of rows) {
    const rate = Number(r.rate)
    sum += rate
    if (!bySubject.has(r.subject_id)) {
      bySubject.set(r.subject_id, {
        id: r.subject_id,
        name: r.subject_name,
        color: r.subject_color,
        sum: 0,
        count: 0,
      })
    }
    const g = bySubject.get(r.subject_id)
    g.sum += rate
    g.count += 1
  }
  return {
    count: rows.length,
    rate: rows.length ? sum / rows.length : 0,
    subjects: [...bySubject.values()]
      .map((g) => ({ ...g, rate: g.sum / g.count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
  }
})

async function loadChartData() {
  if (!childId.value) return
  try {
    const [s, e] = await Promise.all([
      api.get('/scores', { params: { child_id: childId.value } }),
      api.get('/exams', { params: { child_id: childId.value } }),
    ])
    // 摸底考试不进总览：平均分、图表、最近考试都不统计
    allScores.value = s.data.filter((x) => x.type !== '摸底考试')
    allExams.value = e.data.filter((x) => x.type !== '摸底考试')
    renderChart()
  } catch (err) {
    ElMessage.error(errMsg(err))
  }
}

function renderChart() {
  nextTick(() => {
    if (!chartEl.value) return
    if (!chart) chart = echarts.init(chartEl.value)
    chart.resize()
    // 各单科：每个学科一条得分率折线
    const bySubject = new Map()
    for (const s of allScores.value.filter((x) => inRange(x.date))) {
      if (!bySubject.has(s.subject_id)) {
        bySubject.set(s.subject_id, { name: s.subject_name, color: s.subject_color, pts: [] })
      }
      bySubject.get(s.subject_id).pts.push([s.date, Math.round(s.rate * 1000) / 10])
    }
    const series = [...bySubject.values()].map((g) => ({
      name: g.name,
      type: 'line',
      symbolSize: 6,
      itemStyle: { color: g.color },
      lineStyle: { color: g.color },
      data: g.pts.sort((a, b) => a[0].localeCompare(b[0])),
    }))
    // 各场次：考试总分得分率折线
    const ex = allExams.value.filter((x) => inRange(x.date)).sort((a, b) => a.date.localeCompare(b.date))
    if (ex.length) {
      series.push({
        name: '考试场次',
        type: 'line',
        symbol: 'diamond',
        symbolSize: 8,
        itemStyle: { color: '#E6A23C' },
        lineStyle: { color: '#E6A23C', width: 2 },
        data: ex.map((x) => [x.date, Math.round(x.rate * 1000) / 10]),
      })
    }
    // 图例移到筛选栏（自定义 HTML 图例），图内 legend 仅保留点选状态
    chartSeries.value = series.map((x) => ({ name: x.name, color: x.itemStyle.color }))
    const selected = {}
    series.forEach((x) => {
      selected[x.name] = !offNames.value.has(x.name)
    })
    chart.setOption(
      {
        tooltip: { trigger: 'axis', valueFormatter: (v) => (v == null ? '-' : `${v}%`) },
        legend: { show: false, selected, data: series.map((x) => x.name) },
        grid: { left: 44, right: 16, top: 10, bottom: 18 },
        xAxis: { type: 'time' },
        yAxis: { type: 'value', min: 60, max: 100, axisLabel: { formatter: '{value}%' } },
        series,
      },
      true,
    )
  })
}

// 自定义图例：点选切换曲线显示/隐藏
const chartSeries = ref([])
const offNames = ref(new Set())
const legendItems = computed(() => chartSeries.value)
function toggleSeries(name) {
  const set = new Set(offNames.value)
  if (set.has(name)) set.delete(name)
  else set.add(name)
  offNames.value = set
  chart?.dispatchAction({ type: 'legendToggleSelect', name })
}

function resizeChart() {
  chart?.resize()
}

// 名次与标签合并为一行（更紧凑）：「年级第N名 · 班级第N名 · 标签：xx」，两者都没有则整行隐藏
function rankTagsLine(rank1, rank2, tags) {
  const parts = []
  if (rank1 != null || rank2 != null) parts.push([rankText(rank1, '-'), rankText(rank2, '-')].join(' · '))
  if (tags) parts.push(`标签：${tags}`)
  return parts.join(' · ')
}

// ---------- 星标：卡片上直接点星加/取消 ----------
async function toggleExamStar(e) {
  try {
    const { data } = await api.patch(`/exams/${e.id}/star`, { starred: !e.starred })
    e.starred = data.starred
  } catch (err) {
    ElMessage.error(errMsg(err))
  }
}

async function toggleScoreStar(s) {
  if (!s.score_id) return
  try {
    const { data } = await api.patch(`/scores/${s.score_id}/star`, { starred: !s.starred })
    s.starred = data.starred
  } catch (err) {
    ElMessage.error(errMsg(err))
  }
}

async function load() {
  setChild(childId.value)
  if (!childId.value && store.children.length) childId.value = store.children[0].id
  try {
    const { data } = await api.get('/stats/overview', {
      params: childId.value ? { child_id: childId.value } : {},
    })
    ov.value = data
  } catch (e) {
    console.error(errMsg(e))
  }
  loadChartData()
}

onMounted(async () => {
  window.addEventListener('resize', resizeChart)
  try {
    const { data } = await api.get('/children')
    store.children = data
  } finally {
    load()
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
  chart = null
})
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 8px;
}
/* 平均得分率小板块 */
.avg-card {
  margin-bottom: 8px;
}
.avg-card :deep(.el-card__body) {
  padding: 10px 14px;
}
.avg-line {
  display: flex;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}
.avg-main {
  display: flex;
  align-items: baseline;
  gap: 8px;
  padding-right: 16px;
  border-right: 1px solid var(--el-border-color-lighter);
}
.avg-num {
  font-size: 26px;
  font-weight: 700;
  line-height: 1;
  color: var(--el-color-primary);
}
.avg-label {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}
.avg-subjects {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
  font-size: 13px;
}
.avg-item {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
}
.avg-item .dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 2px;
}
/* 两个按钮靠近一点 */
.toolbar :deep(.el-button + .el-button) {
  margin-left: 1px;
}
/* 三个板块（曲线/最近考试/各科最新成绩）上下间距 8px */
h3 {
  margin: 8px 0;
}
.chart-filter {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
/* 自定义图例：与筛选栏同一行，靠右 */
.legend-btns {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-left: auto;
  font-size: 12px;
}
.legend-item {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--el-text-color-regular);
  user-select: none;
}
.legend-item.off {
  color: var(--el-text-color-secondary);
  text-decoration: line-through;
}
.legend-item .dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 2px;
}
.exam-card {
  margin-bottom: 8px;
}
/* 卡片高度缩小：内边距收紧 */
.exam-card :deep(.el-card__body),
.subject-card :deep(.el-card__body) {
  padding: 10px 14px;
}
.clickable {
  cursor: pointer;
}
.exam-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}
.exam-meta,
.exam-line {
  font-size: 13px;
  color: var(--el-text-color-regular);
  margin-top: 3px;
}
.subject-card {
  margin-bottom: 8px;
}
.subject-line {
  font-size: 13px;
  margin-top: 3px;
}
.color-dot {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  margin-right: 6px;
}
.muted {
  color: var(--el-text-color-secondary);
  font-size: 12px;
}
/* 可点星标：未加星灰色，加星金色；点卡片跳详情、点星切换星标 */
.star {
  cursor: pointer;
  color: #c0c4cc;
  font-size: 16px;
  margin-left: 6px;
  vertical-align: -2px;
  user-select: none;
  transition: color 0.15s;
}
.star.on {
  color: #f7ba2a;
}
.title-left {
  display: inline-flex;
  align-items: center;
  min-width: 0;
}
</style>
