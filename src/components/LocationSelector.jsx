import { useEffect, useRef, useState } from 'react'
import { CircleMarker, MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { Check, LocateFixed, MapPin, Navigation, Search } from 'lucide-react'
import Modal from './Modal.jsx'
import Button from './Button.jsx'
import {
  getCurrentPosition,
  reverseGeocode,
  searchAddress,
} from '../services/locationService.js'

const DEFAULT_CENTER = [28.6139, 77.2090]

function MapCenter({ center }) {
  const map = useMap()

  useEffect(() => {
    if (center) {
      map.setView(center, 14)
    }
  }, [center, map])

  return null
}

function MapSelectionHandler({ onSelectLocation }) {
  useMapEvents({
    click: (event) => onSelectLocation(event.latlng),
  })

  return null
}

export default function LocationSelector({ open, onClose, onSelect }) {
  const [query, setQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [selectedPosition, setSelectedPosition] = useState(DEFAULT_CENTER)
  const [addressText, setAddressText] = useState('New Delhi, India')
  const [accuracy, setAccuracy] = useState(null)
  const [error, setError] = useState('')
  const [gpsStatus, setGpsStatus] = useState('')
  const [isLoadingPosition, setIsLoadingPosition] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const searchTimerRef = useRef(null)

  const applyLocation = async (latitude, longitude, source = 'manual') => {
    const nextPosition = [Number(latitude), Number(longitude)]
    setSelectedPosition(nextPosition)

    try {
      const result = await reverseGeocode(latitude, longitude)
      setAddressText(result.formattedAddress || 'Selected location')
    } catch (lookupError) {
      setAddressText(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
      if (source === 'manual') {
        setError(lookupError.message)
      }
    }
  }

  const handleMapSelection = async (latlng) => {
    setError('')
    await applyLocation(latlng.lat, latlng.lng, 'manual')
  }

  const handleCurrentLocation = async () => {
    console.log('USE CURRENT LOCATION BUTTON CLICKED')
    console.log('isSecureContext:', window.isSecureContext)
    console.log('origin:', window.location.origin)

    if (!window.isSecureContext && window.location.hostname !== 'localhost') {
      const insecureMessage = 'This page is not secure enough for browser geolocation. Use http://localhost:5173 or HTTPS.'
      setError(insecureMessage)
      setGpsStatus('Insecure context')
      return
    }

    setError('')
    setIsLoadingPosition(true)
    setGpsStatus('Waiting for location permission...')

    if (navigator.permissions && navigator.permissions.query) {
      try {
        const permission = await navigator.permissions.query({ name: 'geolocation' })
        console.log('Permission state:', permission.state)
        if (permission.state === 'denied') {
          setGpsStatus('Location permission is blocked for this site. Please enable Location in Chrome Site Settings.')
          setError('Location permission is blocked for this site. Please enable Location in Chrome Site Settings.')
          setIsLoadingPosition(false)
          return
        }
      } catch (permissionError) {
        console.warn('Permission check failed:', permissionError)
      }
    }

    try {
      const position = await getCurrentPosition()
      const { latitude, longitude, accuracy: gpsAccuracy } = position.coords
      console.log('GPS SUCCESS')
      console.log('Latitude:', latitude)
      console.log('Longitude:', longitude)
      console.log('Accuracy:', gpsAccuracy)
      setAccuracy(gpsAccuracy)
      setGpsStatus('Location found')
      await applyLocation(latitude, longitude, 'gps')
    } catch (lookupError) {
      console.error('GPS ERROR')
      console.error('Code:', lookupError?.code)
      console.error('Message:', lookupError?.message)
      setError(lookupError.message)
      setGpsStatus(lookupError.message)
    } finally {
      setIsLoadingPosition(false)
    }
  }

  useEffect(() => {
    if (!open) return

    setSelectedPosition(DEFAULT_CENTER)
    setAddressText('New Delhi, India')
    setAccuracy(null)
    setError('')
    setSearchResults([])
    setMapReady(false)
    setQuery('')

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
    }
  }, [open])

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setSearchResults([])
      return
    }

    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current)
    }

    searchTimerRef.current = setTimeout(async () => {
      setIsSearching(true)
      setError('')

      try {
        const results = await searchAddress(query)
        setSearchResults(results)
      } catch (lookupError) {
        setSearchResults([])
        setError(lookupError.message)
      } finally {
        setIsSearching(false)
      }
    }, 650)

    return () => {
      if (searchTimerRef.current) {
        clearTimeout(searchTimerRef.current)
      }
    }
  }, [open, query])

  const handleSearchResult = async (result) => {
    setQuery(result.label)
    setSearchResults([])
    setError('')
    setSelectedPosition([result.latitude, result.longitude])
    setAddressText(result.display_name || result.label)
    setAccuracy(null)
  }

  const handleConfirm = async () => {
    const locationPayload = {
      label: 'Selected location',
      fullAddress: addressText || `${selectedPosition[0].toFixed(5)}, ${selectedPosition[1].toFixed(5)}`,
      city: '',
      state: '',
      pincode: '',
      latitude: Number(selectedPosition[0]),
      longitude: Number(selectedPosition[1]),
      isDefault: true,
    }

    try {
      await onSelect(locationPayload)
      onClose()
    } catch (selectionError) {
      setError(selectionError.message || 'Could not confirm this location.')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Set delivery location">
      <div className="space-y-4">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a street, area, or landmark"
            className="w-full rounded-xl border border-ink-100 bg-ink-50 py-2.5 pl-9 pr-3 text-sm text-ink-900 outline-none transition focus:border-amber-500"
          />
        </div>

        <button
          type="button"
          onClick={handleCurrentLocation}
          disabled={isLoadingPosition}
          className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-sm font-medium text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoadingPosition ? <LocateFixed size={16} className="animate-pulse" /> : <Navigation size={16} />}
          {isLoadingPosition ? 'Getting your current location...' : 'Use my current location'}
        </button>

        {(gpsStatus || error) && (
          <div className={`rounded-xl border px-3 py-2 text-xs ${error ? 'border-red-200 bg-red-50 text-red-600' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
            {gpsStatus || error}
          </div>
        )}

        {isSearching && (
          <div className="text-xs text-ink-500">Searching locations...</div>
        )}

        {searchResults.length > 0 && (
          <div className="max-h-40 space-y-1 overflow-y-auto rounded-xl border border-ink-100 bg-ink-50 p-1">
            {searchResults.map((result) => (
              <button
                key={result.id}
                type="button"
                onClick={() => handleSearchResult(result)}
                className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-ink-600 transition hover:bg-white"
              >
                <MapPin size={14} className="mt-0.5 text-ink-400" />
                <span>{result.label}</span>
              </button>
            ))}
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-ink-100 bg-ink-50">
          <MapContainer
            center={selectedPosition}
            zoom={13}
            scrollWheelZoom={true}
            className="h-60 w-full"
            whenReady={() => setMapReady(true)}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapCenter center={selectedPosition} />
            <MapSelectionHandler onSelectLocation={handleMapSelection} />
            <CircleMarker center={selectedPosition} radius={9} pathOptions={{ color: '#FF8A1E', fillColor: '#FF8A1E', fillOpacity: 0.9 }} />
            <Marker draggable={true} position={selectedPosition} eventHandlers={{ dragend: (event) => { const { lat, lng } = event.target.getLatLng(); handleMapSelection({ lat, lng }) } }} />
          </MapContainer>
        </div>

        <div className="space-y-2 rounded-xl border border-ink-100 bg-ink-50 p-3">
          <div className="flex items-start gap-2">
            <MapPin size={15} className="mt-0.5 text-amber-600" />
            <p className="text-sm text-ink-700">{addressText}</p>
          </div>

          {accuracy !== null && (
            <p className="text-xs text-ink-500">
              Location accuracy: approximately {Math.round(accuracy)} m
            </p>
          )}

          <div className="flex items-center justify-between gap-2 text-xs text-ink-500">
            <span>Latitude: {selectedPosition[0].toFixed(5)}</span>
            <span>Longitude: {selectedPosition[1].toFixed(5)}</span>
          </div>
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" fullWidth icon={Check} onClick={handleConfirm}>
            Confirm location
          </Button>
        </div>
      </div>
    </Modal>
  )
}
