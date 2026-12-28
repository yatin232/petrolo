import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { createAddress, getAddresses, updateAddress } from '../services/api.js'
import { useAuth } from './AuthContext.jsx'

const AddressContext = createContext(null)

export function formatAddress(address) {
  if (!address) return 'Select location'

  const parts = [
    address.fullAddress || address.address || address.label,
    address.city || address.locality || address.neighbourhood,
    address.state,
    address.postcode || address.pincode,
  ].filter(Boolean)

  if (parts.length === 0 && address.latitude != null && address.longitude != null) {
    return `${address.latitude}, ${address.longitude}`
  }

  return parts.join(', ')
}

export function formatShortAddress(address) {
  const text = formatAddress(address)
  if (!text || text === 'Select location') return 'Select location'

  const segments = text
    .split(',')
    .map((segment) => segment.trim())
    .filter(Boolean)

  if (segments.length <= 2) return text
  return `${segments[0]}, ${segments[1]}`
}

export function AddressProvider({ children }) {
  const { isAuthenticated, user } = useAuth()
  const [addresses, setAddresses] = useState([])
  const [currentAddress, setCurrentAddress] = useState(null)
  const [loading, setLoading] = useState(false)

  const normalizeAddress = (address) => {
    if (!address) return null

    if (typeof address === 'string') {
      return {
        id: `temp-${Date.now()}`,
        label: 'Selected location',
        fullAddress: address,
        city: '',
        state: '',
        pincode: '',
        latitude: null,
        longitude: null,
        isDefault: true,
      }
    }

    return {
      ...address,
      id: address._id || address.id,
      label: address.label || 'Home',
      fullAddress: address.fullAddress || address.address || '',
      city: address.city || '',
      state: address.state || '',
      pincode: address.pincode || address.postcode || '',
      latitude: address.latitude != null ? Number(address.latitude) : null,
      longitude: address.longitude != null ? Number(address.longitude) : null,
      isDefault: Boolean(address.isDefault),
    }
  }

  const refreshAddresses = async () => {
    if (!isAuthenticated) {
      setAddresses([])
      setCurrentAddress(null)
      return []
    }

    setLoading(true)
    try {
      const response = await getAddresses()
      const data = response?.data || response || []
      const normalized = (data || []).map(normalizeAddress)
      setAddresses(normalized)

      const preferredAddress = normalized.find((address) => address.isDefault) || normalized[0] || null
      setCurrentAddress((prev) => {
        if (!preferredAddress) return null
        if (!prev) return preferredAddress

        const prevId = prev._id || prev.id
        const sameId = normalized.find((address) => (address._id || address.id) === prevId)
        return sameId || preferredAddress
      })

      return normalized
    } catch (error) {
      console.error('Address refresh failed:', error)
      return []
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refreshAddresses()
  }, [isAuthenticated, user?._id])

  const selectAddress = (address) => {
    const normalized = normalizeAddress(address)
    setCurrentAddress(normalized)
    return normalized
  }

  const saveAddress = async (addressInput) => {
    const normalizedInput = normalizeAddress(addressInput)

    if (!normalizedInput) {
      return null
    }

    const payload = {
      label: normalizedInput.label || 'Home',
      fullAddress: normalizedInput.fullAddress || formatAddress(normalizedInput),
      city: normalizedInput.city || '',
      state: normalizedInput.state || '',
      pincode: normalizedInput.pincode || '',
      latitude: normalizedInput.latitude,
      longitude: normalizedInput.longitude,
      isDefault: true,
    }

    if (!isAuthenticated) {
      const tempAddress = {
        ...payload,
        id: `temp-${Date.now()}`,
        _id: `temp-${Date.now()}`,
      }
      setCurrentAddress(tempAddress)
      return tempAddress
    }

    const match = addresses.find((address) => {
      if (address.latitude == null || address.longitude == null) return false
      return (
        Math.abs(Number(address.latitude) - Number(payload.latitude)) < 0.0005 &&
        Math.abs(Number(address.longitude) - Number(payload.longitude)) < 0.0005
      )
    })

    let savedAddress

    if (match) {
      const response = await updateAddress(match._id || match.id, {
        ...payload,
        isDefault: true,
      })
      savedAddress = normalizeAddress(response?.data || response)
    } else {
      const response = await createAddress(payload)
      savedAddress = normalizeAddress(response?.data || response)
    }

    await refreshAddresses()
    setCurrentAddress(savedAddress)
    return savedAddress
  }

  const value = useMemo(
    () => ({
      addresses,
      currentAddress,
      loading,
      setCurrentAddress,
      selectAddress,
      refreshAddresses,
      saveAddress,
      getCurrentAddress: () => currentAddress,
    }),
    [addresses, currentAddress, loading]
  )

  return <AddressContext.Provider value={value}>{children}</AddressContext.Provider>
}

export function useAddress() {
  const context = useContext(AddressContext)
  if (!context) {
    throw new Error('useAddress must be used within AddressProvider')
  }
  return context
}
