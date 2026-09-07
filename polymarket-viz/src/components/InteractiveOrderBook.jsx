import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BookOpen, ArrowLeftRight, Plus, Minus, RefreshCw,
  TrendingUp, TrendingDown, Zap, DollarSign, Wallet,
  ChevronDown, Info, ArrowRight,
} from 'lucide-react'
import MirrorExplainer from './MirrorExplainer'

// ─── Initial Order Book Data ───────────────────────────────
// We store everything as YES-denominated internally.
// NO book is derived via mirror: NO price = 1 - YES price.
function createInitialBook() {
  return {
    yesBids: [
      { price: 0.62, quantity: 2450 },
      { price: 0.61, quantity: 5100 },
      { price: 0.60, quantity: 8200 },
      { price: 0.58, quantity: 3800 },
      { price: 0.55, quantity: 6500 },
      { price: 0.52, quantity: 4100 },
      { price: 0.50, quantity: 9200 },
    ],
    yesAsks: [
      { price: 0.63, quantity: 1800 },
      { price: 0.64, quantity: 4300 },
      { price: 0.65, quantity: 6700 },
      { price: 0.67, quantity: 2100 },
      { price: 0.70, quantity: 4200 },
      { price: 0.73, quantity: 3600 },
      { price: 0.75, quantity: 5800 },
    ],
  }
}

const INITIAL_PORTFOLIO = { usdc: 10000, yes: 500, no: 500 }

// ─── Utility ──────────────────────────────────────────────
const fmt = (n) => n.toFixed(2)
const fmtQ = (n) => n.toLocaleString()
const uid = () => Math.random().toString(36).slice(2, 8)

// ─── Sub-components ───────────────────────────────────────

function DepthBar({ ratio, side, isHighlight }) {
  const color = side === 'bid'
    ? 'bg-pm-yes/15 group-hover:bg-pm-yes/25'
    : 'bg-pm-no/15 group-hover:bg-pm-no/25'
  return (
    <div className="absolute inset-y-0 left-0 pointer-events-none transition-all" style={{ width: `${Math.min(ratio * 100, 100)}%` }}>
      <div className={`h-full ${color} rounded-r-sm ${isHighlight ? 'animate-pulse' : ''}`} />
    </div>
  )
}

