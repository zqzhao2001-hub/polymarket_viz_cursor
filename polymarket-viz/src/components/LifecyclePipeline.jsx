import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FileText, Coins, TrendingUp, Scale, Banknote,
  ChevronRight, ChevronLeft, ArrowRight
} from 'lucide-react'

const PHASES = [
  {
    id: 0,
    title: '提案',
    subtitle: 'Proposal',
    icon: FileText,
    color: '#7c3aed',
    description: '一个新的预测问题被创建并提交审核',
    details: [
      '市场创建者提出一个清晰的二元问题（如："2026年美联储是否降息？"）',
      'Polymarket 团队审核问题的明确性、可裁定性',
      '接入 UMA 预言机，定义结算标准和到期时间',
      '初始化 Gnosis CTF 条件代币合约',
    ],
  },
  {
    id: 1,
    title: '初始化',
    subtitle: 'Initialization',
    icon: Coins,
    color: '#00d4ff',
    description: '第一笔资金注入，铸造初始 YES/NO 代币对',
    details: [
      '第一位参与者存入 USDC 到合约',
      'CTF 合约铸造等量的 YES 和 NO 代币',
      '初始价格由首批限价单决定',
      '核心不变量: 1 YES + 1 NO = 1 USDC',
    ],
  },
  {
    id: 2,
    title: '交易博弈',
    subtitle: 'Trading',
    icon: TrendingUp,
    color: '#f59e0b',
    description: '市场进入活跃交易期，三种价格机制并行工作',
    details: [
      '直接匹配: 买家出价 = 卖家要价时，订单簿撮合',
      '铸造: 两笔订单价格之和 = $1 时，协议生成新代币',
      '合并: 同时持有 YES+NO 的用户可销毁代币取回 USDC',
      '做市商持续提供流动性，维持价差',
    ],
  },
  {
    id: 3,
    title: '裁定',
    subtitle: 'Resolution',
    icon: Scale,
    color: '#ff4d8d',
    description: 'UMA 乐观预言机裁定市场结果',
    details: [
      '事件到期后，任何人可提交结果提议并附带保证金',
      '进入 2 小时争议窗口',
      '无人争议 → 结果自动生效',
      '有人争议 → 进入 UMA DVM 投票仲裁',
    ],
  },
  {
    id: 4,
    title: '兑付',
    subtitle: 'Payout',
    icon: Banknote,
    color: '#10b981',
    description: '获胜代币持有者赎回 USDC',
    details: [
      '获胜方代币（如 YES）每枚价值 = 1 USDC',
      '失败方代币（如 NO）价值归零',
      '用户调用 redeem 函数领取 USDC',
      '特殊情况: 若市场被判定为"无效"，所有持有人平分池子',
    ],
  },
]

