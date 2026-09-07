import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, Check, X, BookOpen, Droplets, AlertTriangle } from 'lucide-react'

const COMPARISON = [
  { feature: '价格发现', clob: '由订单簿供需决定，价差更小', amm: '由数学曲线(x·y=k)决定，滑点大', winner: 'clob' },
  { feature: '流动性来源', clob: '做市商主动挂单提供', amm: 'LP被动注入流动性池', winner: 'clob' },
  { feature: '资本效率', clob: '高——可以精确在目标价格挂单', amm: '低——资金分散在整条曲线上', winner: 'clob' },
  { feature: '无常损失', clob: '无', amm: '有，且预测市场中尤为严重', winner: 'clob' },
  { feature: '去中心化程度', clob: '撮合引擎为中心化（链下）', amm: '完全链上，无需许可', winner: 'amm' },
  { feature: '适用场景', clob: '高频交易、专业做市', amm: '长尾市场、小额交易', winner: 'tie' },
]

const TIMELINE = [
  { year: '2020', event: 'Polymarket 上线，初期使用 AMM 模型', type: 'amm' },
  { year: '2021', event: '发现 AMM 在二元市场中滑点严重，开始探索替代方案', type: 'transition' },
  { year: '2022', event: '引入混合 CLOB 模式，链下撮合 + 链上结算', type: 'clob' },
  { year: '2023-now', event: '全面转向 CLOB，成为主要交易引擎', type: 'clob' },
]

