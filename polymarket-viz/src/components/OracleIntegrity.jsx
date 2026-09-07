import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Eye, Clock, Shield, AlertTriangle, CheckCircle, XCircle } from 'lucide-react'

const ORACLE_STEPS = [
  {
    step: 1,
    title: '提议 (Propose)',
    description: '任何人可以提交市场结果',
    detail: '提议者需要质押保证金（通常为 USDC）。提议内容为二元结果：YES 或 NO。',
    icon: '📝',
    duration: '即时',
  },
  {
    step: 2,
    title: '争议窗口 (Dispute Period)',
    description: '2 小时公开质疑期',
    detail: '如果有人认为提议的结果是错误的，可以提交争议并附上等额保证金。争议期内无人质疑，则结果自动生效。',
    icon: '⏱',
    duration: '2 小时',
  },
  {
    step: 3,
    title: '仲裁 (DVM Vote)',
    description: 'UMA 代币持有者投票',
    detail: '若发生争议，将升级到 UMA 的 DVM（Data Verification Mechanism）。UMA 代币持有者在 48 小时内投票决定正确结果。',
    icon: '⚖️',
    duration: '48 小时',
  },
  {
    step: 4,
    title: '结算 (Settlement)',
    description: '结果写入链上，代币赎回开启',
    detail: '最终结果确认后，CTF 合约更新状态。获胜方代币可 1:1 赎回 USDC，失败方归零。',
    icon: '✅',
    duration: '即时',
  },
]

function GaugeChart({ value, label }) {
  const angle = (value / 100) * 180 - 90
  const getColor = (v) => {
    if (v < 30) return '#10b981'
    if (v < 60) return '#f59e0b'
    return '#ff4d8d'
  }

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 200 120" className="w-48 h-28">
        {/* Background arc */}
        <path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke="#1e1e3a"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Value arc */}
        <motion.path
          d="M 20 100 A 80 80 0 0 1 180 100"
          fill="none"
          stroke={getColor(value)}
          strokeWidth="12"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value / 100 }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        {/* Needle */}
        <motion.line
          x1="100"
          y1="100"
          x2="100"
          y2="30"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ rotate: -90 }}
          animate={{ rotate: angle }}
          style={{ transformOrigin: '100px 100px' }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />
        <circle cx="100" cy="100" r="4" fill="white" />
        {/* Labels */}
        <text x="15" y="115" fill="#666" fontSize="8" fontFamily="monospace">安全</text>
        <text x="87" y="18" fill="#666" fontSize="8" fontFamily="monospace">中性</text>
        <text x="165" y="115" fill="#666" fontSize="8" fontFamily="monospace">风险</text>
      </svg>
      <div className="text-center -mt-2">
        <div className="text-2xl font-bold font-mono" style={{ color: getColor(value) }}>
          {value}%
        </div>
        <div className="text-xs text-gray-400">{label}</div>
      </div>
    </div>
  )
}

export default function OracleIntegrity() {
  const [activeStep, setActiveStep] = useState(0)
  const [disputeTriggered, setDisputeTriggered] = useState(false)
  const [deviationScore, setDeviationScore] = useState(15)

  const handleDisputeToggle = () => {
    setDisputeTriggered(!disputeTriggered)
    setDeviationScore(disputeTriggered ? 15 : 72)
  }

  return (
    <div className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-pm-purple font-mono text-sm tracking-wider">MODULE D</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">预言机完整性审计</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            UMA 乐观预言机如何确保市场结果的真实性？如果有人试图操纵结果，系统如何自我修正？
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Oracle pipeline */}
          <div className="glass-card rounded-2xl p-6 border border-pm-purple/20">
            <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Eye className="w-5 h-5 text-pm-purple" />
              UMA 预言机流程
            </h3>

            <div className="space-y-3">
              {ORACLE_STEPS.map((s, i) => (
                <motion.div
                  key={s.step}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => setActiveStep(i)}
                  className={`p-4 rounded-xl cursor-pointer transition-all border ${
                    activeStep === i
                      ? 'border-pm-purple/40 bg-pm-purple/5'
                      : 'border-transparent hover:bg-white/[0.02]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{s.icon}</div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-white text-sm">{s.title}</h4>
                        <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {s.duration}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{s.description}</p>
                    </div>
                  </div>

                  <AnimatePresence>
                    {activeStep === i && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-xs text-gray-300 mt-3 pl-11 leading-relaxed"
                      >
                        {s.detail}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>

            {/* Dispute flow */}
            {disputeTriggered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-xl bg-pm-no/5 border border-pm-no/20"
              >
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-pm-no" />
                  <span className="text-sm font-bold text-pm-no">争议已触发!</span>
                </div>
                <div className="text-xs text-gray-400 space-y-1">
                  <p>→ 争议者质押等额保证金</p>
                  <p>→ 升级至 UMA DVM 投票仲裁</p>
                  <p>→ 48小时内 UMA 代币持有者投票</p>
                  <p>→ 败诉方损失保证金</p>
                </div>
              </motion.div>
            )}
          </div>

          {/* Gauge and controls */}
          <div className="space-y-6">
            {/* Deviation gauge */}
            <div className="glass-card rounded-2xl p-6 border border-pm-purple/20">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-pm-purple" />
                真相偏离度仪表盘
              </h3>

              <GaugeChart value={deviationScore} label="真相偏离度" />

              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">当前状态</span>
                  <span className={disputeTriggered ? 'text-pm-no font-bold' : 'text-green-400 font-bold'}>
                    {disputeTriggered ? '⚠️ 争议中' : '✓ 正常'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">提议结果</span>
                  <span className="text-pm-yes font-mono">YES</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">保证金</span>
                  <span className="text-white font-mono">$750 USDC</span>
                </div>
              </div>

              <button
                onClick={handleDisputeToggle}
                className={`w-full mt-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                  disputeTriggered
                    ? 'bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20'
                    : 'bg-pm-no/10 border border-pm-no/30 text-pm-no hover:bg-pm-no/20'
                }`}
              >
                {disputeTriggered ? '撤回争议（模拟）' : '触发争议（模拟）'}
              </button>
            </div>

            {/* Security features */}
            <div className="glass-card rounded-2xl p-6 border border-pm-purple/20">
              <h3 className="text-sm font-bold text-white mb-3">安全机制</h3>
              <div className="space-y-2">
                {[
                  { icon: CheckCircle, text: '经济博弈：操纵者会损失保证金', color: 'text-green-400' },
                  { icon: CheckCircle, text: '去中心化仲裁：UMA 持有者集体投票', color: 'text-green-400' },
                  { icon: CheckCircle, text: '开放质疑：任何人都可以发起争议', color: 'text-green-400' },
                  { icon: XCircle, text: '风险：若 UMA 投票被寡头控制', color: 'text-pm-no/60' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <item.icon className={`w-3.5 h-3.5 shrink-0 ${item.color}`} />
                    <span className="text-gray-300">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
