import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, Ban, BarChart3, Clock, DollarSign, Info } from 'lucide-react'

const RISKS = [
  {
    id: 'invalid',
    icon: Ban,
    title: '无效市场 (Invalid Market)',
    severity: 'high',
    color: '#ff4d8d',
    phase: '裁定阶段',
    summary: '如果事件不可判定，所有持有人平分池子',
    details: [
      '当一个市场的问题模糊不清或事件未发生时，UMA 预言机可能判定市场为"无效"',
      '无效判定下，YES 和 NO 代币都按比例退还 USDC',
      '意味着即使你"猜对了"，也只能拿回成本，没有利润',
      '现实案例：某些政治市场因措辞歧义被判无效',
    ],
    formula: 'YES持有者退还 = YES数量 × (池内USDC / 总代币数)',
  },
  {
    id: 'spread',
    icon: BarChart3,
    title: '订单簿深度陷阱 (Spread Trap)',
    severity: 'medium',
    color: '#f59e0b',
    phase: '交易阶段',
    summary: '实际交易成本往往高于理论价格',
    details: [
      '虽然核心公式是 $0.35 + $0.65 = $1，但这是理论值',
      '实际买入时需要吃入卖单深度，承受滑点',
      '流动性不足的市场中，买卖价差（Spread）可能很大',
      '大额订单的冲击成本会显著降低盈利空间',
    ],
    formula: '实际成本 = 理论价格 + Spread/2 + 滑点',
  },
  {
    id: 'opportunity',
    icon: Clock,
    title: '资金机会成本 (Opportunity Cost)',
    severity: 'low',
    color: '#7c3aed',
    phase: '全周期',
    summary: '锁定在预测市场的 USDC 无法产生 DeFi 收益',
    details: [
      '在 AAVE 中存入 USDC 可获得约 4% 的年化收益',
      '在 Polymarket 中，你的 USDC 在市场结算前是被"锁定"的',
      '一个为期 6 个月的预测市场，你的资金机会成本约为 2%',
      '只有当你的预测收益大于机会成本时，参与才有净正收益',
    ],
    formula: '净收益 = 预测收益 - (本金 × AAVE年化 × 持有时间/365)',
  },
]

