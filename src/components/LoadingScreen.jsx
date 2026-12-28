import { Droplet } from 'lucide-react'

export default function LoadingScreen({ message = "Fueling up..." }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4 animate-pulse">
        <h1 className="font-display text-2xl font-bold text-ink-900 tracking-widest">PETROLO</h1>
        
        <div className="text-amber-500">
          <Droplet size={32} />
        </div>
        
        <p className="font-mono text-sm text-ink-600">{message}</p>
        
        <div className="relative h-2 w-48 overflow-hidden rounded-full bg-ink-100">
          <div className="fuel-bar absolute h-full rounded-full bg-amber-500"></div>
        </div>
      </div>
    </div>
  )
}
