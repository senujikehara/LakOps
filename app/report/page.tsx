'use client'

import { useState, ChangeEvent, FormEvent, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AlertCircle, Upload, X, ArrowLeft, CheckCircle } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { ThemeToggle } from '@/components/ThemeToggle'
import Link from 'next/link'

type Priority = 'high' | 'medium' | 'low'

// Issue Templates
const issueTemplates = {
  printer: {
    title: '🖨️ Printer Issue',
    description: 'Printer not responding, paper jam detected in the main tray. Unable to print documents.',
    location: 'Office - 3rd Floor',
    priority: 'high' as Priority,
  },
  network: {
    title: '📡 Network Issue',
    description: 'Unable to connect to WiFi network. Intermittent connection drops affecting work.',
    location: 'Office - IT Department',
    priority: 'medium' as Priority,
  },
  software: {
    title: '💻 Software Issue',
    description: 'Application crashes when opening. Need software reinstallation or update.',
    location: 'Office - Workstation',
    priority: 'medium' as Priority,
  },
  hardware: {
    title: '⚙️ Hardware Issue',
    description: 'Mouse/Keyboard not working properly. Equipment appears damaged or malfunctioning.',
    location: 'Office - Desk',
    priority: 'high' as Priority,
  },
  access: {
    title: '🔐 Access Issue',
    description: 'Unable to access account. Need password reset or permission adjustment.',
    location: 'Office - Security',
    priority: 'medium' as Priority,
  },
  other: {
    title: '📝 Other Issue',
    description: '',
    location: '',
    priority: 'low' as Priority,
  },
}

