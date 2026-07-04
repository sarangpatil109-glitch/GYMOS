import { getSettings, getStaff, getBackupHistory, getLicense, getSystemInfo } from "@shared/actions/settings"
import { SettingsForm } from "@shared/components/settings/settings-form"

export default async function SettingsPage() {
  const [
    { data: config },
    { data: staff },
    { data: backupHistory },
    { data: license },
    { data: systemInfo }
  ] = await Promise.all([
    getSettings(),
    getStaff(),
    getBackupHistory(),
    getLicense(),
    getSystemInfo()
  ])

  // Need to ensure config isn't null, fallback if necessary
  const safeConfig = config || { isDemoMode: true }
  const safeStaff = staff || []
  const safeBackupHistory = backupHistory || []
  const safeLicense = license || { status: "DEMO" }
  const safeSystemInfo = systemInfo || { status: "Unknown" }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-muted-foreground">Manage your white-label gym configuration.</p>
        </div>
      </div>
      
      <SettingsForm 
        config={safeConfig}
        staff={safeStaff}
        backupHistory={safeBackupHistory}
        license={safeLicense}
        systemInfo={safeSystemInfo}
      />
    </div>
  )
}