export default function CLOBvsAMM() {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-pm-no font-mono text-sm tracking-wider">KEY QUESTION</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">
            订单簿 <span className="text-pm-yes">CLOB</span> 还是{' '}
            <span className="text-pm-no">AMM</span>？
          </h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            许多早期资料称 Polymarket 是 AMM，但截至 2026 年，
            Polymarket 已全面进化为以 <strong className="text-white">CLOB（中心化限价订单簿）</strong>为主的混合架构
          </p>
        </motion.div>

        {/* Visual comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {/* CLOB Card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative glass-card rounded-2xl p-6 border border-pm-yes/20 overflow-hidden"
          >
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-pm-yes/20 rounded-bl-xl">
              <span className="text-pm-yes text-xs font-bold">当前使用 ✓</span>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-pm-yes/10 flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-pm-yes" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-pm-yes">CLOB</h3>
                <p className="text-xs text-gray-400">Central Limit Order Book</p>
              </div>
            </div>

            {/* Mini order book visualization */}
            <div className="bg-black/30 rounded-xl p-4 mb-4 font-mono text-xs">
              <div className="text-gray-500 mb-2 text-center">— 订单簿 —</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <div className="text-pm-yes/60 mb-1 text-center">买单 (Bids)</div>
                  {[
                    { p: '0.62', q: '2,450' },
                    { p: '0.61', q: '5,100' },
                    { p: '0.60', q: '8,200' },
                    { p: '0.58', q: '3,800' },
                  ].map((o) => (
                    <div key={o.p} className="flex justify-between text-pm-yes/80 py-0.5">
                      <span>${o.p}</span>
                      <span>{o.q}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="text-pm-no/60 mb-1 text-center">卖单 (Asks)</div>
                  {[
                    { p: '0.63', q: '1,800' },
                    { p: '0.64', q: '4,300' },
                    { p: '0.65', q: '6,700' },
                    { p: '0.67', q: '2,100' },
                  ].map((o) => (
                    <div key={o.p} className="flex justify-between text-pm-no/80 py-0.5">
                      <span>${o.p}</span>
                      <span>{o.q}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-sm text-gray-300">
              买卖双方各自报价挂单，撮合引擎在价格交叉时自动成交。价差小、效率高、无无常损失。
            </p>
          </motion.div>

          {/* AMM Card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative glass-card rounded-2xl p-6 border border-pm-no/20 overflow-hidden opacity-70"
          >
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-pm-no/20 rounded-bl-xl">
              <span className="text-pm-no text-xs font-bold">已弃用 ✗</span>
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-pm-no/10 flex items-center justify-center">
                <Droplets className="w-6 h-6 text-pm-no" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-pm-no">AMM</h3>
                <p className="text-xs text-gray-400">Automated Market Maker</p>
              </div>
            </div>

            {/* Mini AMM curve */}
            <div className="bg-black/30 rounded-xl p-4 mb-4">
              <div className="text-gray-500 mb-2 text-center font-mono text-xs">— 恒定乘积曲线 —</div>
              <svg viewBox="0 0 200 100" className="w-full h-24">
                <defs>
                  <linearGradient id="curveGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#ff4d8d" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#ff4d8d" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 90 Q 30 85 50 60 Q 80 30 120 20 Q 160 12 190 10"
                  fill="none"
                  stroke="#ff4d8d"
                  strokeWidth="2"
                  opacity="0.6"
                />
                <path
                  d="M 10 90 Q 30 85 50 60 Q 80 30 120 20 Q 160 12 190 10 L 190 100 L 10 100 Z"
                  fill="url(#curveGrad)"
                />
                <text x="100" y="55" textAnchor="middle" fill="#666" fontSize="8" fontFamily="monospace">
                  x · y = k
                </text>
              </svg>
            </div>

            <p className="text-sm text-gray-400">
              资金池自动定价。流动性分散在整条曲线上，二元市场中滑点尤其严重，且存在无常损失。
            </p>
          </motion.div>
        </div>

        {/* Comparison table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl overflow-hidden mb-12"
        >
          <div className="grid grid-cols-4 gap-0 text-sm">
            <div className="p-4 bg-white/5 font-semibold text-gray-300 border-b border-pm-border/30">特性</div>
            <div className="p-4 bg-pm-yes/5 font-semibold text-pm-yes border-b border-pm-border/30 text-center">CLOB 订单簿</div>
            <div className="p-4 bg-pm-no/5 font-semibold text-pm-no border-b border-pm-border/30 text-center">AMM 自动做市</div>
            <div className="p-4 bg-white/5 font-semibold text-gray-300 border-b border-pm-border/30 text-center">优势方</div>
            {COMPARISON.map((row) => (
              <React.Fragment key={row.feature}>
                <div className="p-4 text-gray-300 border-b border-pm-border/10">{row.feature}</div>
                <div className="p-4 text-gray-400 border-b border-pm-border/10 text-center text-xs">{row.clob}</div>
                <div className="p-4 text-gray-400 border-b border-pm-border/10 text-center text-xs">{row.amm}</div>
                <div className="p-4 border-b border-pm-border/10 text-center">
                  {row.winner === 'clob' ? (
                    <span className="text-pm-yes text-xs font-bold">CLOB ✓</span>
                  ) : row.winner === 'amm' ? (
                    <span className="text-pm-no text-xs font-bold">AMM ✓</span>
                  ) : (
                    <span className="text-gray-500 text-xs">平手</span>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        </motion.div>

        {/* Evolution timeline */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h3 className="text-xl font-bold text-white mb-6 text-center">演进时间线</h3>
          <div className="relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-pm-no via-pm-purple to-pm-yes" />
            {TIMELINE.map((item, i) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`relative flex items-center mb-6 ${
                  i % 2 === 0 ? 'flex-row' : 'flex-row-reverse'
                }`}
              >
                <div className={`w-1/2 ${i % 2 === 0 ? 'pr-8 text-right' : 'pl-8 text-left'}`}>
                  <div
                    className={`inline-block px-3 py-1 rounded-full text-xs font-mono font-bold mb-1 ${
                      item.type === 'amm'
                        ? 'bg-pm-no/15 text-pm-no'
                        : item.type === 'clob'
                        ? 'bg-pm-yes/15 text-pm-yes'
                        : 'bg-pm-purple/15 text-pm-purple'
                    }`}
                  >
                    {item.year}
                  </div>
                  <p className="text-sm text-gray-300">{item.event}</p>
                </div>
                <div className="absolute left-1/2 -translate-x-1/2 w-3 h-3 rounded-full border-2 border-pm-purple bg-pm-dark z-10" />
                <div className="w-1/2" />
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom callout */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 p-6 rounded-2xl border border-pm-gold/30 bg-pm-gold/5 flex gap-4 items-start"
        >
          <AlertTriangle className="w-6 h-6 text-pm-gold shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-pm-gold mb-1">关键澄清</h4>
            <p className="text-sm text-gray-300 leading-relaxed">
              虽然 Polymarket 使用 CLOB 做交易撮合，但其底层的 <strong className="text-white">铸造(Minting)</strong> 和{' '}
              <strong className="text-white">合并(Merging)</strong> 机制仍然依赖 Gnosis CTF 智能合约自动执行。
              因此准确的描述是：<strong className="text-pm-yes">CLOB 交易引擎 + CTF 链上结算</strong> 的混合架构。
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
