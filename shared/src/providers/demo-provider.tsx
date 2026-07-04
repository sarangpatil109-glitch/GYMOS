"use client"

import React, { createContext, useContext, useState, ReactNode, useEffect } from "react"
import { DemoModeDialog } from "@shared/components/demo-mode-dialog"
import { toast } from "sonner"

export interface ActivationConfig {
  offerTitle: string
  price: number
  currency: string
  priceSuffix: string
  supportWhatsApp: string
  benefits: string[]
}

interface DemoContextType {
  isDemoMode: boolean
  showActivationPopup: () => void
  withGuard: <T extends (...args: any[]) => any>(action: T) => T
}

const DemoContext = createContext<DemoContextType | undefined>(undefined)

export function DemoProvider({
  children,
  initialIsDemoMode,
  activationConfig,
  forceDisabled = false,
}: {
  children: ReactNode
  initialIsDemoMode: boolean
  activationConfig: ActivationConfig
  /**
   * Master Software passes `true` here so demo mode can never activate,
   * no matter what GymSetting.isDemoMode or the License row says. Every
   * consumer of useDemo() — withGuard(), showActivationPopup(), isDemoMode —
   * becomes a permanent no-op/false, and the activation dialog is never
   * mounted at all.
   */
  forceDisabled?: boolean
}) {
  const [isDemoMode] = useState(forceDisabled ? false : initialIsDemoMode)
  const [isPopupOpen, setIsPopupOpen] = useState(false)

  const showActivationPopup = () => {
    if (forceDisabled) return
    setIsPopupOpen(true)
  }

  useEffect(() => {
    if (forceDisabled) return
    const originalError = toast.error
    
    // Intercept toast.error to automatically show the popup instead of an error message
    toast.error = (message, data) => {
      if (message === "DEMO_MODE_RESTRICTED") {
        setIsPopupOpen(true)
        return ""
      }
      return originalError(message, data)
    }

    return () => {
      toast.error = originalError
    }
  }, [forceDisabled])

  const withGuard = <T extends (...args: any[]) => any>(action: T): T => {
    return ((...args: Parameters<T>) => {
      if (isDemoMode) {
        showActivationPopup()
        return
      }
      return action(...args)
    }) as T
  }

  return (
    <DemoContext.Provider value={{ isDemoMode, showActivationPopup, withGuard }}>
      {children}
      {!forceDisabled && (
        <DemoModeDialog
          open={isPopupOpen}
          onOpenChange={setIsPopupOpen}
          config={activationConfig}
        />
      )}
    </DemoContext.Provider>
  )
}

export function useDemo() {
  const context = useContext(DemoContext)
  if (!context) {
    throw new Error("useDemo must be used within a DemoProvider")
  }
  return context
}
