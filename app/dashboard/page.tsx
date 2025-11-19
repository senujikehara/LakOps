'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowLeft, Filter, AlertCircle, CheckCircle2, Clock, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { supabase, Issue } from '@/lib/supabase'
import { priorityConfig, statusConfig } from '@/lib/constants'
import { ThemeToggle } from '@/components/ThemeToggle'

type FilterStatus = 'all' | 'pending' | 'resolved'
type FilterPriority = 'all' | 'high' | 'medium' | 'low'

export default function DashboardPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    fetchIssues()

    // Subscribe to real-time changes
    const channel = supabase
      .channel('issues_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'issues',
        },
        () => {
          fetchIssues()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  const fetchIssues = async () => {
    try {
      const { data, error } = await supabase
        .from('issues')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setIssues(data || [])
    } catch (error) {
      console.error('Error fetching issues:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleIssueStatus = async (id: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'pending' ? 'resolved' : 'pending'
      const { error } = await supabase
        .from('issues')
        .update({
          status: newStatus,
          resolved_at: newStatus === 'resolved' ? new Date().toISOString() : null,
        })
        .eq('id', id)

      if (error) throw error
    } catch (error) {
      console.error('Error updating issue:', error)
    }
  }

  const filteredIssues = issues.filter((issue) => {
    const statusMatch = filterStatus === 'all' || issue.status === filterStatus
    const priorityMatch = filterPriority === 'all' || issue.priority === filterPriority
    const searchMatch = searchQuery === '' || 
      issue.reporter_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.issue_description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.location.toLowerCase().includes(searchQuery.toLowerCase())
    return statusMatch && priorityMatch && searchMatch
  })

  const stats = {
    total: issues.length,
    pending: issues.filter((i) => i.status === 'pending').length,
    resolved: issues.filter((i) => i.status === 'resolved').length,
    high: issues.filter((i) => i.priority === 'high' && i.status === 'pending').length,
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex justify-between items-center mb-8"
        >
          <Link
            href="/"
            className="flex items-center gap-2 px-4 py-2 rounded-lg glass dark:glass-dark text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 hover:scale-105 transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
            <span className="font-medium">Back to Home</span>
          </Link>
          <ThemeToggle />
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-10"
        >
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 dark:from-purple-400 dark:to-pink-400 bg-clip-text text-transparent mb-2">
            Manager Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Track and manage all technical issues in real-time
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
            className="glass dark:glass-dark rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
                <TrendingUp className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                {stats.total}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Issues</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            whileHover={{ scale: 1.05 }}
            className="glass dark:glass-dark rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl">
                <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <span className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                {stats.pending}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            className="glass dark:glass-dark rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-xl">
                <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                {stats.resolved}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            whileHover={{ scale: 1.05 }}
            className="glass dark:glass-dark rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl">
                <AlertCircle className="h-6 w-6 text-red-600 dark:text-red-400" />
              </div>
              <span className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                {stats.high}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High Priority</p>
          </motion.div>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass dark:glass-dark rounded-3xl p-6 md:p-8 mb-8 shadow-lg"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <Filter className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">Search & Filters</h2>
          </div>

          {/* Search Bar */}
          <div className="mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="🔍 Search by name, description, or location..."
              className="w-full px-5 py-3 rounded-xl glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Status Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Status
              </label>
              <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'resolved'] as FilterStatus[]).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
                      filterStatus === status
                        ? 'bg-purple-500 text-white scale-105 shadow-lg'
                        : 'glass dark:glass-dark text-gray-700 dark:text-gray-300 hover:scale-105 hover:shadow-md'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Priority Filter */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Priority
              </label>
              <div className="flex flex-wrap gap-2">
                {(['all', 'high', 'medium', 'low'] as FilterPriority[]).map((priority) => (
                  <button
                    key={priority}
                    onClick={() => setFilterPriority(priority)}
                    className={`px-5 py-2.5 rounded-xl font-semibold transition-all ${
                      filterPriority === priority
                        ? priority === 'high'
                          ? 'bg-red-500 text-white scale-105 shadow-lg'
                          : priority === 'medium'
                          ? 'bg-orange-500 text-white scale-105 shadow-lg'
                          : priority === 'low'
                          ? 'bg-green-500 text-white scale-105 shadow-lg'
                          : 'bg-blue-500 text-white scale-105 shadow-lg'
                        : 'glass dark:glass-dark text-gray-700 dark:text-gray-300 hover:scale-105 hover:shadow-md'
                    }`}
                  >
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Issues List */}
        <div className="space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading issues...</p>
            </div>
          ) : filteredIssues.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass dark:glass-dark rounded-xl p-12 text-center"
            >
              <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 text-lg">No issues found</p>
            </motion.div>
          ) : (
            <AnimatePresence>
              {filteredIssues.map((issue, index) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.05 }}
                  className={`glass dark:glass-dark rounded-2xl p-6 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-300 ${
                    issue.status === 'resolved' ? 'opacity-70 hover:opacity-80' : 'hover:scale-[1.01]'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="flex-1 space-y-4">
                      {/* Header with Badges */}
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-4 h-4 rounded-full mt-1.5 shadow-lg ${
                            priorityConfig[issue.priority].color
                          }`}
                        ></div>
                        <div className="flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-3">
                            <h3
                              className={`text-xl md:text-2xl font-bold ${
                                issue.status === 'resolved'
                                  ? 'line-through text-gray-500 dark:text-gray-500'
                                  : 'text-gray-800 dark:text-white'
                              }`}
                            >
                              {issue.reporter_name}
                            </h3>
                            <span
                              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                                priorityConfig[issue.priority].color
                              } text-white shadow-md`}
                            >
                              {priorityConfig[issue.priority].emoji}{' '}
                              {priorityConfig[issue.priority].label}
                            </span>
                            <span
                              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide ${
                                statusConfig[issue.status].color
                              } text-white shadow-md`}
                            >
                              {statusConfig[issue.status].label}
                            </span>
                          </div>
                          
                          {/* Description */}
                          <p
                            className={`text-base md:text-lg leading-relaxed mb-3 ${
                              issue.status === 'resolved'
                                ? 'text-gray-500 dark:text-gray-500'
                                : 'text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {issue.issue_description}
                          </p>
                          
                          {/* Metadata */}
                          <div className="flex flex-wrap gap-4 text-sm">
                            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                              <span className="text-lg">📍</span>
                              <span className="font-medium">{issue.location}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500 dark:text-gray-500">
                              <Clock className="h-4 w-4" />
                              <span>{new Date(issue.created_at).toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Image */}
                      {issue.image_url && (
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          className="overflow-hidden rounded-xl shadow-lg"
                        >
                          <img
                            src={issue.image_url}
                            alt="Issue Screenshot"
                            className="w-full max-w-2xl h-64 object-cover"
                          />
                        </motion.div>
                      )}
                    </div>

                    {/* Action Button */}
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => toggleIssueStatus(issue.id, issue.status)}
                      className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap shadow-lg ${
                        issue.status === 'pending'
                          ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white'
                          : 'bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white'
                      }`}
                    >
                      {issue.status === 'pending' ? (
                        <span className="flex items-center gap-2">
                          <CheckCircle2 className="h-5 w-5" />
                          <span>Mark Resolved</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Clock className="h-5 w-5" />
                          <span>Reopen Issue</span>
                        </span>
                      )}
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </main>
  )
}
