import { useEffect, useState } from 'react'

export type DetectedPlatform =
  | 'macos_arm64'
  | 'macos_x86_64'
  | 'win'
  | 'linux'
  | 'android'
  | 'ios'

export type DesktopTabKey = 'macos_arm64' | 'macos_x86_64' | 'win' | 'linux'

interface NavigatorUAData {
  platform?: string
  getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }>
}

function detectMacArmViaWebGL(): boolean | null {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
    if (!gl) return null
    const debugInfo = (gl as WebGLRenderingContext).getExtension('WEBGL_debug_renderer_info')
    if (!debugInfo) return null
    const renderer = String(
      (gl as WebGLRenderingContext).getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || ''
    )
    if (/Apple\s+M\d|Apple\s+GPU/i.test(renderer)) return true
    if (/Intel|AMD|Radeon|NVIDIA/i.test(renderer)) return false
    return null
  } catch {
    return null
  }
}

function detectInitialPlatform(): DetectedPlatform {
  if (typeof navigator === 'undefined') return 'macos_arm64'
  const ua = navigator.userAgent || ''
  const platform = navigator.platform || ''

  if (/Android/i.test(ua)) return 'android'
  if (/iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios'
  }
  if (/Win/i.test(ua) || /Win/i.test(platform)) return 'win'
  if (/Mac/i.test(ua) || /Mac/i.test(platform)) {
    const isArm = detectMacArmViaWebGL()
    return isArm === false ? 'macos_x86_64' : 'macos_arm64'
  }
  if (/Linux/i.test(ua) || /Linux/i.test(platform)) return 'linux'
  return 'win'
}

export function usePlatformDetect() {
  const [platform, setPlatform] = useState<DetectedPlatform>(detectInitialPlatform)
  const [isWeChat] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? /MicroMessenger/i.test(navigator.userAgent || '') : false
  )

  useEffect(() => {
    const uaData = (navigator as Navigator & { userAgentData?: NavigatorUAData }).userAgentData
    if (!uaData?.getHighEntropyValues) return

    const isMac = /mac/i.test(uaData.platform || navigator.platform || '')
    if (!isMac) return

    uaData
      .getHighEntropyValues(['architecture'])
      .then((values) => {
        if (!values.architecture) return
        if (values.architecture.toLowerCase().includes('arm')) {
          setPlatform('macos_arm64')
        } else if (values.architecture.toLowerCase().includes('x86')) {
          setPlatform('macos_x86_64')
        }
      })
      .catch(() => {})
  }, [])

  const initialDesktopTab: DesktopTabKey =
    platform === 'macos_arm64' ||
    platform === 'macos_x86_64' ||
    platform === 'win' ||
    platform === 'linux'
      ? platform
      : 'macos_arm64'

  return { platform, initialDesktopTab, isWeChat }
}