export default function ReportPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null)
  const [showCameraOptions, setShowCameraOptions] = useState(false)
  
  const [formData, setFormData] = useState({
    reporterName: '',
    issueDescription: '',
    location: '',
    priority: 'medium' as Priority,
  })

  // Load template from URL
  useEffect(() => {
    const template = searchParams.get('template')
    if (template && template in issueTemplates) {
      const templateData = issueTemplates[template as keyof typeof issueTemplates]
      setSelectedTemplate(template)
      setFormData(prev => ({
        ...prev,
        issueDescription: templateData.description,
        location: templateData.location,
        priority: templateData.priority,
      }))
    }
  }, [searchParams])

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const removeImage = () => {
    setImageFile(null)
    setImagePreview(null)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let imageUrl = null

      // Upload image if exists
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        const fileName = `${Date.now()}.${fileExt}`
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('issue-images')
          .upload(fileName, imageFile)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('issue-images')
          .getPublicUrl(fileName)

        imageUrl = publicUrl
      }

      // Insert issue into database
      const { data, error: insertError } = await supabase
        .from('issues')
        .insert([
          {
            reporter_name: formData.reporterName,
            issue_description: formData.issueDescription,
            location: formData.location,
            priority: formData.priority,
            image_url: imageUrl,
          },
        ])
        .select()
        .single()

      if (insertError) throw insertError

      // Send Telegram notification
      await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      setSuccess(true)
      
      // Reset form
      setFormData({
        reporterName: '',
        issueDescription: '',
        location: '',
        priority: 'medium',
      })
      setImageFile(null)
      setImagePreview(null)
      setSelectedTemplate(null)
      
      // Redirect after 3 seconds
      setTimeout(() => {
        router.push('/')
      }, 3000)
    } catch (err: any) {
      setError(err.message || 'Failed to submit issue')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900 p-2 sm:p-4 lg:p-8">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="flex justify-between items-center mb-6"
        >
          <Link href="/" className="flex items-center gap-2 px-4 py-2 rounded-xl glass dark:glass-dark hover:scale-105 transition-all">
            <ArrowLeft className="h-5 w-5 text-gray-700 dark:text-gray-300" />
            <span className="font-semibold text-gray-800 dark:text-white">Back</span>
          </Link>
          <ThemeToggle />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass dark:glass-dark rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-10 shadow-2xl"
        >
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring" }}
              className="inline-block p-4 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl shadow-lg mb-4"
            >
              <AlertCircle className="h-12 w-12 sm:h-16 sm:w-16 text-white" />
            </motion.div>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-white">
              Report Issue
            </h1>
          </div>

          {/* Template Badge */}
          {selectedTemplate && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mb-6 p-3 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedTemplate === 'printer' ? '🖨️' : selectedTemplate === 'network' ? '📡' : selectedTemplate === 'software' ? '💻' : selectedTemplate === 'hardware' ? '⚙️' : selectedTemplate === 'access' ? '🔐' : '📝'}</span>
                <span className="text-sm font-bold text-blue-800 dark:text-blue-200">Template Active</span>
              </div>
              <button
                onClick={() => {
                  setSelectedTemplate(null)
                  setFormData({
                    reporterName: formData.reporterName,
                    issueDescription: '',
                    location: '',
                    priority: 'medium',
                  })
                  router.push('/report')
                }}
                className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 text-sm font-semibold"
              >
                ✕
              </button>
            </motion.div>
          )}

          {/* Success Popup */}
          <AnimatePresence>
            {success && (
              <>
                {/* Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0, y: 50 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.5, opacity: 0, y: 50 }}
                    transition={{ type: "spring", duration: 0.5 }}
                    className="glass dark:glass-dark rounded-3xl p-8 max-w-md w-full shadow-2xl border-2 border-green-400 dark:border-green-500"
                  >
                    {/* Success Icon */}
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                      className="flex justify-center mb-6"
                    >
                      <div className="p-6 bg-gradient-to-br from-green-500 to-green-600 rounded-full shadow-lg">
                        <CheckCircle className="h-16 w-16 text-white" />
                      </div>
                    </motion.div>

                    {/* Success Message */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-center"
                    >
                      <h3 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-3">
                        Success! 🎉
                      </h3>
                      <p className="text-base sm:text-lg text-gray-700 dark:text-gray-300 mb-2">
                        Your issue has been submitted successfully!
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                        Our team has been notified and will resolve it soon.
                      </p>

                      {/* Details */}
                      <div className="bg-green-100 dark:bg-green-900/30 rounded-xl p-4 mb-6">
                        <div className="flex items-center justify-center gap-2 text-green-700 dark:text-green-300">
                          <span className="text-2xl">✓</span>
                          <span className="font-semibold">Issue Logged</span>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-green-700 dark:text-green-300 mt-2">
                          <span className="text-2xl">📱</span>
                          <span className="font-semibold">Team Notified</span>
                        </div>
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-500">
                        Redirecting to homepage in 3 seconds...
                      </p>
                    </motion.div>
                  </motion.div>
                </motion.div>
              </>
            )}

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-500 rounded-lg flex items-center gap-3"
              >
                <X className="h-5 w-5 text-red-600 dark:text-red-400" />
                <p className="text-red-800 dark:text-red-200">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 lg:space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
                Name
              </label>
              <input
                type="text"
                name="reporterName"
                value={formData.reporterName}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 rounded-xl glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Your name"
              />
            </div>

            {/* Issue */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
                Problem
              </label>
              <textarea
                name="issueDescription"
                value={formData.issueDescription}
                onChange={handleInputChange}
                required
                rows={4}
                maxLength={500}
                className="w-full px-4 py-3 rounded-xl glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white resize-none placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Describe the issue..."
              />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
                Location
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 rounded-xl glass dark:glass-dark border-2 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 outline-none transition-all text-gray-800 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                placeholder="Where is the problem?"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
                Urgency
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['high', 'medium', 'low'] as Priority[]).map((priority) => (
                  <motion.button
                    key={priority}
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, priority }))}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`p-4 rounded-xl font-bold transition-all shadow-md ${
                      formData.priority === priority
                        ? priority === 'high'
                          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white scale-105 shadow-lg'
                          : priority === 'medium'
                          ? 'bg-gradient-to-r from-orange-500 to-orange-600 text-white scale-105 shadow-lg'
                          : 'bg-gradient-to-r from-green-500 to-green-600 text-white scale-105 shadow-lg'
                        : 'glass dark:glass-dark text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="text-lg">{
                      priority === 'high' ? '🔴' : priority === 'medium' ? '🟠' : '🟢'
                    }</span>
                    <br />
                    {priority.charAt(0).toUpperCase() + priority.slice(1)}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-200 mb-2">
                Photo (Optional)
              </label>
              {!imagePreview ? (
                <div className="grid grid-cols-2 gap-3">
                  {/* Camera */}
                  <label className="flex flex-col items-center justify-center p-6 rounded-xl glass dark:glass-dark border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-green-500 dark:hover:border-green-400 transition-all cursor-pointer">
                    <span className="text-4xl mb-2">📷</span>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Camera
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>

                  {/* Gallery */}
                  <label className="flex flex-col items-center justify-center p-6 rounded-xl glass dark:glass-dark border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 transition-all cursor-pointer">
                    <span className="text-4xl mb-2">📁</span>
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                      Gallery
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group"
                >
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-64 object-cover rounded-xl shadow-lg"
                  />
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={removeImage}
                    className="absolute top-3 right-3 p-2.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                  >
                    <X className="h-5 w-5" />
                  </motion.button>
                </motion.div>
              )}
            </div>

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={loading || success}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="w-full py-4 bg-gradient-to-r from-orange-500 via-red-500 to-pink-600 text-white font-bold rounded-xl hover:from-orange-600 hover:via-red-600 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xl hover:shadow-red-500/50 text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : success ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle className="h-5 w-5" />
                  Submitted!
                </span>
              ) : (
                'Submit Issue'
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </main>
  )
}
