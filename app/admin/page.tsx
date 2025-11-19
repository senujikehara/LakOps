'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Shield, Filter, AlertCircle, CheckCircle2, Clock, TrendingUp, 
  Download, Trash2, Edit, ChevronDown, ChevronUp, Search,
  Calendar, User, MapPin, Image as ImageIcon, MessageSquare
} from 'lucide-react'
import { supabase, Issue } from '@/lib/supabase'
import { priorityConfig, statusConfig } from '@/lib/constants'
import { ThemeToggle } from '@/components/ThemeToggle'

type FilterStatus = 'all' | 'pending' | 'resolved' | 'in-progress'
type FilterPriority = 'all' | 'high' | 'medium' | 'low'
type SortBy = 'date' | 'priority' | 'status'
type SortOrder = 'asc' | 'desc'

export default function AdminPage() {
  const [issues, setIssues] = useState<Issue[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<SortBy>('date')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null)
  const [selectedIssues, setSelectedIssues] = useState<Set<string>>(new Set())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    fetchIssues()

    const channel = supabase
      .channel('admin_issues_changes')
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

  const deleteIssue = async (id: string) => {
    try {
      const { error } = await supabase
        .from('issues')
        .delete()
        .eq('id', id)

      if (error) throw error
      setSelectedIssues(prev => {
        const newSet = new Set(prev)
        newSet.delete(id)
        return newSet
      })
    } catch (error) {
      console.error('Error deleting issue:', error)
    }
  }

  const deleteSelectedIssues = async () => {
    try {
      const promises = Array.from(selectedIssues).map(id => 
        supabase.from('issues').delete().eq('id', id)
      )
      await Promise.all(promises)
      setSelectedIssues(new Set())
      setShowDeleteConfirm(false)
    } catch (error) {
      console.error('Error deleting issues:', error)
    }
  }

  const exportToCSV = () => {
    const headers = ['ID', 'Reporter', 'Description', 'Location', 'Priority', 'Status', 'Created At', 'Resolved At']
    const csvData = filteredAndSortedIssues.map(issue => [
      issue.id,
      issue.reporter_name,
      issue.issue_description,
      issue.location,
      issue.priority,
      issue.status,
      new Date(issue.created_at).toLocaleString(),
      issue.resolved_at ? new Date(issue.resolved_at).toLocaleString() : 'N/A'
    ])

    const csv = [headers, ...csvData].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `issues-${new Date().toISOString()}.csv`
    a.click()
  }

  const toggleSelectIssue = (id: string) => {
    setSelectedIssues(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }

  const selectAll = () => {
    if (selectedIssues.size === filteredAndSortedIssues.length) {
      setSelectedIssues(new Set())
    } else {
      setSelectedIssues(new Set(filteredAndSortedIssues.map(i => i.id)))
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

  const filteredAndSortedIssues = [...filteredIssues].sort((a, b) => {
    let comparison = 0
    if (sortBy === 'date') {
      comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    } else if (sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1 }
      comparison = priorityOrder[a.priority] - priorityOrder[b.priority]
    } else if (sortBy === 'status') {
      comparison = a.status.localeCompare(b.status)
    }
    return sortOrder === 'asc' ? comparison : -comparison
  })

  const stats = {
    total: issues.length,
    pending: issues.filter((i) => i.status === 'pending').length,
    resolved: issues.filter((i) => i.status === 'resolved').length,
    high: issues.filter((i) => i.priority === 'high' && i.status === 'pending').length,
    avgResolutionTime: calculateAvgResolutionTime(),
    todayIssues: issues.filter(i => 
      new Date(i.created_at).toDateString() === new Date().toDateString()
    ).length,
  }

  function calculateAvgResolutionTime() {
    const resolved = issues.filter(i => i.resolved_at && i.status === 'resolved')
    if (resolved.length === 0) return 0
    const totalTime = resolved.reduce((acc, issue) => {
      const created = new Date(issue.created_at).getTime()
      const resolved = new Date(issue.resolved_at!).getTime()
      return acc + (resolved - created)
    }, 0)
    return Math.round(totalTime / resolved.length / (1000 * 60 * 60)) // hours
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-gray-900 p-2 sm:p-4 lg:p-8">
      <div className="max-w-[1600px] mx-auto">
        {/* Admin Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 lg:mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl shadow-lg">
              <Shield className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400 bg-clip-text text-transparent">
                Admin Panel
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                Full system control & analytics
              </p>
            </div>
          </div>
          <ThemeToggle />
        </motion.div>

        {/* Advanced Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4 mb-6 lg:mb-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.total}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Total</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <Clock className="h-5 w-5 text-yellow-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.pending}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Pending</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.resolved}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.high}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">High Priority</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <Calendar className="h-5 w-5 text-purple-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.todayIssues}
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Today</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6 }}
            className="glass dark:glass-dark rounded-xl p-3 sm:p-4 shadow-lg hover:shadow-xl transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <TrendingUp className="h-5 w-5 text-indigo-500" />
              <span className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">
                {stats.avgResolutionTime}h
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">Avg Time</p>
          </motion.div>
        </div>

        {/* Controls Bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass dark:glass-dark rounded-2xl p-4 lg:p-6 mb-6 lg:mb-8 shadow-lg"
        >
          {/* Search */}
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, description, or location..."
                className="w-full pl-12 pr-4 py-3 rounded-xl glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 focus:border-indigo-500 dark:focus:border-indigo-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>
          </div>

          {/* Filters & Actions */}
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            {/* Filters */}
            <div className="flex flex-wrap gap-2">
              {(['all', 'pending', 'resolved'] as FilterStatus[]).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    filterStatus === status
                      ? 'bg-indigo-500 text-white scale-105 shadow-lg'
                      : 'glass dark:glass-dark text-gray-700 dark:text-gray-300 hover:scale-105'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1)}
                </button>
              ))}
              
              {(['all', 'high', 'medium', 'low'] as FilterPriority[]).map((priority) => (
                <button
                  key={priority}
                  onClick={() => setFilterPriority(priority)}
                  className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    filterPriority === priority
                      ? priority === 'high'
                        ? 'bg-red-500 text-white scale-105'
                        : priority === 'medium'
                        ? 'bg-orange-500 text-white scale-105'
                        : priority === 'low'
                        ? 'bg-green-500 text-white scale-105'
                        : 'bg-blue-500 text-white scale-105'
                      : 'glass dark:glass-dark text-gray-700 dark:text-gray-300 hover:scale-105'
                  }`}
                >
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={selectAll}
                className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-blue-600 transition-all shadow-md hover:shadow-lg"
              >
                {selectedIssues.size === filteredAndSortedIssues.length ? 'Deselect All' : 'Select All'}
              </button>
              
              <button
                onClick={exportToCSV}
                className="px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-green-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                <span className="hidden sm:inline">Export CSV</span>
              </button>

              {selectedIssues.size > 0 && (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-red-600 transition-all shadow-md hover:shadow-lg flex items-center gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Delete ({selectedIssues.size})</span>
                  <span className="sm:hidden">({selectedIssues.size})</span>
                </button>
              )}
            </div>
          </div>

          {/* Sort */}
          <div className="flex gap-2 mt-4">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 rounded-lg glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 outline-none"
            >
              <option value="date">Sort by Date</option>
              <option value="priority">Sort by Priority</option>
              <option value="status">Sort by Status</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 rounded-lg glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 font-semibold hover:scale-105 transition-all"
            >
              {sortOrder === 'asc' ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>

        {/* Issues List */}
        <div className="space-y-3 lg:space-y-4">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading issues...</p>
            </div>
          ) : filteredAndSortedIssues.length === 0 ? (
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
              {filteredAndSortedIssues.map((issue, index) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ delay: index * 0.03 }}
                  className={`glass dark:glass-dark rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-2xl transition-all ${
                    selectedIssues.has(issue.id) ? 'ring-2 ring-indigo-500' : ''
                  }`}
                >
                  <div className="flex items-start gap-3 sm:gap-4">
                    {/* Checkbox */}
                    <input
                      type="checkbox"
                      checked={selectedIssues.has(issue.id)}
                      onChange={() => toggleSelectIssue(issue.id)}
                      className="mt-1 h-5 w-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />

                    <div className="flex-1 min-w-0">
                      {/* Header */}
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base sm:text-lg lg:text-xl font-bold text-gray-800 dark:text-white">
                            {issue.reporter_name}
                          </h3>
                          <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold ${priorityConfig[issue.priority].color} text-white`}>
                            {priorityConfig[issue.priority].emoji} {priorityConfig[issue.priority].label}
                          </span>
                          <span className={`px-2 sm:px-3 py-1 rounded-full text-xs font-bold ${statusConfig[issue.status].color} text-white`}>
                            {statusConfig[issue.status].label}
                          </span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setExpandedIssue(expandedIssue === issue.id ? null : issue.id)}
                            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                          >
                            {expandedIssue === issue.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-3 line-clamp-2">
                        {issue.issue_description}
                      </p>

                      {/* Metadata */}
                      <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 flex-shrink-0" />
                          <span>{issue.location}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 flex-shrink-0" />
                          <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                        </div>
                        {issue.image_url && (
                          <div className="flex items-center gap-1.5">
                            <ImageIcon className="h-4 w-4 flex-shrink-0" />
                            <span>Has image</span>
                          </div>
                        )}
                      </div>

                      {/* Expanded Content */}
                      <AnimatePresence>
                        {expandedIssue === issue.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border-t border-gray-300 dark:border-gray-600 pt-4 mt-4"
                          >
                            <div className="space-y-4">
                              <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1">Full Description</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">{issue.issue_description}</p>
                              </div>

                              {issue.image_url && (
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2">Screenshot</p>
                                  <img
                                    src={issue.image_url}
                                    alt="Issue Screenshot"
                                    className="w-full max-w-2xl h-48 sm:h-64 object-cover rounded-lg shadow-lg"
                                  />
                                </div>
                              )}

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                                <div>
                                  <p className="font-semibold text-gray-500 dark:text-gray-400">Issue ID</p>
                                  <p className="text-gray-700 dark:text-gray-300 font-mono text-xs">{issue.id.substring(0, 8)}...</p>
                                </div>
                                <div>
                                  <p className="font-semibold text-gray-500 dark:text-gray-400">Created At</p>
                                  <p className="text-gray-700 dark:text-gray-300">{new Date(issue.created_at).toLocaleString()}</p>
                                </div>
                                {issue.resolved_at && (
                                  <div>
                                    <p className="font-semibold text-gray-500 dark:text-gray-400">Resolved At</p>
                                    <p className="text-gray-700 dark:text-gray-300">{new Date(issue.resolved_at).toLocaleString()}</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Actions */}
                      <div className="flex flex-wrap gap-2 mt-4">
                        <button
                          onClick={() => toggleIssueStatus(issue.id, issue.status)}
                          className={`px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all hover:scale-105 shadow-md flex items-center gap-2 ${
                            issue.status === 'pending'
                              ? 'bg-gradient-to-r from-green-500 to-green-600 text-white'
                              : 'bg-gradient-to-r from-gray-500 to-gray-600 text-white'
                          }`}
                        >
                          {issue.status === 'pending' ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              <span className="hidden sm:inline">Mark Resolved</span>
                              <span className="sm:hidden">Resolve</span>
                            </>
                          ) : (
                            <>
                              <Clock className="h-4 w-4" />
                              <span className="hidden sm:inline">Reopen</span>
                              <span className="sm:hidden">Reopen</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => deleteIssue(issue.id)}
                          className="px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg text-xs sm:text-sm font-semibold hover:bg-red-600 transition-all hover:scale-105 shadow-md flex items-center gap-2"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="hidden sm:inline">Delete</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowDeleteConfirm(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="glass dark:glass-dark rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                    <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-white">Confirm Delete</h3>
                </div>
                <p className="text-gray-700 dark:text-gray-300 mb-6">
                  Are you sure you want to delete {selectedIssues.size} issue(s)? This action cannot be undone.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 px-4 py-3 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg font-semibold hover:bg-gray-400 dark:hover:bg-gray-600 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={deleteSelectedIssues}
                    className="flex-1 px-4 py-3 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-all"
                  >
                    Delete
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  )
}
