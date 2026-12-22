import { useEffect, useState } from 'react'
import { ANDROID_MANIFEST_URL, DESKTOP_MANIFEST_URL } from '../config/releases'

export interface DesktopInstallerEntry {
  version?: string
  download_url: string
  sha256_url?: string
  sha256: string
}

export interface DesktopPlatformEntry {
  version: string
  download_url: string
  sha256_url?: string
  sha256: string
  installer?: DesktopInstallerEntry
}

export interface DesktopManifest {
  version: string
  build_time?: string
  win?: DesktopPlatformEntry
  linux?: DesktopPlatformEntry
  macos_arm64?: DesktopPlatformEntry
  macos_x86_64?: DesktopPlatformEntry
  macos?: DesktopPlatformEntry
}

export interface AndroidManifest {
  version: string
  build_time?: string
  android?: {
    version: string
    version_code?: number
    package_format?: string
    download_url: string
    apk_download_url?: string
    sha256: string
    archive_sha256?: string
  }
}

export interface ManifestState {
  desktop: DesktopManifest | null
  android: AndroidManifest | null
  loading: boolean
  desktopError: boolean
  androidError: boolean
  refetch: () => void
}

export function useManifests(): ManifestState {
  const [desktop, setDesktop] = useState<DesktopManifest | null>(null)
  const [android, setAndroid] = useState<AndroidManifest | null>(null)
  const [loading, setLoading] = useState(true)
  const [desktopError, setDesktopError] = useState(false)
  const [androidError, setAndroidError] = useState(false)
  const [reloadTick, setReloadTick] = useState(0)

  useEffect(() => {
    let active = true
    setLoading(true)
    setDesktopError(false)
    setAndroidError(false)

    const fetchJson = async <T,>(url: string): Promise<T> => {
      const response = await fetch(url, {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
      })
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`)
      }
      return (await response.json()) as T
    }

    Promise.allSettled([
      fetchJson<DesktopManifest>(DESKTOP_MANIFEST_URL),
      fetchJson<AndroidManifest>(ANDROID_MANIFEST_URL),
    ]).then(([desktopRes, androidRes]) => {
      if (!active) return
      if (desktopRes.status === 'fulfilled') {
        setDesktop(desktopRes.value)
      } else {
        setDesktopError(true)
      }
      if (androidRes.status === 'fulfilled') {
        setAndroid(androidRes.value)
      } else {
        setAndroidError(true)
      }
      setLoading(false)
    })

    return () => {
      active = false
    }
  }, [reloadTick])

  return {
    desktop,
    android,
    loading,
    desktopError,
    androidError,
    refetch: () => setReloadTick((n) => n + 1),
  }
}
