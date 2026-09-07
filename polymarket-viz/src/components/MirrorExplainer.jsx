import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeftRight, ArrowRight, ArrowDown, Lightbulb, Sparkles, Scale, Eye, MousePointer } from 'lucide-react'

const fmt = (n) => n.toFixed(2)

// ─── 1. Interactive Seesaw ──────────────────────────────────
function PriceSeesaw() {
  const [yesPrice, setYesPrice] = useState(0.62)
  const noPrice = parseFloat((1 - yesPrice).toFixed(2))
  const angle = (yesPrice - 0.5) * 30

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h4 className="text-white font-bold mb-1">拖动滑块，感受价格跷跷板</h4>
        <p className="text-xs text-gray-500">YES 价格上升时，NO 价格必然等量下降，因为它们的和永远 = $1</p>
      </div>

      {/* Seesaw SVG */}
      <div className="flex justify-center">
        <svg viewBox="0 0 400 180" className="w-full max-w-md h-44">
          {/* Fulcrum */}
          <polygon points="200,170 185,130 215,130" fill="#7c3aed" opacity="0.3" />
          <circle cx="200" cy="128" r="4" fill="#7c3aed" />

          {/* Beam */}
          <motion.g
            animate={{ rotate: angle }}
            style={{ transformOrigin: '200px 128px' }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <line x1="50" y1="128" x2="350" y2="128" stroke="#555" strokeWidth="4" strokeLinecap="round" />

            {/* YES side (left) */}
            <motion.g>
              <rect x="30" y="98" width="80" height="28" rx="8" fill="#00d4ff" fillOpacity="0.15" stroke="#00d4ff" strokeWidth="1.5" />
              <text x="70" y="117" textAnchor="middle" fill="#00d4ff" fontSize="13" fontFamily="'JetBrains Mono', monospace" fontWeight="bold">
                ${fmt(yesPrice)}
              </text>
              <text x="70" y="90" textAnchor="middle" fill="#00d4ff" fontSize="10" opacity="0.7">YES</text>
            </motion.g>

            {/* NO side (right) */}
            <motion.g>
              <rect x="290" y="98" width="80" height="28" rx="8" fill="#ff4d8d" fillOpacity="0.15" stroke="#ff4d8d" strokeWidth="1.5" />
              <text x="330" y="117" textAnchor="middle" fill="#ff4d8d" fontSize="13" fontFamily="'JetBrains Mono', monospace" fontWeight="bold">
                ${fmt(noPrice)}
              </text>
              <text x="330" y="90" textAnchor="middle" fill="#ff4d8d" fontSize="10" opacity="0.7">NO</text>
            </motion.g>

            {/* $1 in center */}
            <circle cx="200" cy="128" r="16" fill="#0a0a1a" stroke="#7c3aed" strokeWidth="1.5" />
            <text x="200" y="132" textAnchor="middle" fill="#7c3aed" fontSize="9" fontFamily="'JetBrains Mono', monospace" fontWeight="bold">$1</text>
          </motion.g>
        </svg>
      </div>

      {/* Slider */}
      <div className="max-w-sm mx-auto">
        <input
          type="range" min="0.05" max="0.95" step="0.01"
          value={yesPrice}
          onChange={(e) => setYesPrice(parseFloat(e.target.value))}
          className="w-full accent-pm-purple"
        />
        <div className="flex justify-between text-[10px] font-mono mt-1">
          <span className="text-pm-yes">YES ${fmt(yesPrice)}</span>
          <span className="text-pm-purple font-bold">${fmt(yesPrice)} + ${fmt(noPrice)} = $1.00</span>
          <span className="text-pm-no">NO ${fmt(noPrice)}</span>
        </div>
      </div>

      {/* Live bar comparison */}
      <div className="max-w-sm mx-auto space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-pm-yes w-8 font-mono">YES</span>
          <div className="flex-1 h-6 bg-black/30 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-pm-yes/40 to-pm-yes/20 rounded-full"
              animate={{ width: `${yesPrice * 100}%` }}
              transition={{ type: 'spring', stiffness: 200 }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-white/70">
              {(yesPrice * 100).toFixed(0)}%
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-pm-no w-8 font-mono">NO</span>
          <div className="flex-1 h-6 bg-black/30 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-pm-no/40 to-pm-no/20 rounded-full"
              animate={{ width: `${noPrice * 100}%` }}
              transition={{ type: 'spring', stiffness: 200 }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[10px] font-mono text-white/70">
              {(noPrice * 100).toFixed(0)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── 2. Order Mirror Animation ──────────────────────────────
function OrderMirrorDemo() {
  const [orders, setOrders] = useState([])
  const [animating, setAnimating] = useState(null)

  const presets = [
    { side: 'yes', dir: 'buy', price: 0.60, label: '买 YES @$0.60', mirrorLabel: '卖 NO @$0.40' },
    { side: 'no', dir: 'buy', price: 0.35, label: '买 NO @$0.35', mirrorLabel: '卖 YES @$0.65' },
    { side: 'yes', dir: 'sell', price: 0.72, label: '卖 YES @$0.72', mirrorLabel: '买 NO @$0.28' },
    { side: 'no', dir: 'sell', price: 0.45, label: '卖 NO @$0.45', mirrorLabel: '买 YES @$0.55' },
  ]

  const placeOrder = (preset, idx) => {
    setAnimating(idx)
    setTimeout(() => {
      setOrders((prev) => [
        { id: Date.now(), ...preset, mirror: { price: parseFloat((1 - preset.price).toFixed(2)) } },
        ...prev,
      ].slice(0, 6))
      setAnimating(null)
    }, 800)
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h4 className="text-white font-bold mb-1">点击下单，看它同时出现在两本书</h4>
        <p className="text-xs text-gray-500">每一笔订单都同时存在于 YES 和 NO 两个订单簿，只是价格互为镜像</p>
      </div>

      {/* Preset buttons */}
      <div className="grid grid-cols-2 gap-2 max-w-lg mx-auto">
        {presets.map((p, i) => (
          <button
            key={i}
            onClick={() => placeOrder(p, i)}
            disabled={animating !== null}
            className={`p-3 rounded-xl border text-left transition-all ${
              p.side === 'yes'
                ? 'border-pm-yes/20 hover:border-pm-yes/40 hover:bg-pm-yes/5'
                : 'border-pm-no/20 hover:border-pm-no/40 hover:bg-pm-no/5'
            } ${animating === i ? 'scale-95 opacity-50' : ''}`}
          >
            <div className={`text-sm font-mono font-bold ${p.side === 'yes' ? 'text-pm-yes' : 'text-pm-no'}`}>
              {p.label}
            </div>
            <div className="text-[10px] text-gray-500 mt-0.5">点击下单 →</div>
          </button>
        ))}
      </div>

      {/* Mirror visualization */}
      <AnimatePresence>
        {orders.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="space-y-2 max-w-lg mx-auto"
          >
            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex items-center gap-2"
              >
                {/* Original order */}
                <div className={`flex-1 p-3 rounded-xl border text-center ${
                  order.side === 'yes'
                    ? 'border-pm-yes/30 bg-pm-yes/5'
                    : 'border-pm-no/30 bg-pm-no/5'
                }`}>
                  <div className={`text-xs font-mono font-bold ${order.side === 'yes' ? 'text-pm-yes' : 'text-pm-no'}`}>
                    {order.label}
                  </div>
                  <div className="text-[9px] text-gray-500 mt-0.5">
                    {order.side === 'yes' ? 'YES 订单簿' : 'NO 订单簿'}
                  </div>
                </div>

                {/* Mirror arrow */}
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex flex-col items-center shrink-0"
                >
                  <ArrowLeftRight className="w-4 h-4 text-pm-purple" />
                  <span className="text-[8px] text-pm-purple font-mono">1-P</span>
                </motion.div>

                {/* Mirrored order */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className={`flex-1 p-3 rounded-xl border text-center border-dashed ${
                    order.side === 'yes'
                      ? 'border-pm-no/30 bg-pm-no/5'
                      : 'border-pm-yes/30 bg-pm-yes/5'
                  }`}
                >
                  <div className={`text-xs font-mono font-bold ${order.side === 'yes' ? 'text-pm-no' : 'text-pm-yes'}`}>
                    {order.mirrorLabel}
                  </div>
                  <div className="text-[9px] text-gray-500 mt-0.5">
                    {order.side === 'yes' ? 'NO 订单簿' : 'YES 订单簿'}（镜像）
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── 3. Why it Works - Economic Intuition ──────────────────
function WhyItWorks() {
  const [step, setStep] = useState(0)

  const steps = [
    {
      title: '你持有 $1 USDC，想参与预测',
      visual: (
        <div className="flex justify-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="w-20 h-20 rounded-full bg-green-500/10 border-2 border-green-500/40 flex items-center justify-center"
          >
            <span className="text-2xl font-bold text-green-400 font-mono">$1</span>
          </motion.div>
        </div>
      ),
      explain: '你有 1 美元，想对某个事件下注。',
    },
    {
      title: '协议把你的 $1 拆成 1 YES + 1 NO',
      visual: (
        <div className="flex items-center justify-center gap-4">
          <motion.div initial={{ x: 0 }} animate={{ x: -20, opacity: 0.3 }}
            className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/30 flex items-center justify-center">
            <span className="text-lg font-bold text-green-400/50 font-mono">$1</span>
          </motion.div>
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}
            className="text-pm-purple font-bold">→</motion.div>
          <div className="flex flex-col gap-2">
            <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.4 }}
              className="px-4 py-2 rounded-lg bg-pm-yes/10 border border-pm-yes/30">
              <span className="text-sm font-mono font-bold text-pm-yes">1 YES</span>
            </motion.div>
            <motion.div initial={{ x: 30, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.6 }}
              className="px-4 py-2 rounded-lg bg-pm-no/10 border border-pm-no/30">
              <span className="text-sm font-mono font-bold text-pm-no">1 NO</span>
            </motion.div>
          </div>
        </div>
      ),
      explain: '这是 Gnosis CTF 的"铸造"——$1 永远等于 1 YES + 1 NO，就像把一张纸撕成两半。',
    },
    {
      title: '你只想赌"是"，所以卖掉 NO',
      visual: (
        <div className="flex items-center justify-center gap-3">
          <div className="flex flex-col gap-2 items-center">
            <div className="px-4 py-2 rounded-lg bg-pm-yes/10 border border-pm-yes/30">
              <span className="text-sm font-mono font-bold text-pm-yes">1 YES</span>
            </div>
            <span className="text-[10px] text-gray-500">✓ 你保留</span>
          </div>
          <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.3 }}
            className="text-gray-500 font-mono text-lg">+</motion.div>
          <motion.div initial={{ opacity: 1, x: 0 }} animate={{ opacity: 0.3, x: 40 }} transition={{ delay: 0.5 }}
            className="flex flex-col gap-2 items-center">
            <div className="px-4 py-2 rounded-lg bg-pm-no/10 border border-pm-no/30">
              <span className="text-sm font-mono font-bold text-pm-no">1 NO</span>
            </div>
            <span className="text-[10px] text-gray-500">✗ 卖给别人</span>
          </motion.div>
        </div>
      ),
      explain: '你不想赌"否"，所以把 NO 代币卖了。而买你 NO 的人，就是在赌"否"——你们互为对手方。',
    },
    {
      title: '因此：买 YES @$0.60 ≡ 卖 NO @$0.40',
      visual: (
        <div className="space-y-3">
          <div className="flex items-center justify-center gap-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="p-4 rounded-xl bg-pm-yes/5 border border-pm-yes/30 text-center">
              <div className="text-lg font-mono font-bold text-pm-yes">买 YES</div>
              <div className="text-2xl font-mono font-black text-pm-yes mt-1">$0.60</div>
              <div className="text-[10px] text-gray-500 mt-1">你出 60¢ 赌"是"</div>
            </motion.div>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }}
              className="flex flex-col items-center">
              <div className="text-2xl font-bold text-pm-purple">≡</div>
              <div className="text-[9px] text-pm-purple font-mono">同一笔订单</div>
            </motion.div>
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
              className="p-4 rounded-xl bg-pm-no/5 border border-pm-no/30 border-dashed text-center">
              <div className="text-lg font-mono font-bold text-pm-no">卖 NO</div>
              <div className="text-2xl font-mono font-black text-pm-no mt-1">$0.40</div>
              <div className="text-[10px] text-gray-500 mt-1">别人出 40¢ 赌"否"</div>
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
            className="text-center p-3 rounded-xl bg-pm-purple/5 border border-pm-purple/20">
            <span className="font-mono text-sm">
              <span className="text-pm-yes">$0.60</span>
              <span className="text-gray-500"> + </span>
              <span className="text-pm-no">$0.40</span>
              <span className="text-gray-500"> = </span>
              <span className="text-white font-bold">$1.00</span>
            </span>
            <div className="text-[10px] text-gray-500 mt-1">60¢ + 40¢ = $1 → 协议铸造一对新代币，各给一方</div>
          </motion.div>
        </div>
      ),
      explain: '你出 60¢，对手出 40¢，合起来刚好 $1，协议铸造一对 YES/NO——你拿 YES，对手拿 NO。',
    },
    {
      title: '这就是为什么两本书是"一本书"',
      visual: (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}
              className="p-3 rounded-xl bg-pm-yes/5 border border-pm-yes/20">
              <div className="text-[10px] font-bold text-pm-yes mb-2">YES 订单簿</div>
              {[
                { type: '买', p: '0.62', from: '原始' },
                { type: '买', p: '0.60', from: '原始' },
                { type: '卖', p: '0.65', from: '镜像 ←' },
                { type: '卖', p: '0.70', from: '镜像 ←' },
              ].map((o, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.1 }}
                  className={`flex items-center gap-1 text-[10px] py-0.5 ${o.from === '镜像 ←' ? 'opacity-60' : ''}`}>
                  <span className={o.type === '买' ? 'text-pm-yes' : 'text-pm-no'}>{o.type}</span>
                  <span className="text-white font-mono">${o.p}</span>
                  {o.from === '镜像 ←' && <span className="text-pm-purple text-[8px] ml-auto">{o.from}</span>}
                </motion.div>
              ))}
            </motion.div>
            <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}
              className="p-3 rounded-xl bg-pm-no/5 border border-pm-no/20">
              <div className="text-[10px] font-bold text-pm-no mb-2">NO 订单簿</div>
              {[
                { type: '买', p: '0.35', from: '镜像 ←' },
                { type: '买', p: '0.30', from: '镜像 ←' },
                { type: '卖', p: '0.38', from: '原始' },
                { type: '卖', p: '0.40', from: '原始' },
              ].map((o, i) => (
                <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + i * 0.1 }}
                  className={`flex items-center gap-1 text-[10px] py-0.5 ${o.from === '镜像 ←' ? 'opacity-60' : ''}`}>
                  <span className={o.type === '买' ? 'text-pm-yes' : 'text-pm-no'}>{o.type}</span>
                  <span className="text-white font-mono">${o.p}</span>
                  {o.from === '镜像 ←' && <span className="text-pm-purple text-[8px] ml-auto">{o.from}</span>}
                </motion.div>
              ))}
            </motion.div>
          </div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
            className="flex items-center justify-center gap-2 text-xs text-gray-400">
            <ArrowLeftRight className="w-3.5 h-3.5 text-pm-purple" />
            <span>标为<span className="text-pm-purple">"镜像"</span>的订单是从对面的书自动映射过来的</span>
          </motion.div>
        </div>
      ),
      explain: '每笔"原始"订单都会自动出现在对面的书中，只不过价格翻转为 (1-P)、买卖方向互换。',
    },
  ]

  const current = steps[step]

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h4 className="text-white font-bold mb-1">为什么 P(YES) + P(NO) = $1？</h4>
        <p className="text-xs text-gray-500">一步步理解背后的经济学直觉</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-1">
        {steps.map((_, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className={`transition-all rounded-full ${
              i === step ? 'w-8 h-2 bg-pm-purple' : 'w-2 h-2 bg-gray-700 hover:bg-gray-500'
            }`}
          />
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.3 }}
          className="space-y-4"
        >
          <div className="text-center text-sm font-semibold text-pm-purple">
            Step {step + 1}: {current.title}
          </div>

          <div className="p-6 rounded-xl bg-black/20 min-h-[160px] flex items-center justify-center">
            {current.visual}
          </div>

          <p className="text-sm text-gray-300 text-center leading-relaxed max-w-md mx-auto">
            {current.explain}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between items-center max-w-sm mx-auto">
        <button
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition px-3 py-1.5 rounded-lg hover:bg-white/5"
        >
          ← 上一步
        </button>
        <span className="text-[10px] text-gray-600 font-mono">{step + 1} / {steps.length}</span>
        <button
          onClick={() => setStep(Math.min(steps.length - 1, step + 1))}
          disabled={step === steps.length - 1}
          className="text-xs text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition px-3 py-1.5 rounded-lg hover:bg-white/5"
        >
          下一步 →
        </button>
      </div>
    </div>
  )
}

