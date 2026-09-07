import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Header from './components/Header'
import ArchitectureOverview from './components/ArchitectureOverview'
import CLOBvsAMM from './components/CLOBvsAMM'
import LifecyclePipeline from './components/LifecyclePipeline'
import MechanismSandbox from './components/MechanismSandbox'
import OracleIntegrity from './components/OracleIntegrity'
import RiskAudit from './components/RiskAudit'
import InteractiveOrderBook from './components/InteractiveOrderBook'

const NAV_ITEMS = [
  { id: 'arch', label: '架构概览' },
  { id: 'clob', label: 'CLOB vs AMM' },
  { id: 'orderbook', label: '订单簿' },
  { id: 'lifecycle', label: '全生命周期' },
  { id: 'mechanism', label: '机制沙盒' },
  { id: 'oracle', label: '预言机' },
  { id: 'risk', label: '风险审计' },
]

export default function App() {
  const [activeSection, setActiveSection] = useState('')

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { threshold: 0.3 }
    )

    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  const scrollTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-pm-dark">
      {/* Fixed Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-card border-b border-pm-border/50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pm-yes to-pm-purple flex items-center justify-center text-sm font-bold text-white">
              P
            </div>
            <span className="font-semibold text-white hidden sm:block">Polymarket 可视化</span>
          </div>
          <div className="flex gap-1">
            {NAV_ITEMS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  activeSection === id
                    ? 'bg-pm-purple/30 text-pm-yes border border-pm-yes/30'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <Header />

      <main className="relative">
        <section id="arch">
          <ArchitectureOverview />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="clob">
          <CLOBvsAMM />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="orderbook">
          <InteractiveOrderBook />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="lifecycle">
          <LifecyclePipeline />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="mechanism">
          <MechanismSandbox />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="oracle">
          <OracleIntegrity />
        </section>

        <div className="section-divider max-w-5xl mx-auto" />

        <section id="risk">
          <RiskAudit />
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 text-center text-gray-500 text-sm border-t border-pm-border/30">
        <p>Polymarket 架构可视化 — 仅用于教育与研究目的</p>
        <p className="mt-1 font-mono text-xs text-gray-600">1 YES + 1 NO = 1 USDC</p>
      </footer>
    </div>
  )
}
