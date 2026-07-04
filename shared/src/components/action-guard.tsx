"use client"

import React from "react"
import { useDemo } from "@shared/providers/demo-provider"

/**
 * Reusable wrapper to visually or conditionally wrap components based on demo mode.
 * Most often you will just use `const { withGuard } = useDemo(); onClick={withGuard(myAction)}`
 * but this is useful if you want to completely hide/disable a component or show a lock icon.
 */
interface ActionGuardProps {
  children: React.ReactNode
  fallback?: React.ReactNode
  // If true, will render children but intercept clicks to show popup.
  interceptClick?: boolean
}

export function ActionGuard({ children, fallback = null, interceptClick = false }: ActionGuardProps) {
  const { isDemoMode, showActivationPopup } = useDemo()

  if (isDemoMode && !interceptClick) {
    return <>{fallback}</>
  }

  if (isDemoMode && interceptClick) {
    return (
      <div onClickCapture={(e) => {
        e.stopPropagation()
        e.preventDefault()
        showActivationPopup()
      }}>
        {children}
      </div>
    )
  }

  return <>{children}</>
}