// ─── 4. Quick Reference Cheatsheet ──────────────────────────
function Cheatsheet() {
  const [hovered, setHovered] = useState(null)

  const rules = [
    {
      id: 'r1',
      original: { side: 'YES', dir: '买', color: 'pm-yes' },
      mirror: { side: 'NO', dir: '卖', color: 'pm-no' },
      example: { p: 0.60, mp: 0.40 },
    },
    {
      id: 'r2',
      original: { side: 'YES', dir: '卖', color: 'pm-yes' },
      mirror: { side: 'NO', dir: '买', color: 'pm-no' },
      example: { p: 0.72, mp: 0.28 },
    },
    {
      id: 'r3',
      original: { side: 'NO', dir: '买', color: 'pm-no' },
      mirror: { side: 'YES', dir: '卖', color: 'pm-yes' },
      example: { p: 0.35, mp: 0.65 },
    },
    {
      id: 'r4',
      original: { side: 'NO', dir: '卖', color: 'pm-no' },
      mirror: { side: 'YES', dir: '买', color: 'pm-yes' },
      example: { p: 0.45, mp: 0.55 },
    },
  ]

  return (
    <div className="space-y-4">
      <div className="text-center">
        <h4 className="text-white font-bold mb-1">镜像速查表</h4>
        <p className="text-xs text-gray-500">四种操作的对应关系，鼠标悬停查看示例</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg mx-auto">
        {rules.map((r) => (
          <motion.div
            key={r.id}
            onHoverStart={() => setHovered(r.id)}
            onHoverEnd={() => setHovered(null)}
            whileHover={{ scale: 1.02 }}
            className={`p-3 rounded-xl border transition-colors cursor-default ${
              hovered === r.id ? 'border-pm-purple/40 bg-pm-purple/5' : 'border-pm-border/20 bg-black/10'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-xs font-mono font-bold text-${r.original.color}`}>
                {r.original.dir} {r.original.side}
              </span>
              <ArrowRight className="w-3 h-3 text-pm-purple" />
              <span className={`text-xs font-mono font-bold text-${r.mirror.color}`}>
                {r.mirror.dir} {r.mirror.side}
              </span>
            </div>
            <AnimatePresence>
              {hovered === r.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="text-[10px] font-mono text-gray-400 mt-1"
                >
                  {r.original.dir} {r.original.side} @${fmt(r.example.p)} ≡ {r.mirror.dir} {r.mirror.side} @${fmt(r.example.mp)}
                  <span className="text-pm-purple ml-1">({fmt(r.example.p)} + {fmt(r.example.mp)} = 1)</span>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Export ─────────────────────────────────────────────
export default function MirrorExplainer() {
  const [activeTab, setActiveTab] = useState(0)

  const tabs = [
    { label: '价格跷跷板', icon: Scale, component: PriceSeesaw },
    { label: '下单看镜像', icon: MousePointer, component: OrderMirrorDemo },
    { label: '为什么等于$1', icon: Lightbulb, component: WhyItWorks },
    { label: '速查表', icon: Eye, component: Cheatsheet },
  ]

  const ActiveComponent = tabs[activeTab].component

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card rounded-2xl p-6 mb-6 border border-pm-purple/20"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-pm-purple/10 flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-pm-purple" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-white">镜像原理深度解析</h3>
          <p className="text-xs text-gray-500">理解这一点，就理解了 Polymarket 订单簿的全部</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="flex gap-1 mb-6 p-1 bg-black/20 rounded-xl">
        {tabs.map((tab, i) => {
          const Icon = tab.icon
          return (
            <button
              key={i}
              onClick={() => setActiveTab(i)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                activeTab === i
                  ? 'bg-pm-purple/20 text-pm-purple border border-pm-purple/30'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/[0.03]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          )
        })}
      </div>

      {/* Active tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <ActiveComponent />
        </motion.div>
      </AnimatePresence>

      {/* Bottom formula */}
      <div className="mt-6 pt-4 border-t border-pm-border/20 text-center">
        <code className="text-xs font-mono text-gray-400">
          对于任意订单: <span className="text-pm-yes">P(YES)</span> + <span className="text-pm-no">P(NO)</span> = <span className="text-white font-bold">$1.00</span>
          {' '}→ 两个订单簿本质是同一组订单的两种视角
        </code>
      </div>
    </motion.div>
  )
}