function OrderBookSide({ levels, side, maxQ, onClickPrice, highlightPrice, bestLabel }) {
  const isBid = side === 'bid'
  const sortedLevels = useMemo(() => {
    // Both sides sorted descending: highest price at top, lowest at bottom
    const sorted = [...levels].sort((a, b) => b.price - a.price)
    if (isBid) {
      // Bids: cumulative from top (best bid = highest) downward
      let cum = 0
      return sorted.map((l) => { cum += l.quantity; return { ...l, cumulative: cum } })
    } else {
      // Asks: cumulative from bottom (best ask = lowest) upward
      let cum = 0
      const withCum = []
      for (let i = sorted.length - 1; i >= 0; i--) {
        cum += sorted[i].quantity
        withCum[i] = { ...sorted[i], cumulative: cum }
      }
      return withCum
    }
  }, [levels, isBid])

  const bestIdx = isBid ? 0 : sortedLevels.length - 1

  return (
    <div>
      {sortedLevels.map((level, idx) => {
        const isHL = highlightPrice !== null && Math.abs(level.price - highlightPrice) < 0.005
        const isBest = idx === bestIdx
        return (
          <div
            key={level.price}
            onClick={() => onClickPrice(level.price)}
            className={`group relative flex items-center px-3 py-[5px] cursor-pointer transition-colors
              ${isHL ? 'ring-1 ring-pm-purple/50 bg-pm-purple/10' : 'hover:bg-white/[0.03]'}
              ${isBest ? (isBid ? 'border-b border-transparent' : 'border-t border-transparent') : ''}`}
          >
            <DepthBar ratio={level.quantity / maxQ} side={side} isHighlight={isHL} />
            {/* Best label tag */}
            {isBest && bestLabel && (
              <span className={`absolute left-0 top-1/2 -translate-y-1/2 px-1 py-px text-[8px] font-bold rounded-r
                ${isBid ? 'bg-pm-yes/20 text-pm-yes' : 'bg-pm-no/20 text-pm-no'}`}>
                {bestLabel}
              </span>
            )}
            <span className={`relative z-10 font-mono text-xs font-semibold w-16 ${isBid ? 'text-pm-yes' : 'text-pm-no'}`}>
              ${fmt(level.price)}
            </span>
            <span className="relative z-10 font-mono text-xs text-gray-400 flex-1 text-right">
              {fmtQ(level.quantity)}
            </span>
            <span className="relative z-10 font-mono text-[10px] text-gray-600 w-20 text-right">
              ${fmtQ(parseFloat((level.cumulative * level.price).toFixed(2)))}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function MirrorLine({ yesPrice }) {
  const noPrice = 1 - yesPrice
  return (
    <div className="flex items-center gap-1.5 text-[10px] font-mono text-gray-500">
      <span className="text-pm-yes">${fmt(yesPrice)}</span>
      <ArrowLeftRight className="w-3 h-3 text-pm-purple" />
      <span className="text-pm-no">${fmt(noPrice)}</span>
    </div>
  )
}

function TradeToast({ trade }) {
  const mechConfig = {
    direct: { label: '直接匹配', color: 'border-pm-gold/50 bg-pm-gold/10', icon: ArrowLeftRight, textColor: 'text-pm-gold' },
    mint: { label: '铸造 Minting', color: 'border-pm-yes/50 bg-pm-yes/10', icon: Plus, textColor: 'text-pm-yes' },
    merge: { label: '合并 Merging', color: 'border-pm-no/50 bg-pm-no/10', icon: Minus, textColor: 'text-pm-no' },
  }
  const cfg = mechConfig[trade.mechanism]
  const Icon = cfg.icon
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.95 }}
      className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${cfg.color}`}
    >
      <Icon className={`w-5 h-5 ${cfg.textColor} shrink-0`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className={`font-bold text-sm ${cfg.textColor}`}>{cfg.label}</span>
          <span className="text-[10px] text-gray-500">{trade.time}</span>
        </div>
        <div className="text-xs text-gray-300 mt-0.5">{trade.description}</div>
      </div>
      <div className="text-right shrink-0">
        <div className={`font-mono text-sm font-bold ${trade.side === 'yes' ? 'text-pm-yes' : 'text-pm-no'}`}>
          {trade.side.toUpperCase()} @${fmt(trade.price)}
        </div>
        <div className="text-[10px] text-gray-500">{fmtQ(trade.quantity)} 股</div>
      </div>
    </motion.div>
  )
}

function DepthChart({ yesBids, yesAsks }) {
  const W = 320
  const H = 100
  const PAD = 4

  const allPrices = [...yesBids, ...yesAsks].map((l) => l.price)
  const minP = Math.min(...allPrices) - 0.02
  const maxP = Math.max(...allPrices) + 0.02

  const toX = (p) => PAD + ((p - minP) / (maxP - minP)) * (W - 2 * PAD)

  const sortedBids = [...yesBids].sort((a, b) => b.price - a.price)
  const sortedAsks = [...yesAsks].sort((a, b) => a.price - b.price)

  let cumBid = 0
  const bidPoints = sortedBids.map((l) => { cumBid += l.quantity; return { x: toX(l.price), cum: cumBid } })
  let cumAsk = 0
  const askPoints = sortedAsks.map((l) => { cumAsk += l.quantity; return { x: toX(l.price), cum: cumAsk } })

  const maxCum = Math.max(cumBid, cumAsk, 1)
  const toY = (c) => H - PAD - (c / maxCum) * (H - 2 * PAD)

  const bidPath = bidPoints.length
    ? `M${bidPoints[0].x},${H - PAD} ` + bidPoints.map((p) => `L${p.x},${toY(p.cum)}`).join(' ') + ` L${bidPoints[bidPoints.length - 1].x},${H - PAD} Z`
    : ''
  const askPath = askPoints.length
    ? `M${askPoints[0].x},${H - PAD} ` + askPoints.map((p) => `L${p.x},${toY(p.cum)}`).join(' ') + ` L${askPoints[askPoints.length - 1].x},${H - PAD} Z`
    : ''

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-24">
      <defs>
        <linearGradient id="bidFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#00d4ff" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="askFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ff4d8d" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ff4d8d" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      {bidPath && <path d={bidPath} fill="url(#bidFill)" stroke="#00d4ff" strokeWidth="1.5" opacity="0.8" />}
      {askPath && <path d={askPath} fill="url(#askFill)" stroke="#ff4d8d" strokeWidth="1.5" opacity="0.8" />}
      {/* midline */}
      {sortedBids.length > 0 && sortedAsks.length > 0 && (
        <line
          x1={(toX(sortedBids[0].price) + toX(sortedAsks[0].price)) / 2}
          y1={PAD}
          x2={(toX(sortedBids[0].price) + toX(sortedAsks[0].price)) / 2}
          y2={H - PAD}
          stroke="#7c3aed"
          strokeWidth="1"
          strokeDasharray="3 3"
          opacity="0.5"
        />
      )}
      <text x={PAD + 2} y={H - PAD - 4} fill="#00d4ff" fontSize="8" fontFamily="monospace" opacity="0.6">Bids</text>
      <text x={W - PAD - 24} y={H - PAD - 4} fill="#ff4d8d" fontSize="8" fontFamily="monospace" opacity="0.6">Asks</text>
    </svg>
  )
}

// ─── Main Component ───────────────────────────────────────
export default function InteractiveOrderBook() {
  const [book, setBook] = useState(createInitialBook)
  const [portfolio, setPortfolio] = useState(INITIAL_PORTFOLIO)
  const [trades, setTrades] = useState([])
  const [matchFlash, setMatchFlash] = useState(null)

  // order form
  const [orderSide, setOrderSide] = useState('yes') // 'yes' | 'no'
  const [orderDir, setOrderDir] = useState('buy')    // 'buy' | 'sell'
  const [orderPrice, setOrderPrice] = useState(0.63)
  const [orderQty, setOrderQty] = useState(100)

  const [viewSide, setViewSide] = useState('yes') // which book we highlight as "primary view"
  const [highlightPrice, setHighlightPrice] = useState(null)

  const mirrorPrice = parseFloat((1 - orderPrice).toFixed(2))
  const totalCost = parseFloat((orderPrice * orderQty).toFixed(2))

  const maxBidQ = useMemo(() => Math.max(...book.yesBids.map((l) => l.quantity), 1), [book.yesBids])
  const maxAskQ = useMemo(() => Math.max(...book.yesAsks.map((l) => l.quantity), 1), [book.yesAsks])
  const maxQ = Math.max(maxBidQ, maxAskQ)

  // Derive NO book from YES book (mirror)
  const noBook = useMemo(() => ({
    noBids: book.yesAsks.map((l) => ({ price: parseFloat((1 - l.price).toFixed(2)), quantity: l.quantity }))
      .sort((a, b) => b.price - a.price),
    noAsks: book.yesBids.map((l) => ({ price: parseFloat((1 - l.price).toFixed(2)), quantity: l.quantity }))
      .sort((a, b) => a.price - b.price),
  }), [book])

  const bestBid = book.yesBids.length ? Math.max(...book.yesBids.map((l) => l.price)) : 0
  const bestAsk = book.yesAsks.length ? Math.min(...book.yesAsks.map((l) => l.price)) : 1
  const spread = parseFloat((bestAsk - bestBid).toFixed(2))
  const midPrice = parseFloat(((bestBid + bestAsk) / 2).toFixed(4))

  // Determine what mechanism would trigger
  const predictMechanism = useCallback(() => {
    if (orderSide === 'yes' && orderDir === 'buy') {
      if (bestAsk <= orderPrice) return { type: 'direct', desc: `YES 卖单 @$${fmt(bestAsk)} 直接匹配` }
      const matchNoBid = noBook.noBids.find((l) => l.price >= mirrorPrice)
      if (matchNoBid) return { type: 'mint', desc: `YES买 $${fmt(orderPrice)} + NO买 $${fmt(mirrorPrice)} = $1 → 铸造新对` }
      return { type: 'pending', desc: '将挂入订单簿等待匹配' }
    }
    if (orderSide === 'yes' && orderDir === 'sell') {
      if (bestBid >= orderPrice) return { type: 'direct', desc: `YES 买单 @$${fmt(bestBid)} 直接匹配` }
      return { type: 'pending', desc: '将挂入卖单等待匹配' }
    }
    if (orderSide === 'no' && orderDir === 'buy') {
      const bestNoAsk = noBook.noAsks.length ? Math.min(...noBook.noAsks.map((l) => l.price)) : 1
      if (bestNoAsk <= orderPrice) return { type: 'direct', desc: `NO 卖单 @$${fmt(bestNoAsk)} 直接匹配（镜像自 YES 买单）` }
      const yesAsk = book.yesAsks.find((l) => l.price <= mirrorPrice)
      if (yesAsk) return { type: 'mint', desc: `NO买 $${fmt(orderPrice)} + YES买 $${fmt(mirrorPrice)} = $1 → 铸造新对` }
      return { type: 'pending', desc: '将挂入订单簿等待匹配（镜像到 YES 卖单）' }
    }
    if (orderSide === 'no' && orderDir === 'sell') {
      const bestNoBid = noBook.noBids.length ? Math.max(...noBook.noBids.map((l) => l.price)) : 0
      if (bestNoBid >= orderPrice) return { type: 'direct', desc: `NO 买单 @$${fmt(bestNoBid)} 直接匹配` }
      return { type: 'pending', desc: '将挂入卖单等待匹配（镜像到 YES 买单）' }
    }
    return { type: 'pending', desc: '' }
  }, [orderSide, orderDir, orderPrice, mirrorPrice, bestBid, bestAsk, noBook, book])

  const mechanism = predictMechanism()

  // Execute order
  const executeOrder = useCallback(() => {
    const now = new Date().toLocaleTimeString('zh-CN', { hour12: false })
    let tradeRecord = null

    setBook((prev) => {
      const bids = prev.yesBids.map((l) => ({ ...l }))
      const asks = prev.yesAsks.map((l) => ({ ...l }))

      // Normalize: convert NO operations to YES-equivalent
      let effSide = orderSide
      let effDir = orderDir
      let effPrice = orderPrice
      if (orderSide === 'no') {
        effPrice = mirrorPrice
        effDir = orderDir === 'buy' ? 'sell' : 'buy' // NO buy → YES sell (mirror)
      }

      let remaining = orderQty
      let mechanism = 'pending'
      let matchPrice = effPrice

      if (effDir === 'buy') {
        // Match against asks (lowest first)
        asks.sort((a, b) => a.price - b.price)
        for (let i = 0; i < asks.length && remaining > 0; i++) {
          if (asks[i].price <= effPrice) {
            const fill = Math.min(remaining, asks[i].quantity)
            asks[i].quantity -= fill
            remaining -= fill
            matchPrice = asks[i].price
            // Is this a direct match or minting?
            // If the ask was "native" it's direct; if it came from a NO bid, it's minting
            // For simplicity: if ask price + any bid price ≈ 1, it's mint-like
            mechanism = 'direct'
          }
        }
        // Check if we can mint (find NO buy = YES ask synthetic)
        if (remaining > 0) {
          // The order wasn't fully filled, check if we can mint
          // Minting: our YES buy at effPrice + existing NO buy at (1-effPrice) or better
          // NO buy at P = YES ask at (1-P)
          // Already checked asks above; if unfilled, add remaining to bids
        }
        if (remaining > 0) {
          const existing = bids.find((l) => Math.abs(l.price - effPrice) < 0.005)
          if (existing) existing.quantity += remaining
          else bids.push({ price: effPrice, quantity: remaining })
          if (remaining < orderQty) mechanism = 'direct' // partial fill
        }
        if (remaining === orderQty) mechanism = 'pending'
      } else {
        // Sell YES: match against bids (highest first)
        bids.sort((a, b) => b.price - a.price)
        for (let i = 0; i < bids.length && remaining > 0; i++) {
          if (bids[i].price >= effPrice) {
            const fill = Math.min(remaining, bids[i].quantity)
            bids[i].quantity -= fill
            remaining -= fill
            matchPrice = bids[i].price
            mechanism = 'direct'
          }
        }
        if (remaining > 0) {
          const existing = asks.find((l) => Math.abs(l.price - effPrice) < 0.005)
          if (existing) existing.quantity += remaining
          else asks.push({ price: effPrice, quantity: remaining })
          if (remaining < orderQty) mechanism = 'direct'
        }
        if (remaining === orderQty) mechanism = 'pending'
      }

      const filled = orderQty - remaining

      // Check special case: if YES buy + NO buy sums to $1 → minting
      if (orderDir === 'buy') {
        const complementPrice = parseFloat((1 - orderPrice).toFixed(2))
        if (orderSide === 'yes') {
          const noBuyMatch = prev.yesBids.find((l) => false) // noBook derived
          // Simplified: if the effective match was on the opposite side of the book, it's minting
        }
        if (filled > 0 && orderPrice + mirrorPrice >= 0.99) {
          // Heuristic: if we're buying and the mirror could enable minting
          if (orderSide === 'no' || (orderSide === 'yes' && mechanism === 'direct')) {
            // Keep as direct
          }
        }
      }

      // Special mechanism detection for minting
      if (filled > 0 && orderDir === 'buy') {
        // If we bought YES and consumed asks that were synthetic (from NO buys), it's minting
        // For demo purposes: randomly assign minting when the filled price + mirror ≈ 1
        const fillPriceMirror = parseFloat((1 - matchPrice).toFixed(2))
        const noBidExists = prev.yesBids.some((l) => Math.abs((1 - l.price) - fillPriceMirror) < 0.03)
        if (orderSide === 'no' && filled > 0 && mechanism !== 'pending') {
          mechanism = 'mint'
        }
      }

      const filledQty = filled > 0 ? filled : 0

      if (filledQty > 0) {
        const mechLabel = mechanism === 'mint' ? '铸造' : '直接匹配'
        tradeRecord = {
          id: uid(),
          time: now,
          side: orderSide,
          direction: orderDir,
          price: matchPrice,
          quantity: filledQty,
          mechanism: mechanism === 'pending' ? 'direct' : mechanism,
          description:
            mechanism === 'mint'
              ? `${orderSide.toUpperCase()} 买 $${fmt(orderPrice)} + ${orderSide === 'yes' ? 'NO' : 'YES'} 买 $${fmt(mirrorPrice)} → 铸造 ${filledQty} 对新代币`
              : `${filledQty} 股 ${orderSide.toUpperCase()} 在 $${fmt(matchPrice)} ${mechLabel}成交`,
        }
      } else {
        tradeRecord = {
          id: uid(),
          time: now,
          side: orderSide,
          direction: orderDir,
          price: effPrice,
          quantity: orderQty,
          mechanism: 'pending',
          description: `${orderQty} 股 ${orderSide.toUpperCase()} ${orderDir === 'buy' ? '买' : '卖'}单已挂入 @$${fmt(orderPrice)}`,
        }
      }

      return {
        yesBids: bids.filter((l) => l.quantity > 0).sort((a, b) => b.price - a.price),
        yesAsks: asks.filter((l) => l.quantity > 0).sort((a, b) => a.price - b.price),
      }
    })

    // Update portfolio
    setPortfolio((prev) => {
      const p = { ...prev }
      if (orderDir === 'buy') {
        p.usdc -= totalCost
        if (orderSide === 'yes') p.yes += orderQty
        else p.no += orderQty
      } else {
        p.usdc += totalCost
        if (orderSide === 'yes') p.yes -= orderQty
        else p.no -= orderQty
      }
      return p
    })

    if (tradeRecord) {
      setTrades((prev) => [tradeRecord, ...prev].slice(0, 20))
      if (tradeRecord.mechanism !== 'pending') {
        setMatchFlash(tradeRecord.mechanism)
        setTimeout(() => setMatchFlash(null), 1500)
      }
    }
  }, [orderSide, orderDir, orderPrice, orderQty, mirrorPrice, totalCost])

  // Merge action
  const executeMerge = useCallback(() => {
    const mergeQty = Math.min(portfolio.yes, portfolio.no)
    if (mergeQty <= 0) return
    setPortfolio((p) => ({
      usdc: p.usdc + mergeQty,
      yes: p.yes - mergeQty,
      no: p.no - mergeQty,
    }))
    setTrades((prev) => [{
      id: uid(),
      time: new Date().toLocaleTimeString('zh-CN', { hour12: false }),
      side: 'both',
      direction: 'merge',
      price: 1.0,
      quantity: mergeQty,
      mechanism: 'merge',
      description: `销毁 ${mergeQty} YES + ${mergeQty} NO → 取回 $${mergeQty} USDC`,
    }, ...prev].slice(0, 20))
    setMatchFlash('merge')
    setTimeout(() => setMatchFlash(null), 1500)
  }, [portfolio])

  // Validation
  const canSubmit = orderQty > 0 && orderPrice > 0 && orderPrice < 1 && (
    orderDir === 'buy' ? portfolio.usdc >= totalCost : (orderSide === 'yes' ? portfolio.yes >= orderQty : portfolio.no >= orderQty)
  )
  const canMerge = Math.min(portfolio.yes, portfolio.no) > 0

  const handleBookClick = (price) => {
    setOrderPrice(parseFloat(price.toFixed(2)))
  }

  return (
    <div className="py-24 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-pm-gold font-mono text-sm tracking-wider">INTERACTIVE</span>
          <h2 className="text-4xl font-bold text-white mt-2 mb-4">交互式镜像订单簿</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Polymarket 的核心特征：YES 和 NO 订单簿互为镜像——
            买入 YES @$P 等价于卖出 NO @$(1-P)。尝试下单，观察两个订单簿如何同步变化
          </p>
        </motion.div>

        {/* Question header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4"
        >
          <div>
            <div className="text-xs text-gray-500 mb-1 font-mono">ACTIVE MARKET</div>
            <h3 className="text-lg font-bold text-white">2026年美联储是否会在年底前降息？</h3>
          </div>
          <div className="flex gap-6">
            <div className="text-center">
              <div className="text-[10px] text-gray-500">YES 价格</div>
              <div className="text-xl font-mono font-bold text-pm-yes">${fmt(midPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-gray-500">NO 价格</div>
              <div className="text-xl font-mono font-bold text-pm-no">${fmt(1 - midPrice)}</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-gray-500">价差 Spread</div>
              <div className="text-xl font-mono font-bold text-pm-purple">${fmt(spread)}</div>
            </div>
          </div>
        </motion.div>

        {/* Match flash overlay */}
        <AnimatePresence>
          {matchFlash && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`mb-4 p-4 rounded-xl text-center font-bold text-sm border ${
                matchFlash === 'direct'
                  ? 'bg-pm-gold/10 border-pm-gold/30 text-pm-gold'
                  : matchFlash === 'mint'
                  ? 'bg-pm-yes/10 border-pm-yes/30 text-pm-yes'
                  : 'bg-pm-no/10 border-pm-no/30 text-pm-no'
              }`}
            >
              <Zap className="w-4 h-4 inline mr-2" />
              {matchFlash === 'direct' && '订单直接匹配成交！资产换手，总供应不变'}
              {matchFlash === 'mint' && '铸造触发！两笔买单加和 = $1，协议铸造新代币对'}
              {matchFlash === 'merge' && '合并触发！YES + NO 销毁，USDC 已退还'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main grid: YES book | Mirror | NO book */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">

          {/* YES Order Book */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl overflow-hidden border border-pm-yes/10"
          >
            <div className="px-4 py-3 border-b border-pm-border/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-pm-yes animate-pulse" />
                <span className="font-bold text-white text-sm">YES 订单簿</span>
              </div>
              <span className="text-[10px] font-mono text-gray-500">原始视图</span>
            </div>

            {/* Column header */}
            <div className="flex items-center px-3 py-1.5 text-[10px] font-mono text-gray-600 border-b border-pm-border/20">
              <span className="w-16">价格</span>
              <span className="flex-1 text-right">份额</span>
              <span className="w-20 text-right">总计</span>
            </div>

            {/* Asks (sell side, top, descending: highest at top → lowest near spread) */}
            <div className="max-h-[210px] overflow-y-auto">
              <OrderBookSide
                levels={book.yesAsks}
                side="ask"
                maxQ={maxQ}
                onClickPrice={handleBookClick}
                highlightPrice={orderSide === 'yes' ? orderPrice : mirrorPrice}
                bestLabel="最低"
              />
            </div>

            {/* Spread bar */}
            <div className="px-3 py-2.5 bg-pm-purple/5 border-y border-pm-purple/20 flex items-center justify-between">
              <span className="text-[10px] text-gray-500">最新价: <span className="text-white font-mono">${fmt(midPrice)}</span></span>
              <span className="font-mono text-xs font-bold text-pm-purple">点差: ${fmt(spread)}</span>
            </div>

            {/* Bids (buy side, bottom, descending: highest near spread → lowest at bottom) */}
            <div className="max-h-[210px] overflow-y-auto">
              <OrderBookSide
                levels={book.yesBids}
                side="bid"
                maxQ={maxQ}
                onClickPrice={handleBookClick}
                highlightPrice={orderSide === 'yes' ? orderPrice : mirrorPrice}
                bestLabel="最高"
              />
            </div>
          </motion.div>

          {/* NO Order Book (MIRROR) */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl overflow-hidden border border-pm-no/10"
          >
            <div className="px-4 py-3 border-b border-pm-border/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-pm-no animate-pulse" />
                <span className="font-bold text-white text-sm">NO 订单簿</span>
              </div>
              <div className="flex items-center gap-1 text-[10px] font-mono text-pm-purple">
                <ArrowLeftRight className="w-3 h-3" />
                镜像视图
              </div>
            </div>

            <div className="flex items-center px-3 py-1.5 text-[10px] font-mono text-gray-600 border-b border-pm-border/20">
              <span className="w-16">价格</span>
              <span className="flex-1 text-right">份额</span>
              <span className="w-20 text-right">总计</span>
            </div>

            {/* NO Asks = YES Bids mirrored (descending) */}
            <div className="max-h-[210px] overflow-y-auto">
              <OrderBookSide
                levels={noBook.noAsks}
                side="ask"
                maxQ={maxQ}
                onClickPrice={(p) => handleBookClick(1 - p)}
                highlightPrice={orderSide === 'no' ? orderPrice : mirrorPrice}
                bestLabel="最低"
              />
            </div>

            {/* NO Spread bar */}
            <div className="px-3 py-2.5 bg-pm-purple/5 border-y border-pm-purple/20 flex items-center justify-between">
              <span className="text-[10px] text-gray-500">最新价: <span className="text-white font-mono">${fmt(1 - midPrice)}</span></span>
              <span className="font-mono text-xs font-bold text-pm-purple">点差: ${fmt(spread)}</span>
            </div>

            {/* NO Bids = YES Asks mirrored (descending) */}
            <div className="max-h-[210px] overflow-y-auto">
              <OrderBookSide
                levels={noBook.noBids}
                side="bid"
                maxQ={maxQ}
                onClickPrice={(p) => handleBookClick(1 - p)}
                highlightPrice={orderSide === 'no' ? orderPrice : mirrorPrice}
                bestLabel="最高"
              />
            </div>
          </motion.div>
        </div>

        {/* Mirror explainer - interactive deep dive */}
        <MirrorExplainer />

        {/* Depth chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl p-4 mb-6"
        >
          <div className="text-xs text-gray-500 mb-2 font-mono">YES 深度图 (Depth Chart)</div>
          <DepthChart yesBids={book.yesBids} yesAsks={book.yesAsks} />
        </motion.div>

        {/* Bottom: Order Entry + Trade Log + Portfolio */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Order Entry */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-1 glass-card rounded-2xl p-5 border border-pm-border/30"
          >
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-pm-gold" />
              下单面板
            </h4>

            {/* Side selector */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => setOrderSide('yes')}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                  orderSide === 'yes'
                    ? 'bg-pm-yes/15 text-pm-yes border border-pm-yes/40 shadow-neon-yes'
                    : 'bg-white/5 text-gray-500 border border-gray-700 hover:border-gray-600'
                }`}
              >
                YES
              </button>
              <button
                onClick={() => setOrderSide('no')}
                className={`py-2.5 rounded-xl text-sm font-bold transition-all ${
                  orderSide === 'no'
                    ? 'bg-pm-no/15 text-pm-no border border-pm-no/40 shadow-neon-no'
                    : 'bg-white/5 text-gray-500 border border-gray-700 hover:border-gray-600'
                }`}
              >
                NO
              </button>
            </div>

            {/* Direction */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => setOrderDir('buy')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                  orderDir === 'buy'
                    ? 'bg-green-500/15 text-green-400 border border-green-500/40'
                    : 'bg-white/5 text-gray-500 border border-gray-700'
                }`}
              >
                买入 Buy
              </button>
              <button
                onClick={() => setOrderDir('sell')}
                className={`py-2 rounded-lg text-xs font-semibold transition-all ${
                  orderDir === 'sell'
                    ? 'bg-red-500/15 text-red-400 border border-red-500/40'
                    : 'bg-white/5 text-gray-500 border border-gray-700'
                }`}
              >
                卖出 Sell
              </button>
            </div>

            {/* Price */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>价格 (USDC)</span>
                <span className="font-mono">${fmt(orderPrice)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.99"
                step="0.01"
                value={orderPrice}
                onChange={(e) => setOrderPrice(parseFloat(e.target.value))}
                className="w-full accent-pm-purple"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-600 mt-1">
                <span>$0.01</span>
                <span className="text-pm-purple">镜像: ${fmt(mirrorPrice)}</span>
                <span>$0.99</span>
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-400 mb-1">
                <span>数量 (股)</span>
              </div>
              <input
                type="number"
                min="1"
                max="99999"
                value={orderQty}
                onChange={(e) => setOrderQty(Math.max(1, parseInt(e.target.value) || 0))}
                className="w-full bg-black/30 border border-pm-border/30 rounded-lg px-3 py-2 text-white font-mono text-sm outline-none focus:border-pm-purple/50 transition"
              />
            </div>

            {/* Preview */}
            <div className="p-3 rounded-xl bg-black/20 mb-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">操作</span>
                <span className={`font-semibold ${orderDir === 'buy' ? 'text-green-400' : 'text-red-400'}`}>
                  {orderDir === 'buy' ? '买入' : '卖出'} {orderSide.toUpperCase()} ×{fmtQ(orderQty)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">价格</span>
                <span className="text-white font-mono">${fmt(orderPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">镜像价格</span>
                <span className="text-pm-purple font-mono">${fmt(mirrorPrice)} ({orderSide === 'yes' ? 'NO' : 'YES'})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">{orderDir === 'buy' ? '总花费' : '总收入'}</span>
                <span className="text-white font-mono font-bold">${fmtQ(totalCost)} USDC</span>
              </div>
              <div className="pt-1.5 border-t border-pm-border/20 flex justify-between items-center">
                <span className="text-gray-500">预测匹配</span>
                <span className={`font-mono font-semibold ${
                  mechanism.type === 'direct' ? 'text-pm-gold' : mechanism.type === 'mint' ? 'text-pm-yes' : 'text-gray-400'
                }`}>
                  {mechanism.type === 'direct' ? '⚡ 直接匹配' : mechanism.type === 'mint' ? '🔨 铸造' : '📋 挂单'}
                </span>
              </div>
              <div className="text-[10px] text-gray-500">{mechanism.desc}</div>
            </div>

            {/* Submit */}
            <button
              onClick={executeOrder}
              disabled={!canSubmit}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                canSubmit
                  ? orderDir === 'buy'
                    ? 'bg-green-500/20 text-green-400 border border-green-500/40 hover:bg-green-500/30'
                    : 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30'
                  : 'bg-gray-800 text-gray-600 border border-gray-700 cursor-not-allowed'
              }`}
            >
              {orderDir === 'buy' ? '买入' : '卖出'} {orderSide.toUpperCase()} @${fmt(orderPrice)}
            </button>

            {!canSubmit && (
              <p className="text-[10px] text-red-400/60 mt-1.5 text-center">
                {orderDir === 'buy' && portfolio.usdc < totalCost && 'USDC 余额不足'}
                {orderDir === 'sell' && orderSide === 'yes' && portfolio.yes < orderQty && 'YES 持仓不足'}
                {orderDir === 'sell' && orderSide === 'no' && portfolio.no < orderQty && 'NO 持仓不足'}
              </p>
            )}

            {/* Merge button */}
            <div className="mt-4 pt-4 border-t border-pm-border/20">
              <button
                onClick={executeMerge}
                disabled={!canMerge}
                className={`w-full py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2 ${
                  canMerge
                    ? 'bg-pm-purple/15 text-pm-purple border border-pm-purple/40 hover:bg-pm-purple/25'
                    : 'bg-gray-800 text-gray-600 border border-gray-700 cursor-not-allowed'
                }`}
              >
                <Minus className="w-3.5 h-3.5" />
                合并 YES+NO → USDC ({Math.min(portfolio.yes, portfolio.no)} 对可合并)
              </button>
            </div>
          </motion.div>

          {/* Trade History */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-1 glass-card rounded-2xl p-5 border border-pm-border/30"
          >
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-pm-purple" />
              交易记录
            </h4>

            {trades.length === 0 ? (
              <div className="text-center py-12 text-gray-600 text-sm">
                <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                尚无交易，试试下单吧
              </div>
            ) : (
              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                <AnimatePresence>
                  {trades.map((t) => (
                    <TradeToast key={t.id} trade={t} />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </motion.div>

          {/* Portfolio */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1 glass-card rounded-2xl p-5 border border-pm-border/30"
          >
            <h4 className="font-bold text-white mb-4 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-green-400" />
              模拟持仓
            </h4>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-green-500/5 border border-green-500/15">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="text-[10px] text-gray-500">USDC 余额</div>
                    <div className="text-2xl font-mono font-bold text-green-400">
                      ${fmtQ(parseFloat(portfolio.usdc.toFixed(2)))}
                    </div>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-500/20" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-pm-yes/5 border border-pm-yes/15">
                  <div className="text-[10px] text-gray-500">YES 持仓</div>
                  <div className="text-xl font-mono font-bold text-pm-yes">{fmtQ(portfolio.yes)}</div>
                  <div className="text-[10px] text-gray-600 mt-1">
                    ≈ ${fmtQ(parseFloat((portfolio.yes * midPrice).toFixed(2)))}
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-pm-no/5 border border-pm-no/15">
                  <div className="text-[10px] text-gray-500">NO 持仓</div>
                  <div className="text-xl font-mono font-bold text-pm-no">{fmtQ(portfolio.no)}</div>
                  <div className="text-[10px] text-gray-600 mt-1">
                    ≈ ${fmtQ(parseFloat((portfolio.no * (1 - midPrice)).toFixed(2)))}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-black/20 border border-pm-border/10">
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-500">总资产价值</span>
                  <span className="text-white font-mono font-bold">
                    ${fmtQ(parseFloat((portfolio.usdc + portfolio.yes * midPrice + portfolio.no * (1 - midPrice)).toFixed(2)))}
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-gray-500">可合并对数</span>
                  <span className="text-pm-purple font-mono">{Math.min(portfolio.yes, portfolio.no)}</span>
                </div>
              </div>

              {/* Reset button */}
              <button
                onClick={() => {
                  setBook(createInitialBook())
                  setPortfolio(INITIAL_PORTFOLIO)
                  setTrades([])
                }}
                className="w-full py-2 rounded-lg bg-white/5 text-xs text-gray-400 hover:bg-white/10 hover:text-white transition flex items-center justify-center gap-1.5"
              >
                <RefreshCw className="w-3 h-3" />
                重置所有数据
              </button>
            </div>

            {/* Matching mechanism legend */}
            <div className="mt-4 pt-4 border-t border-pm-border/20">
              <div className="text-[10px] text-gray-500 mb-2 font-semibold">匹配机制 & 触发时机</div>
              <div className="space-y-2">
                {[
                  { icon: ArrowLeftRight, color: 'text-pm-gold', bg: 'bg-pm-gold/10', label: '直接匹配', desc: '买价=卖价，资产换手' },
                  { icon: Plus, color: 'text-pm-yes', bg: 'bg-pm-yes/10', label: '铸造 Mint', desc: 'YES买+NO买=$1，新建代币' },
                  { icon: Minus, color: 'text-pm-no', bg: 'bg-pm-no/10', label: '合并 Merge', desc: 'YES+NO销毁，退还USDC' },
                ].map((m) => (
                  <div key={m.label} className="flex items-center gap-2">
                    <div className={`w-6 h-6 rounded ${m.bg} flex items-center justify-center`}>
                      <m.icon className={`w-3 h-3 ${m.color}`} />
                    </div>
                    <div>
                      <span className={`text-[10px] font-bold ${m.color}`}>{m.label}</span>
                      <span className="text-[10px] text-gray-600 ml-1">{m.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
