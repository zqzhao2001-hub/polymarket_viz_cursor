import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftRight, Plus, Minus, RefreshCw } from 'lucide-react'

const SCENARIOS = [
  { id: 'match', label: '直接匹配', icon: ArrowLeftRight, color: '#f59e0b' },
  { id: 'mint', label: '铸造 Minting', icon: Plus, color: '#00d4ff' },
  { id: 'merge', label: '合并 Merging', icon: Minus, color: '#ff4d8d' },
]

function DirectMatchScene() {
  const [matched, setMatched] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setMatched(true), 1200)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="relative flex flex-col items-center gap-6">
      <div className="text-xs text-gray-500 font-mono mb-2">
        存量交易：买家出价 = 卖家要价 → 订单簿撮合
      </div>

      <div className="flex items-center gap-4 w-full max-w-lg">
        {/* Alice */}
        <motion.div
          animate={matched ? { x: 60 } : { x: 0 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="flex-1"
        >
          <div className="glass-card rounded-xl p-4 border border-pm-yes/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-pm-yes/20 flex items-center justify-center text-sm">
                🅰️
              </div>
              <span className="font-bold text-white text-sm">Alice</span>
            </div>
            <div className="text-xs text-gray-400 mb-1">卖出 YES</div>
            <div className="text-lg font-mono font-bold text-pm-yes">@$0.63</div>
            <div className="text-xs text-gray-500 mt-1">100 股</div>
          </div>
        </motion.div>

        {/* Collision zone */}
        <AnimatePresence>
          {matched && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute left-1/2 -translate-x-1/2 z-10"
            >
              <motion.div
                animate={{ scale: [1, 1.3, 1] }}
                transition={{ duration: 0.5 }}
                className="w-16 h-16 rounded-full bg-pm-gold/20 border-2 border-pm-gold/50 flex items-center justify-center"
              >
                <span className="text-pm-gold text-xs font-bold">撮合!</span>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bob */}
        <motion.div
          animate={matched ? { x: -60 } : { x: 0 }}
          transition={{ duration: 0.8, type: 'spring' }}
          className="flex-1"
        >
          <div className="glass-card rounded-xl p-4 border border-pm-no/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-pm-no/20 flex items-center justify-center text-sm">
                🅱️
              </div>
              <span className="font-bold text-white text-sm">Bob</span>
            </div>
            <div className="text-xs text-gray-400 mb-1">买入 YES</div>
            <div className="text-lg font-mono font-bold text-pm-no">@$0.63</div>
            <div className="text-xs text-gray-500 mt-1">100 股</div>
          </div>
        </motion.div>
      </div>

      {/* Result */}
      <AnimatePresence>
        {matched && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="text-center space-y-2"
          >
            <div className="text-sm text-pm-gold font-semibold">100 股 YES 从 Alice 转移到 Bob</div>
            <div className="text-xs text-gray-500">总股数不变 · 资产换手 · 无新代币铸造</div>
            <div className="inline-block mt-2 px-3 py-1.5 rounded-lg bg-pm-gold/10 border border-pm-gold/20 text-xs font-mono text-pm-gold">
              Bob 支付: 100 × $0.63 = $63 USDC → Alice
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MintScene() {
  const [minting, setMinting] = useState(false)
  const [minted, setMinted] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setMinting(true), 800)
    const t2 = setTimeout(() => setMinted(true), 2000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-xs text-gray-500 font-mono mb-2">
        新订单成交：YES价格 + NO价格 = $1 → 协议铸造新代币对
      </div>

      <div className="flex items-center gap-4 w-full max-w-lg">
        {/* Carol buys YES */}
        <motion.div
          animate={minting ? { y: -20, opacity: 0.5 } : {}}
          transition={{ duration: 0.6 }}
          className="flex-1"
        >
          <div className="glass-card rounded-xl p-4 border border-pm-yes/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-pm-yes/20 flex items-center justify-center text-sm">
                👩
              </div>
              <span className="font-bold text-white text-sm">Carol</span>
            </div>
            <div className="text-xs text-gray-400 mb-1">买入 YES</div>
            <div className="text-lg font-mono font-bold text-pm-yes">@$0.35</div>
            <div className="text-xs text-gray-500 mt-1">100 股</div>
          </div>
        </motion.div>

        {/* Central pool */}
        <motion.div
          animate={
            minted
              ? { scale: [1, 1.15, 1], boxShadow: ['0 0 0px rgba(124,58,237,0)', '0 0 40px rgba(124,58,237,0.5)', '0 0 20px rgba(124,58,237,0.2)'] }
              : minting
              ? { scale: 1.05 }
              : {}
          }
          transition={{ duration: 0.6 }}
          className="w-28 h-28 rounded-2xl bg-pm-purple/10 border-2 border-pm-purple/30 flex flex-col items-center justify-center shrink-0"
        >
          <div className="text-xs font-mono text-pm-purple mb-1">CTF 合约</div>
          {minted ? (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-center"
            >
              <div className="text-[10px] text-pm-yes">+100 YES</div>
              <div className="text-[10px] text-pm-no">+100 NO</div>
            </motion.div>
          ) : (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="text-pm-purple"
            >
              <RefreshCw className="w-5 h-5" />
            </motion.div>
          )}
        </motion.div>

        {/* Dave buys NO */}
        <motion.div
          animate={minting ? { y: -20, opacity: 0.5 } : {}}
          transition={{ duration: 0.6 }}
          className="flex-1"
        >
          <div className="glass-card rounded-xl p-4 border border-pm-no/30">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-pm-no/20 flex items-center justify-center text-sm">
                👨
              </div>
              <span className="font-bold text-white text-sm">Dave</span>
            </div>
            <div className="text-xs text-gray-400 mb-1">买入 NO</div>
            <div className="text-lg font-mono font-bold text-pm-no">@$0.65</div>
            <div className="text-xs text-gray-500 mt-1">100 股</div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {minted && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-2"
          >
            <div className="inline-block px-4 py-2 rounded-xl bg-pm-purple/10 border border-pm-purple/20">
              <div className="text-sm font-mono text-white mb-1">
                <span className="text-pm-yes">$0.35</span> + <span className="text-pm-no">$0.65</span> = <span className="text-pm-purple font-bold">$1.00</span>
              </div>
              <div className="text-xs text-gray-400">
                协议铸造 100 对新代币 · Carol 获得 100 YES · Dave 获得 100 NO
              </div>
            </div>
            <div className="text-xs text-green-400">✓ 注入流动性：市场总股数增加 100</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function MergeScene() {
  const [merging, setMerging] = useState(false)
  const [merged, setMerged] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setMerging(true), 800)
    const t2 = setTimeout(() => setMerged(true), 2000)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-xs text-gray-500 font-mono mb-2">
        用户平仓：同时持有 YES + NO → 销毁代币对，取回 USDC
      </div>

      <div className="flex items-center gap-4">
        {/* YES tokens */}
        <motion.div
          animate={merging ? { x: 60, scale: 0.8, opacity: 0.4 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="glass-card rounded-xl p-4 border border-pm-yes/30 text-center">
            <div className="text-3xl mb-2">💎</div>
            <div className="text-sm font-mono text-pm-yes font-bold">100 YES</div>
            <div className="text-xs text-gray-500 mt-1">Eve 持有</div>
          </div>
        </motion.div>

        {/* Merge zone */}
        <motion.div
          animate={
            merged
              ? { boxShadow: '0 0 30px rgba(16,185,129,0.4)' }
              : merging
              ? { scale: [1, 1.1, 1], borderColor: 'rgba(124,58,237,0.5)' }
              : {}
          }
          transition={{ duration: 0.6, repeat: merging && !merged ? Infinity : 0 }}
          className="w-20 h-20 rounded-full border-2 border-gray-700 flex items-center justify-center bg-pm-dark"
        >
          {merged ? (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
              <span className="text-2xl">💵</span>
            </motion.div>
          ) : (
            <Minus className="w-6 h-6 text-gray-500" />
          )}
        </motion.div>

        {/* NO tokens */}
        <motion.div
          animate={merging ? { x: -60, scale: 0.8, opacity: 0.4 } : {}}
          transition={{ duration: 0.8 }}
        >
          <div className="glass-card rounded-xl p-4 border border-pm-no/30 text-center">
            <div className="text-3xl mb-2">💎</div>
            <div className="text-sm font-mono text-pm-no font-bold">100 NO</div>
            <div className="text-xs text-gray-500 mt-1">Eve 持有</div>
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {merged && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-2"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="inline-block px-6 py-3 rounded-xl bg-green-500/10 border border-green-500/30"
            >
              <div className="text-2xl font-bold text-green-400 font-mono">+$100 USDC</div>
              <div className="text-xs text-gray-400 mt-1">100 YES + 100 NO → 销毁 → 返还 USDC</div>
            </motion.div>
            <div className="text-xs text-pm-no">✗ 提取流动性：市场总股数减少 100</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function MechanismSandbox() {
  const [activeScenario, setActiveScenario] = useState('match')
  const [key, setKey] = useState(0)

  const handleScenarioChange = (id) => {
    setActiveScenario(id)
    setKey((k) => k + 1)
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
          <span className="text-pm-yes font-mono text-sm tracking-wider">MODULE C</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">底层机制沙盒</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Polymarket 的三种核心价格匹配方式——直接匹配、铸造、合并——
            分别在什么时候触发？每种机制如何影响市场的总流动性？
          </p>
        </motion.div>

        {/* Scenario tabs */}
        <div className="flex justify-center gap-3 mb-8">
          {SCENARIOS.map((s) => {
            const Icon = s.icon
            const isActive = activeScenario === s.id
            return (
              <button
                key={s.id}
                onClick={() => handleScenarioChange(s.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition-all ${
                  isActive
                    ? 'border-opacity-50 bg-opacity-10'
                    : 'border-gray-700 bg-gray-800/30 hover:bg-gray-800/50'
                }`}
                style={
                  isActive
                    ? { borderColor: `${s.color}50`, backgroundColor: `${s.color}10` }
                    : {}
                }
              >
                <Icon className="w-4 h-4" style={{ color: isActive ? s.color : '#666' }} />
                <span
                  className="text-sm font-medium"
                  style={{ color: isActive ? s.color : '#999' }}
                >
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>

        {/* Timing table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-xl p-4 mb-8"
        >
          <table className="w-full text-sm">
            <thead>
              <tr className="text-gray-500 text-xs border-b border-pm-border/20">
                <th className="text-left py-2 px-3">匹配方式</th>
                <th className="text-left py-2 px-3">触发时机</th>
                <th className="text-left py-2 px-3">参与角色</th>
                <th className="text-left py-2 px-3">对流动性的影响</th>
              </tr>
            </thead>
            <tbody>
              {[
                {
                  name: '直接匹配',
                  when: '买家出价 = 卖家要价',
                  who: '交易者 ↔ 交易者',
                  effect: '不变（资产换手）',
                  color: '#f59e0b',
                  id: 'match',
                },
                {
                  name: '铸造 Mint',
                  when: 'YES价 + NO价 = $1',
                  who: '协议 ↔ (买方A + 买方B)',
                  effect: '增加（新股份生成）',
                  color: '#00d4ff',
                  id: 'mint',
                },
                {
                  name: '合并 Merge',
                  when: '用户同时持有 YES+NO',
                  who: '协议 ↔ 持仓者',
                  effect: '减少（股份销毁）',
                  color: '#ff4d8d',
                  id: 'merge',
                },
              ].map((row) => (
                <tr
                  key={row.name}
                  className={`border-b border-pm-border/10 cursor-pointer transition-colors ${
                    activeScenario === row.id ? 'bg-white/5' : 'hover:bg-white/[0.02]'
                  }`}
                  onClick={() => handleScenarioChange(row.id)}
                >
                  <td className="py-3 px-3 font-semibold" style={{ color: row.color }}>
                    {row.name}
                  </td>
                  <td className="py-3 px-3 text-gray-300">{row.when}</td>
                  <td className="py-3 px-3 text-gray-400">{row.who}</td>
                  <td className="py-3 px-3 text-gray-400">{row.effect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>

        {/* Sandbox visualization */}
        <div className="glass-card rounded-2xl p-8 min-h-[350px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white">
              {SCENARIOS.find((s) => s.id === activeScenario)?.label} 演示
            </h3>
            <button
              onClick={() => setKey((k) => k + 1)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-gray-400 transition"
            >
              <RefreshCw className="w-3 h-3" />
              重播
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeScenario}-${key}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {activeScenario === 'match' && <DirectMatchScene />}
              {activeScenario === 'mint' && <MintScene />}
              {activeScenario === 'merge' && <MergeScene />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
