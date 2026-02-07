import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Download } from 'lucide-react'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    id: string
    thumbnail: string
    video: string
  } | null>(null)

  const handleDownload = async () => {
    if (!url.trim()) return

    setLoading(true)
    setResult(null)
    try {
      // Extract ID from URL or use input directly as ID
      let id = url.trim()

      // Remove protocol and domain if present
      id = id.replace(/^https?:\/\//, '')
      id = id.replace(/^[^\/]+\//, '')

      // If it's a URL, try to extract the ID from various patterns
      const urlPatterns = [
        /\/e\/(\w+)/, // twimg.skin format: /e/v1771w387oqn
        /\/status\/(\w+)/, // Twitter status URL
        /id=(\w+)/, // Query parameter
        /^(\w+)$/, // Just the ID itself
      ]

      for (const pattern of urlPatterns) {
        const match = id.match(pattern)
        if (match && match[1]) {
          id = match[1]
          break
        }
      }

      // If still looks like a path, get the last segment
      if (id.includes('/')) {
        const parts = id.split('/')
        id = parts[parts.length - 1]
      }

      const apiUrl = `https://twimg-skin-cloudflare-worker.artertendean.workers.dev/?id=${id}`

      const response = await fetch(apiUrl, {
        method: 'GET',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error')
        throw new Error(`API returned ${response.status}: ${errorText}`)
      }

      const data = await response.json()

      if (!data.id || !data.thumbnail || !data.video) {
        throw new Error('Invalid response format from API')
      }

      setResult(data)
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error'
      alert(
        `Error: ${errorMessage}\n\nPlease check:\n1. The ID or URL is correct\n2. Your internet connection\n3. The API is accessible`,
      )
    } finally {
      setLoading(false)
    }
  }

  const downloadVideo = (videoUrl: string, filename: string) => {
    const link = document.createElement('a')
    link.href = videoUrl
    link.download = filename
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
            <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(6,182,212,0.5)]">
              twimg.skin
            </span>{' '}
            Downloader
          </h1>
          <p className="text-xl text-gray-400">
            Download videos from twimg.skin easily
          </p>
        </div>

        <div className="bg-slate-800 rounded-2xl shadow-2xl p-8">
          <div className="space-y-6">
            <div>
              <label
                htmlFor="url"
                className="block text-sm font-medium text-gray-300 mb-2"
              >
                URL or ID
              </label>
              <input
                id="url"
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://video.twimg.skin/e/v1771w387oqn"
                className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleDownload()}
              />
            </div>

            <button
              onClick={handleDownload}
              disabled={!url.trim() || loading}
              className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors shadow-lg"
            >
              <Download size={20} />
              {loading ? 'Fetching...' : 'Get Download Links'}
            </button>
          </div>
        </div>

        {result && (
          <div className="mt-6 bg-slate-800 rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-4">Result</h2>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-400 mb-2">Thumbnail</p>
                <img
                  src={result.thumbnail}
                  alt="Thumbnail"
                  className="w-full rounded-lg border border-slate-700"
                />
              </div>
              <button
                onClick={() => downloadVideo(result.video, `${result.id}.mp4`)}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors shadow-lg"
              >
                <Download size={20} />
                Download Video
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <p className="text-gray-400">
            Made by{' '}
            <a
              href="https://instagram.com/arter_tendean"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:text-cyan-300 transition-colors font-medium"
            >
              @arter_tendean
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
