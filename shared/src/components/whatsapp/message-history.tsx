import { Card, CardContent, CardHeader, CardTitle } from "@shared/components/ui/card"
import { Badge } from "@shared/components/ui/badge"
import { format } from "date-fns"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from "@shared/components/ui/table"
import { MessageCircle, CheckCircle, XCircle, Clock } from "lucide-react"

interface Log {
  id: string
  member: { fullName: string; phone: string }
  templateType: string
  body: string
  status: string
  createdAt: Date
}

interface MessageHistoryProps {
  logs: Log[]
}

const STATUS_META: Record<string, { color: string; icon: React.ReactNode }> = {
  SENT:      { color: "bg-emerald-500/10 text-emerald-500", icon: <CheckCircle className="size-3" /> },
  PREPARED:  { color: "bg-amber-500/10 text-amber-500",    icon: <Clock className="size-3" /> },
  FAILED:    { color: "bg-rose-500/10 text-rose-500",       icon: <XCircle className="size-3" /> },
  CANCELLED: { color: "bg-muted text-muted-foreground",     icon: <XCircle className="size-3" /> },
}

const TYPE_LABELS: Record<string, string> = {
  WELCOME: "Welcome", RENEWAL: "Renewal", PAYMENT: "Payment",
  BIRTHDAY: "Birthday", CUSTOM: "Custom",
}

export function MessageHistory({ logs }: MessageHistoryProps) {
  if (logs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <MessageCircle className="size-5 text-primary" /> Message History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
            <MessageCircle className="size-10 mb-2 opacity-20" />
            <p>No messages prepared yet.</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageCircle className="size-5 text-primary" /> Message History
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Member</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Preview</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {logs.map(log => {
              const meta = STATUS_META[log.status] ?? STATUS_META.PREPARED
              return (
                <TableRow key={log.id} className="hover:bg-muted/30 transition-colors">
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium text-sm">{log.member.fullName}</span>
                      <span className="text-xs text-muted-foreground">{log.member.phone}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="font-normal text-xs">{TYPE_LABELS[log.templateType] ?? log.templateType}</Badge>
                  </TableCell>
                  <TableCell>
                    <p className="text-xs text-muted-foreground max-w-[200px] truncate">{log.body}</p>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`${meta.color} gap-1 text-xs`}>
                      {meta.icon}{log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {format(new Date(log.createdAt), "MMM d, h:mm a")}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