function SeverityBadge({ level }) {
  const config = {
    high: { label: '高风险', bg: 'bg-pm-no/15', text: 'text-pm-no' },
    medium: { label: '中风险', bg: 'bg-pm-gold/15', text: 'text-pm-gold' },
    low: { label: '低风险', bg: 'bg-pm-purple/15', text: 'text-pm-purple' },
  }
  const c = config[level]
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${c.bg} ${c.text}`}>
      {c.label}
    </span>
  )
}

function OpportunityCostCalculator() {
  const [principal, setPrincipal] = useState(1000)
  const [months, setMonths] = useState(3)
  const [predictionReturn, setPredictionReturn] = useState(15)

  const aaveRate = 4
  const opportunityCost = principal * (aaveRate / 100) * (months / 12)
  const predictionProfit = principal * (predictionReturn / 100)
  const netReturn = predictionProfit - opportunityCost

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card rounded-2xl p-6 border border-pm-purple/20 mt-8"
    >
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
        <DollarSign className="w-5 h-5 text-pm-purple" />
        机会成本计算器
      </h3>
      <p className="text-xs text-gray-400 mb-6">
        对比：同等资金在 AAVE 存续收益 vs 预测市场套利收益
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="text-xs text-gray-400 block mb-1">投入本金 (USDC)</label>
          <input
            type="range"
            min="100"
            max="10000"
            step="100"
            value={principal}
            onChange={(e) => setPrincipal(Number(e.target.value))}
            className="w-full accent-pm-purple"
          />
          <div className="text-sm font-mono text-white mt-1">${principal.toLocaleString()}</div>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">持有时间 (月)</label>
          <input
            type="range"
            min="1"
            max="12"
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full accent-pm-purple"
          />
          <div className="text-sm font-mono text-white mt-1">{months} 个月</div>
        </div>
        <div>
          <label className="text-xs text-gray-400 block mb-1">预测收益率 (%)</label>
          <input
            type="range"
            min="1"
            max="100"
            value={predictionReturn}
            onChange={(e) => setPredictionReturn(Number(e.target.value))}
            className="w-full accent-pm-purple"
          />
          <div className="text-sm font-mono text-white mt-1">{predictionReturn}%</div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-pm-yes/5 border border-pm-yes/20 text-center">
          <div className="text-xs text-gray-400 mb-1">预测市场收益</div>
          <div className="text-lg font-bold font-mono text-pm-yes">
            +${predictionProfit.toFixed(0)}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-pm-no/5 border border-pm-no/20 text-center">
          <div className="text-xs text-gray-400 mb-1">AAVE 机会成本</div>
          <div className="text-lg font-bold font-mono text-pm-no">
            -${opportunityCost.toFixed(2)}
          </div>
          <div className="text-[10px] text-gray-500 mt-0.5">年化 {aaveRate}%</div>
        </div>
        <div
          className={`p-4 rounded-xl text-center border ${
            netReturn > 0
              ? 'bg-green-500/5 border-green-500/20'
              : 'bg-pm-no/5 border-pm-no/20'
          }`}
        >
          <div className="text-xs text-gray-400 mb-1">净收益</div>
          <div
            className={`text-lg font-bold font-mono ${
              netReturn > 0 ? 'text-green-400' : 'text-pm-no'
            }`}
          >
            {netReturn > 0 ? '+' : ''}${netReturn.toFixed(2)}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default function RiskAudit() {
  const [expandedRisk, setExpandedRisk] = useState(null)

  return (
    <div className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-pm-no font-mono text-sm tracking-wider">MODULE E</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">风险审计报告</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            在参与 Polymarket 交易前，你需要了解这些容易被忽略的"潜规则"
          </p>
        </motion.div>

        {/* Risk cards */}
        <div className="space-y-4">
          {RISKS.map((risk, i) => {
            const Icon = risk.icon
            const isExpanded = expandedRisk === risk.id
            return (
              <motion.div
                key={risk.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setExpandedRisk(isExpanded ? null : risk.id)}
                className={`glass-card rounded-2xl p-6 cursor-pointer border transition-all ${
                  isExpanded ? 'border-opacity-40' : 'border-opacity-10 hover:border-opacity-20'
                }`}
                style={{ borderColor: risk.color }}
              >
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${risk.color}10` }}
                  >
                    <Icon className="w-6 h-6" style={{ color: risk.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-bold text-white">{risk.title}</h3>
                      <SeverityBadge level={risk.severity} />
                      <span className="text-[10px] font-mono text-gray-500 ml-auto">
                        出现于: {risk.phase}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400">{risk.summary}</p>

                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="mt-4 space-y-4"
                      >
                        <div className="space-y-2">
                          {risk.details.map((d, j) => (
                            <div key={j} className="flex gap-2 text-xs">
                              <AlertTriangle
                                className="w-3 h-3 shrink-0 mt-0.5"
                                style={{ color: risk.color }}
                              />
                              <span className="text-gray-300">{d}</span>
                            </div>
                          ))}
                        </div>
                        <div
                          className="p-3 rounded-lg font-mono text-xs text-center"
                          style={{ backgroundColor: `${risk.color}08`, color: risk.color }}
                        >
                          {risk.formula}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        <OpportunityCostCalculator />

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-8 p-6 rounded-2xl border border-pm-border/30 bg-white/[0.02] text-center"
        >
          <Info className="w-6 h-6 text-gray-500 mx-auto mb-3" />
          <p className="text-sm text-gray-400 max-w-xl mx-auto leading-relaxed">
            Polymarket 本质上是一个<strong className="text-white">信息市场</strong>——
            它将人们对未来事件的信念转化为可交易的价格信号。
            理解其底层机制，不是为了恐惧风险，而是为了更理性地参与。
          </p>
          <div className="mt-4 inline-block px-4 py-2 rounded-full glass-card">
            <code className="text-sm font-mono">
              <span className="text-pm-yes">P(YES)</span>
              <span className="text-gray-500"> + </span>
              <span className="text-pm-no">P(NO)</span>
              <span className="text-gray-500"> = </span>
              <span className="text-white font-bold">$1.00</span>
            </code>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
