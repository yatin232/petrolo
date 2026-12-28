const NOMINATIM_BASE_URL = 'https://nominatim.openstreetmap.org'

function buildHeaders() {
  return {
    Accept: 'application/json',
    'Accept-Language': 'en-IN',
    'User-Agent': 'PETROLO/1.0 (location feature; contact: support@petrolo.app)',
  }
}

export function getCurrentPosition() {
  if (!navigator || !navigator.geolocation) {
    return Promise.reject(new Error('Your browser does not support geolocation.'))
  }

  console.log('Requesting browser GPS...')

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        console.log('GPS success...')
        resolve(position)
      },
      (error) => {
        console.log('GPS error...')
        const messages = {
          1: 'Location permission denied. Please allow location access or search manually.',
          2: 'Location is unavailable right now. Please try again or search manually.',
          3: 'Location request timed out. Please try again or search manually.',
        }

        const message = messages[error.code] || 'Unable to detect your current location.'
        console.error('Geolocation error:', error?.name, message, error?.code)
        const enriched = new Error(message)
        enriched.code = error.code
        enriched.name = error.name
        reject(enriched)
      },
      {
        enableHighAccuracy: true,
        timeout: 30000,
        maximumAge: 0,
      }
    )
  })
}

export async function reverseGeocode(latitude, longitude) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude),
    format: 'jsonv2',
    addressdetails: '1',
    zoom: '18',
  })

  const response = await fetch(`${NOMINATIM_BASE_URL}/reverse?${params.toString()}`, {
    headers: buildHeaders(),
  })

  if (!response.ok) {
    throw new Error('Unable to reverse geocode the selected location.')
  }

  const data = await response.json()
  const address = data.address || {}

  return {
    formattedAddress:
      data.display_name ||
      [
        address.house_number,
        address.road,
        address.neighbourhood,
        address.village,
        address.city || address.town || address.municipality,
        address.state,
        address.country,
      ]
        .filter(Boolean)
        .join(', '),
    houseNumber: address.house_number || '',
    road: address.road || '',
    neighbourhood: address.neighbourhood || address.suburb || '',
    city: address.city || address.town || address.village || address.municipality || '',
    state: address.state || '',
    postcode: address.postcode || '',
    country: address.country || '',
    latitude: Number(latitude),
    longitude: Number(longitude),
  }
}

export async function searchAddress(query) {
  const cleanQuery = query.trim()

  if (!cleanQuery) {
    return []
  }

  const params = new URLSearchParams({
    q: cleanQuery,
    format: 'jsonv2',
    addressdetails: '1',
    limit: '5',
  })

  const response = await fetch(`${NOMINATIM_BASE_URL}/search?${params.toString()}`, {
    headers: buildHeaders(),
  })

  if (!response.ok) {
    throw new Error('Unable to search addresses right now.')
  }

  const data = await response.json()

  return (data || []).map((item) => ({
    id: item.place_id,
    label: item.display_name,
    latitude: Number(item.lat),
    longitude: Number(item.lon),
    address: item.address || {},
    display_name: item.display_name,
  }))
}
