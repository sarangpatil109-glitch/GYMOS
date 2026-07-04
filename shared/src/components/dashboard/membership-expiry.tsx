"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@shared/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@shared/components/ui/avatar"
import { Button } from "@shared/components/ui/button"
import { Clock, PartyPopper } from "lucide-react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { useDemo } from "@shared/providers/demo-provider"
import type { ExpiringMember } from "@shared/actions/dashboard"

interface MembershipExpiryProps {
  members: ExpiringMember[]
}

export function MembershipExpiry({ members }: MembershipExpiryProps) {
  const router = useRouter()
  const { isDemoMode, showActivationPopup } = useDemo()

  const handleRenew = (memberId: string) => {
    if (isDemoMode) {
      showActivationPopup()
      return
    }
    router.push(`/members/${memberId}`)
  }

  return (
    <Card className="h-full border-rose-500/15">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-rose-500">
          <Clock className="size-4.5" />
          Expiring Soon
        </CardTitle>
        <CardDescription>Memberships expiring in the next 5 days</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {members.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center text-muted-foreground">
            <PartyPopper className="size-8 opacity-30" />
            <span className="text-sm">No memberships expiring soon</span>
          </div>
        ) : (
          members.map((member, index) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="flex items-center justify-between gap-4 rounded-xl border border-border/70 p-3 transition-colors hover:bg-muted/30"
            >
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src={member.photo || ""} />
                  <AvatarFallback className="bg-rose-500/10 text-rose-500">
                    {member.fullName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{member.fullName}</span>
                  <span className="text-xs text-muted-foreground">{member.membershipPlan}</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end">
                  <span className={`text-sm font-bold ${member.daysLeft === 0 ? "text-rose-500" : "text-amber-500"}`}>
                    {member.daysLeft === 0 ? "Today" : `${member.daysLeft} days`}
                  </span>
                  <span className="text-xs text-muted-foreground">Left</span>
                </div>
                <Button
                  size="sm"
                  variant={member.daysLeft === 0 ? "destructive" : "outline"}
                  onClick={() => handleRenew(member.id)}
                >
                  Renew
                </Button>
              </div>
            </motion.div>
          ))
        )}
      </CardContent>
    </Card>
  )
}
