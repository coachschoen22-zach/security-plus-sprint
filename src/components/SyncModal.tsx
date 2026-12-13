import { useState } from 'react'
import { exportBundle, parseImportText, toCompactCode } from '../lib/storage'
import { useProgress } from '../state/progress'
import { Button, Modal } from './ui'

export function SyncModal({ onClose }: { onClose: () => void }) {
  const { progress, replaceProgress, resetProgress } = useProgress()
  const [text, setText] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)

  async function copyCode() {
    setError(null)
    try {
      const code = await toCompactCode(progress)
      await navigator.clipboard.writeText(code)
      setMessage('Compact code copied. Paste it on the other device.')
    } catch {
      setError('Could not copy. Use the JSON download instead.')
    }
  }

  function download() {
    const blob = new Blob([JSON.stringify(exportBundle(progress), null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'secplus-sy0801-progress.json'
    link.click()
    URL.revokeObjectURL(url)
    setMessage('JSON file downloaded.')
    setError(null)
  }

  async function importText(raw: string) {
    const next = await parseImportText(raw)
    if (!next) {
      setError('That text is not a Security+ Sprint progress file or compact code.')
      setMessage(null)
      return
    }
    replaceProgress(next)
    setMessage('Progress replaced on this device.')
    setError(null)
  }

  return (
    <Modal title="Sync progress" onClose={onClose}>
      <p className="text-sm leading-relaxed text-muted">
        Progress stays in this browser. Copy a compact code or a JSON file to move it between a work PC, a home PC, and a phone. Import replaces the progress on the device you are using. No account is required.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => void copyCode()}>Copy compact code</Button>
        <Button variant="ghost" onClick={download}>
          Download JSON
        </Button>
      </div>
      <label className="mt-4 block text-sm font-medium" htmlFor="import-code">
        Paste a code or JSON
      </label>
      <textarea
        id="import-code"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="mt-1 h-28 w-full rounded-md border border-line bg-bg p-2 font-mono text-xs"
        placeholder="SPZ1.… or the JSON file contents"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => void importText(text)} disabled={!text.trim()}>
          Import and replace
        </Button>
        <label className="cursor-pointer text-sm text-muted underline">
          Upload JSON
          <input
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return
              void file.text().then((raw) => importText(raw))
              event.target.value = ''
            }}
          />
        </label>
      </div>
      {message && <p className="mt-3 text-sm text-pass">{message}</p>}
      {error && <p className="mt-3 text-sm text-fail">{error}</p>}
      <div className="mt-6 border-t border-line pt-4">
        {confirmReset ? (
          <div className="space-y-2">
            <p className="text-sm">This clears the diagnostic, cards, exams, labs, and the sprint checkboxes on this device.</p>
            <div className="flex gap-2">
              <Button variant="danger" onClick={() => { resetProgress(); onClose() }}>
                Clear progress
              </Button>
              <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <button className="text-sm text-fail" onClick={() => setConfirmReset(true)}>
            Clear progress on this device
          </button>
        )}
      </div>
    </Modal>
  )
}
