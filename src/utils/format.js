export function generateOrderId() {
  const rand = Math.floor(1000 + Math.random() * 9000)
  const ts = Date.now().toString().slice(-5)
  return `PTR-${ts}${rand}`
}

export function formatDate(isoString) {
  const d = new Date(isoString)
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function estimateArrivalWindow(minutesFromNow = 25) {
  const now = new Date()
  const arrival = new Date(now.getTime() + minutesFromNow * 60000)
  return arrival.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}
