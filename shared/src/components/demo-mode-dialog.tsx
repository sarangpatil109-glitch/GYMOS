"use client"

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@shared/components/ui/dialog"
import { Button } from "@shared/components/ui/button"
import { Rocket, MessageCircle, Check } from "lucide-react"
import { Separator } from "@shared/components/ui/separator"
import type { ActivationConfig } from "@shared/providers/demo-provider"

interface DemoModeDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  config: ActivationConfig
}

export function DemoModeDialog({ open, onOpenChange, config }: DemoModeDialogProps) {
  const {
    offerTitle,
    price,
    currency,
    priceSuffix,
    supportWhatsApp,
    benefits,
  } = config

  const whatsappHref = supportWhatsApp
    ? `https://wa.me/${supportWhatsApp.replace(/\D/g, "")}`
    : "#"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] border-primary/20 overflow-hidden p-0">
        {/* Header gradient */}
        <div className="bg-gradient-to-b from-primary/10 to-background p-6 text-center">
          <div className="mx-auto size-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 ring-8 ring-primary/5">
            <Rocket className="size-8 text-primary" />
          </div>
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-3xl font-extrabold tracking-tight">
              🚀 You&apos;re One Step Away
            </DialogTitle>
            <DialogDescription className="text-base font-medium">
              Everything is ready. Activate GymOS to unlock all premium features.
            </DialogDescription>
          </DialogHeader>
        </div>

        {/* Pricing card */}
        <div className="px-6 py-4">
          <div className="rounded-xl border bg-card text-card-foreground shadow-sm flex items-center justify-between p-4 mb-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                {offerTitle}
              </p>
              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black">{currency}{price.toLocaleString()}</span>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-primary/10 text-primary">
                {priceSuffix}
              </span>
            </div>
          </div>

          {/* Benefits */}
          {benefits.length > 0 && (
            <div className="space-y-3 mb-2">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Everything Included
              </h4>
              <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm font-medium">
                {benefits.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <Check className="size-4 text-primary shrink-0" />
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <Separator />

        {/* Footer actions */}
        <DialogFooter className="flex-col sm:flex-col gap-3 p-6 pt-4 bg-muted/30">
          <Button
            id="activate-now-btn"
            className="w-full text-lg h-12 shadow-md hover:shadow-lg transition-all"
            onClick={() => onOpenChange(false)}
          >
            Activate Now
          </Button>
          <div className="grid grid-cols-2 gap-3 w-full">
            {supportWhatsApp && (
              <Button
                id="chat-whatsapp-btn"
                variant="outline"
                className="w-full h-12 gap-2 border-green-200 hover:bg-green-50 dark:hover:bg-green-950/30 text-green-700 dark:text-green-500"
                nativeButton={false}
                render={<a href={whatsappHref} target="_blank" rel="noopener noreferrer" />}
              >
                <MessageCircle className="size-5" />
                Chat on WhatsApp
              </Button>
            )}
            <Button
              id="close-activation-btn"
              variant="ghost"
              className="w-full h-12"
              onClick={() => onOpenChange(false)}
            >
              Maybe Later
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
