import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Database, Eye, BarChart3, ArrowDown, Zap, Lock, Globe } from 'lucide-react'

const LAYERS = [
  {
    id: 'settlement',
    title: '结算层',
    subtitle: 'Settlement Layer',
    chain: 'Polygon / Gnosis CTF',
    icon: Database,
    color: '#00d4ff',
    bgColor: 'from-pm-yes/10 to-pm-yes/5',
    borderColor: 'border-pm-yes/30',
    description: '利用 Gnosis 的 CTF (Conditional Token Framework) 条件代币框架，负责代币的铸造(Minting)与合并(Merging)。所有资产状态最终记录在链上。',
    details: [
      { label: '铸造 (Mint)', desc: '当两笔订单价格之和 = $1 时，协议生成新的 YES/NO 代币对' },
      { label: '合并 (Merge)', desc: '持有者同时销毁 YES + NO 代币，取回 USDC' },
      { label: '赎回 (Redeem)', desc: '市场结算后，获胜方代币可 1:1 兑换 USDC' },
    ],
  },
  {
    id: 'oracle',
    title: '数据层',
    subtitle: 'Oracle Layer',
    chain: 'UMA Optimistic Oracle',
    icon: Eye,
    color: '#7c3aed',
    bgColor: 'from-pm-purple/10 to-pm-purple/5',
    borderColor: 'border-pm-purple/30',
    description: 'UMA 乐观预言机负责裁定"谁赢了"。采用乐观验证机制——先假设提交的结果为真，在争议期内允许任何人质疑。',
    details: [
      { label: '提议 (Propose)', desc: '任何人可以提交市场结果，附带保证金' },
      { label: '争议 (Dispute)', desc: '2小时争议窗口，质疑者需提交同等保证金' },
      { label: '仲裁 (Arbitrate)', desc: 'UMA DVM 投票系统做最终裁决' },
    ],
  },
  {
    id: 'execution',
    title: '交易层',
    subtitle: 'Execution Layer',
    chain: 'CLOB (中心化限价订单簿)',
    icon: BarChart3,
    color: '#ff4d8d',
    bgColor: 'from-pm-no/10 to-pm-no/5',
    borderColor: 'border-pm-no/30',
    description: '当前 Polymarket 的核心交易引擎是 CLOB（中心化限价订单簿），处理所有的买卖订单撮合、深度管理和价格发现。',
    details: [
      { label: '限价单 (Limit)', desc: '用户指定价格挂单，等待对手方成交' },
      { label: '直接匹配 (Match)', desc: '买方出价 = 卖方要价时，订单簿直接撮合' },
      { label: '做市商 (MM)', desc: '专业做市商提供流动性，赚取买卖价差' },
    ],
  },
]

function LayerCard({ layer, index, isExpanded, onClick }) {
  const Icon = layer.icon
  return (
    <motion.div
      layout
      onClick={onClick}
      initial={{ opacity: 0, x: -40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15 }}
      className={`relative cursor-pointer rounded-2xl border ${layer.borderColor} bg-gradient-to-br ${layer.bgColor} p-6 transition-all hover:scale-[1.01]`}
      style={{ boxShadow: isExpanded ? `0 0 30px ${layer.color}20` : 'none' }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${layer.color}15` }}
          >
            <Icon className="w-6 h-6" style={{ color: layer.color }} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">{layer.title}</h3>
            <p className="text-xs font-mono text-gray-400">{layer.subtitle}</p>
          </div>
        </div>
        <span
          className="px-3 py-1 rounded-full text-xs font-mono font-medium"
          style={{ backgroundColor: `${layer.color}15`, color: layer.color }}
        >
          {layer.chain}
        </span>
      </div>

      <p className="text-sm text-gray-300 leading-relaxed mb-4">{layer.description}</p>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3 overflow-hidden"
          >
            {layer.details.map((d, i) => (
              <motion.div
                key={d.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex gap-3 p-3 rounded-lg"
                style={{ backgroundColor: `${layer.color}08` }}
              >
                <Zap className="w-4 h-4 mt-0.5 shrink-0" style={{ color: layer.color }} />
                <div>
                  <span className="font-semibold text-sm text-white">{d.label}</span>
                  <p className="text-xs text-gray-400 mt-0.5">{d.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-3 text-xs text-gray-500 text-center">
        {isExpanded ? '点击收起' : '点击展开详情'}
      </div>
    </motion.div>
  )
}

export default function ArchitectureOverview() {
  const [expandedLayer, setExpandedLayer] = useState(null)

  return (
    <div className="py-24 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-pm-yes font-mono text-sm tracking-wider">MODULE A</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">三层架构深度拆解</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Polymarket 并非单一系统，而是由三层"乐高"堆叠而成的混合架构——
            每一层各司其职，共同支撑起全球最大的链上预测市场
          </p>
        </motion.div>

        {/* Architecture diagram */}
        <div className="relative space-y-4">
          {LAYERS.map((layer, i) => (
            <React.Fragment key={layer.id}>
              <LayerCard
                layer={layer}
                index={i}
                isExpanded={expandedLayer === layer.id}
                onClick={() =>
                  setExpandedLayer(expandedLayer === layer.id ? null : layer.id)
                }
              />
              {i < LAYERS.length - 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  className="flex justify-center py-1"
                >
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-px h-4 bg-gradient-to-b from-gray-600 to-gray-700" />
                    <ArrowDown className="w-4 h-4 text-gray-500" />
                    <div className="w-px h-4 bg-gradient-to-b from-gray-700 to-gray-600" />
                  </div>
                </motion.div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Connection labels */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 text-center"
        >
          {[
            { icon: Lock, text: '链上结算保证安全', color: 'text-pm-yes' },
            { icon: Globe, text: '预言机保证真实', color: 'text-pm-purple' },
            { icon: Zap, text: '订单簿保证效率', color: 'text-pm-no' },
          ].map(({ icon: I, text, color }) => (
            <div key={text} className="flex items-center justify-center gap-2 text-sm text-gray-400">
              <I className={`w-4 h-4 ${color}`} />
              <span>{text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}
