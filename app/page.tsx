'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { ThemeToggle } from '@/components/ThemeToggle'
import { SplashScreen } from '@/components/SplashScreen'

export default function Home() {
  const [showSplash, setShowSplash] = useState(false)

  useEffect(() => {
    const splashShown = sessionStorage.getItem('splashShown')
    if (!splashShown) {
      setShowSplash(true)
    }
  }, [])

  const handleSplashComplete = () => {
    setShowSplash(false)
    sessionStorage.setItem('splashShown', 'true')
  }

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />
  }

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900"
    >
      {/* Minimal Glass Header */}
      <motion.header
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 100 }}
        className="sticky top-0 z-50 glass dark:glass-dark backdrop-blur-xl border-b border-white/20 dark:border-gray-700/50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
          <div className="flex justify-between items-center">
            <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <Image
                src="/logoLak.png"
                alt="LakOps"
                width={40}
                height={40}
                className="drop-shadow-lg rounded-lg"
                priority
              />
              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 bg-clip-text text-transparent">
                LakOps
              </h1>
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </motion.header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 lg:py-16">

        {/* Hero Section - Simplified */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-12"
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-800 dark:text-white mb-3">
            Got a{' '}
            <span className="bg-gradient-to-r from-red-500 via-orange-500 to-pink-500 dark:from-red-400 dark:via-orange-400 dark:to-pink-400 bg-clip-text text-transparent">
              Problem?
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-xl mx-auto">
            We'll fix it fast 🚀
          </p>
        </motion.div>

        {/* Main CTA Button - Prominent */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5, type: "spring" }}
          className="max-w-2xl mx-auto mb-16"
        >
          <Link href="/report">
            <motion.div
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              className="glass dark:glass-dark rounded-3xl p-8 sm:p-12 cursor-pointer border-2 border-blue-400/50 dark:border-blue-500/50 hover:border-blue-500 dark:hover:border-blue-400 transition-all shadow-2xl hover:shadow-blue-500/20 dark:hover:shadow-blue-400/20 bg-gradient-to-br from-white/90 to-blue-50/60 dark:from-gray-800/90 dark:to-blue-900/30 group"
            >
              <div className="text-center">
                <motion.div
                  whileHover={{ rotate: [0, -15, 15, -15, 0] }}
                  transition={{ duration: 0.6 }}
                  className="inline-block mb-6"
                >
                  <div className="p-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-xl">
                    <AlertCircle className="h-20 w-20 sm:h-24 sm:w-24 text-white" />
                  </div>
                </motion.div>
                <h3 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white mb-3">
                  Report Issue
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-lg mb-6">
                  Click to submit your problem
                </p>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-full sm:w-auto inline-block"
                >
                  <div className="py-4 px-8 bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 text-white font-bold text-lg rounded-xl shadow-2xl hover:shadow-red-500/50 transition-all flex items-center justify-center gap-3 hover:from-orange-600 hover:via-red-600 hover:to-pink-700">
                    <span>Get Started</span>
                    <span className="text-xl group-hover:translate-x-1 transition-transform">→</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Quick Templates - Minimalist Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="max-w-4xl mx-auto mb-12"
        >
          <h3 className="text-2xl sm:text-3xl font-bold text-center text-gray-800 dark:text-white mb-2">
            Quick Select
          </h3>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-8 text-sm">
            Or choose a category
          </p>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {[
              { emoji: '🖨️', name: 'Printer', url: 'printer', color: 'red' },
              { emoji: '📡', name: 'Network', url: 'network', color: 'orange' },
              { emoji: '💻', name: 'Software', url: 'software', color: 'blue' },
              { emoji: '⚙️', name: 'Hardware', url: 'hardware', color: 'purple' },
              { emoji: '🔐', name: 'Access', url: 'access', color: 'yellow' },
              { emoji: '📝', name: 'Other', url: 'other', color: 'green' },
            ].map((item, idx) => (
              <Link key={item.url} href={`/report?template=${item.url}`}>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.8 + idx * 0.05 }}
                  whileHover={{ scale: 1.05, y: -3 }}
                  whileTap={{ scale: 0.95 }}
                  className={`glass dark:glass-dark rounded-2xl p-6 cursor-pointer border-2 border-transparent hover:border-${item.color}-400 dark:hover:border-${item.color}-500 transition-all group`}
                >
                  <div className="text-center">
                    <div className="text-4xl sm:text-5xl mb-3 group-hover:scale-110 transition-transform">
                      {item.emoji}
                    </div>
                    <h4 className="font-bold text-gray-800 dark:text-white">
                      {item.name}
                    </h4>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Simple 3-Step Process */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="max-w-3xl mx-auto text-center"
        >
          <div className="flex items-center justify-center gap-4 sm:gap-8 text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
                1
              </div>
              <span className="text-xs sm:text-sm font-medium">Report</span>
            </div>
            <div className="text-gray-300 dark:text-gray-600">→</div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
                2
              </div>
              <span className="text-xs sm:text-sm font-medium">Track</span>
            </div>
            <div className="text-gray-300 dark:text-gray-600">→</div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold text-sm sm:text-base">
                3
              </div>
              <span className="text-xs sm:text-sm font-medium">Resolved</span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.main>
  )
}