function PhaseVisualization({ phase }) {
  if (phase.id === 0) {
    return (
      <div className="flex flex-col items-center gap-4">
        <motion.div
          key="proposal-doc"
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          className="w-48 glass-card rounded-xl p-4 border border-pm-purple/30"
        >
          <div className="text-xs font-mono text-pm-purple mb-2">PROPOSAL</div>
          <div className="h-2 bg-white/10 rounded mb-1.5 w-full" />
          <div className="h-2 bg-white/10 rounded mb-1.5 w-3/4" />
          <div className="h-2 bg-white/10 rounded w-5/6" />
          <div className="mt-3 flex gap-1">
            <span className="px-2 py-0.5 rounded text-[10px] bg-pm-purple/20 text-pm-purple">二元</span>
            <span className="px-2 py-0.5 rounded text-[10px] bg-pm-yes/20 text-pm-yes">可裁定</span>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-2 text-xs text-gray-400"
        >
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          审核通过 → 接入 UMA 预言机
        </motion.div>
      </div>
    )
  }

  if (phase.id === 1) {
    return (
      <div className="flex items-center gap-6">
        <motion.div
          initial={{ x: -40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="flex flex-col items-center"
        >
          <div className="w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center text-lg font-bold text-green-400">
            $1
          </div>
          <span className="text-xs text-gray-400 mt-1">USDC</span>
        </motion.div>

        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 0.3 }}
          className="flex-1 flex items-center"
        >
          <div className="h-px flex-1 bg-gradient-to-r from-green-500/50 to-pm-purple/50" />
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="mx-2 px-3 py-1 rounded-lg bg-pm-purple/20 border border-pm-purple/30 text-xs font-mono text-pm-purple"
          >
            CTF Mint
          </motion.div>
          <div className="h-px flex-1 bg-gradient-to-r from-pm-purple/50 to-pm-yes/50" />
        </motion.div>

        <div className="flex flex-col gap-2">
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="px-4 py-2 rounded-lg bg-pm-yes/10 border border-pm-yes/30 text-sm font-mono text-pm-yes animate-pulse-glow"
          >
            1 YES
          </motion.div>
          <motion.div
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="px-4 py-2 rounded-lg bg-pm-no/10 border border-pm-no/30 text-sm font-mono text-pm-no animate-pulse-glow-no"
          >
            1 NO
          </motion.div>
        </div>
      </div>
    )
  }

  if (phase.id === 2) {
    return (
      <div className="space-y-3">
        {[
          { label: '直接匹配', left: 'Alice 卖 YES @$0.63', right: 'Bob 买 YES @$0.63', result: '股份换手', color: '#f59e0b' },
          { label: '铸造 Mint', left: 'Carol 买 YES @$0.35', right: 'Dave 买 NO @$0.65', result: '新股份生成', color: '#00d4ff' },
          { label: '合并 Merge', left: 'Eve 持有 100 YES', right: 'Eve 持有 100 NO', result: '取回 $100 USDC', color: '#ff4d8d' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.2 }}
            className="flex items-center gap-2 p-3 rounded-lg bg-black/20 text-xs"
          >
            <span className="font-bold shrink-0 w-20" style={{ color: item.color }}>
              {item.label}
            </span>
            <span className="text-gray-400 flex-1 text-center">{item.left}</span>
            <ArrowRight className="w-3 h-3 text-gray-500 shrink-0" />
            <span className="text-gray-400 flex-1 text-center">{item.right}</span>
            <span className="text-gray-500 mx-1">→</span>
            <span className="text-white font-medium shrink-0">{item.result}</span>
          </motion.div>
        ))}
      </div>
    )
  }

  if (phase.id === 3) {
    return (
      <div className="flex items-center gap-3">
        {[
          { step: '提议', icon: '📝', desc: '提交结果', active: true },
          { step: '质押', icon: '💰', desc: '附保证金', active: true },
          { step: '争议期', icon: '⏱', desc: '2小时窗口', active: true },
          { step: '判定', icon: '⚖️', desc: '最终结果', active: false },
        ].map((s, i) => (
          <React.Fragment key={s.step}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.2 }}
              className={`flex-1 text-center p-3 rounded-xl border ${
                s.active
                  ? 'border-pm-no/30 bg-pm-no/5'
                  : 'border-green-500/30 bg-green-500/5'
              }`}
            >
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className="text-xs font-bold text-white">{s.step}</div>
              <div className="text-[10px] text-gray-400">{s.desc}</div>
            </motion.div>
            {i < 3 && <ChevronRight className="w-4 h-4 text-gray-600 shrink-0" />}
          </React.Fragment>
        ))}
      </div>
    )
  }

  if (phase.id === 4) {
    return (
      <div className="flex items-center justify-center gap-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ boxShadow: ['0 0 0px rgba(0,212,255,0.3)', '0 0 30px rgba(0,212,255,0.5)', '0 0 0px rgba(0,212,255,0.3)'] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="w-20 h-20 rounded-full bg-pm-yes/10 border-2 border-pm-yes/50 flex items-center justify-center text-xl font-bold text-pm-yes"
          >
            $1
          </motion.div>
          <p className="text-xs text-pm-yes mt-2 font-mono">YES 获胜</p>
        </motion.div>

        <div className="text-4xl text-gray-600">vs</div>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="text-center"
        >
          <div className="w-20 h-20 rounded-full bg-pm-no/5 border-2 border-pm-no/20 flex items-center justify-center text-xl font-bold text-pm-no/40">
            $0
          </div>
          <p className="text-xs text-pm-no/50 mt-2 font-mono">NO 归零</p>
        </motion.div>
      </div>
    )
  }

  return null
}

