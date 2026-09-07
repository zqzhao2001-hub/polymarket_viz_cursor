import React from 'react'
import { motion } from 'framer-motion'
import { Layers, TrendingUp, Shield } from 'lucide-react'

function FloatingParticle({ delay, x, size }) {
  return (
    <motion.div
      className="absolute rounded-full"
      style={{
        width: size,
        height: size,
        left: `${x}%`,
        bottom: '-10%',
        background: `radial-gradient(circle, ${
          Math.random() > 0.5 ? 'rgba(0,212,255,0.4)' : 'rgba(255,77,141,0.4)'
        }, transparent)`,
      }}
      animate={{
        y: [0, -800],
        opacity: [0, 0.8, 0],
        scale: [0.5, 1, 0.3],
      }}
      transition={{
        duration: 8 + Math.random() * 4,
        delay,
        repeat: Infinity,
        ease: 'easeOut',
      }}
    />
  )
}

export default function Header() {
  const particles = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    delay: Math.random() * 5,
    x: Math.random() * 100,
    size: 4 + Math.random() * 8,
  }))

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-pm-yes/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pm-no/5 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pm-purple/5 rounded-full blur-[150px]" />
        {particles.map((p) => (
          <FloatingParticle key={p.id} {...p} />
        ))}
      </div>

      <div className="relative z-10 text-center px-4 max-w-4xl">
        {/* Formula badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card mb-8"
        >
          <span className="w-2 h-2 rounded-full bg-pm-yes animate-pulse" />
          <code className="text-sm font-mono text-gray-300">
            1 YES + 1 NO ≡ 1 USDC
          </code>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="text-5xl md:text-7xl font-black mb-6 leading-tight"
        >
          <span className="gradient-text">Polymarket</span>
          <br />
          <span className="text-white">架构与机制可视化</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-lg md:text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed"
        >
          从底层结算到交易撮合，深入解析全球最大去中心化预测市场的
          <span className="text-pm-yes">三层架构</span>、
          <span className="text-pm-no">价格机制</span>与
          <span className="text-pm-purple">完整生命周期</span>
        </motion.p>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto"
        >
          {[
            { icon: Layers, title: '三层架构', desc: '结算 · 预言机 · 交易', color: 'pm-yes' },
            { icon: TrendingUp, title: 'CLOB 订单簿', desc: '限价撮合 · 铸造 · 合并', color: 'pm-no' },
            { icon: Shield, title: 'UMA 预言机', desc: '乐观验证 · 争议仲裁', color: 'pm-purple' },
          ].map(({ icon: Icon, title, desc, color }, i) => (
            <motion.div
              key={title}
              whileHover={{ y: -4, scale: 1.02 }}
              className="glass-card rounded-xl p-5 text-left group cursor-default"
            >
              <div className={`w-10 h-10 rounded-lg bg-${color}/10 flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 text-${color}`} />
              </div>
              <h3 className="font-semibold text-white mb-1">{title}</h3>
              <p className="text-sm text-gray-400">{desc}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-16"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-flex flex-col items-center gap-2 text-gray-500"
          >
            <span className="text-xs">向下滚动探索</span>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M10 4v12m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
