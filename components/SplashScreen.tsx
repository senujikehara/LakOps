'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Image from 'next/image'

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete()
    }, 3000)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 overflow-hidden"
    >
      {/* Animated Background Circles */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut'
        }}
        className="absolute w-96 h-96 bg-white/10 rounded-full blur-3xl"
      />
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.2, 0.4, 0.2]
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1.5
        }}
        className="absolute w-72 h-72 bg-blue-300/20 rounded-full blur-3xl"
      />

      {/* Logo Container */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ 
          scale: [0, 1.2, 0.9, 1.05, 1],
          opacity: 1,
          rotate: [0, 0, 360, 360, 360]
        }}
        transition={{ 
          duration: 1.8,
          times: [0, 0.3, 0.5, 0.7, 1],
          ease: [0.87, 0, 0.13, 1]
        }}
        className="relative"
      >
        {/* Glow Effect */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1
          }}
          className="absolute inset-0 bg-white/30 rounded-3xl blur-2xl"
        />

        {/* Logo */}
        <motion.div
          className="relative"
          animate={{
            y: [0, -8, 0]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.8
          }}
        >
          <Image
            src="/logoLak.png"
            alt="LakOps Logo"
            width={220}
            height={220}
            className="drop-shadow-2xl rounded-3xl"
            priority
          />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