export default function LifecyclePipeline() {
  const [activePhase, setActivePhase] = useState(0)
  const phase = PHASES[activePhase]

  return (
    <div className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-pm-gold font-mono text-sm tracking-wider">MODULE B</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">问题全生命周期</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            一个 Polymarket 预测问题从"出生"到"结算"经历 5 个阶段——
            点击每个阶段查看详细可视化
          </p>
        </motion.div>

        {/* Phase progress bar */}
        <div className="relative mb-12">
          <div className="flex items-center justify-between relative z-10">
            {PHASES.map((p, i) => {
              const Icon = p.icon
              const isActive = i === activePhase
              const isPast = i < activePhase
              return (
                <button
                  key={p.id}
                  onClick={() => setActivePhase(i)}
                  className="flex flex-col items-center group"
                >
                  <motion.div
                    animate={{
                      scale: isActive ? 1.15 : 1,
                      boxShadow: isActive ? `0 0 25px ${p.color}40` : 'none',
                    }}
                    className={`w-14 h-14 rounded-xl flex items-center justify-center transition-colors ${
                      isActive
                        ? 'border-2'
                        : isPast
                        ? 'border border-opacity-50 bg-opacity-10'
                        : 'border border-gray-700 bg-gray-800/50'
                    }`}
                    style={
                      isActive
                        ? { borderColor: p.color, backgroundColor: `${p.color}15` }
                        : isPast
                        ? { borderColor: `${p.color}50`, backgroundColor: `${p.color}10` }
                        : {}
                    }
                  >
                    <Icon
                      className="w-6 h-6"
                      style={{ color: isActive || isPast ? p.color : '#666' }}
                    />
                  </motion.div>
                  <span
                    className={`text-xs mt-2 font-medium transition-colors ${
                      isActive ? 'text-white' : 'text-gray-500'
                    }`}
                  >
                    {p.title}
                  </span>
                  <span className="text-[10px] text-gray-600 font-mono">{p.subtitle}</span>
                </button>
              )
            })}
          </div>
          {/* Progress line */}
          <div className="absolute top-7 left-7 right-7 h-px bg-gray-800 z-0">
            <motion.div
              className="h-full bg-gradient-to-r from-pm-purple via-pm-yes to-pm-no"
              animate={{ width: `${(activePhase / (PHASES.length - 1)) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>

        {/* Phase content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activePhase}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="glass-card rounded-2xl p-8"
            style={{ borderColor: `${phase.color}20`, borderWidth: 1 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <span
                className="text-xs font-mono px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${phase.color}15`, color: phase.color }}
              >
                Phase {phase.id + 1}/5
              </span>
              <h3 className="text-2xl font-bold text-white">
                {phase.title}{' '}
                <span className="text-sm font-normal text-gray-500">{phase.subtitle}</span>
              </h3>
            </div>
            <p className="text-gray-400 mb-6">{phase.description}</p>

            {/* Phase visualization */}
            <div className="bg-black/20 rounded-xl p-6 mb-6 min-h-[140px] flex items-center justify-center">
              <PhaseVisualization phase={phase} />
            </div>

            {/* Phase details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {phase.details.map((detail, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2 text-sm"
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-bold"
                    style={{ backgroundColor: `${phase.color}15`, color: phase.color }}
                  >
                    {i + 1}
                  </div>
                  <span className="text-gray-300">{detail}</span>
                </motion.div>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-pm-border/20">
              <button
                onClick={() => setActivePhase(Math.max(0, activePhase - 1))}
                disabled={activePhase === 0}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                <ChevronLeft className="w-4 h-4" />
                上一阶段
              </button>
              <div className="flex gap-1.5">
                {PHASES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhase(i)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      i === activePhase ? 'w-6 bg-white' : 'bg-gray-600 hover:bg-gray-400'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={() => setActivePhase(Math.min(PHASES.length - 1, activePhase + 1))}
                disabled={activePhase === PHASES.length - 1}
                className="flex items-center gap-1 text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
              >
                下一阶段
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
