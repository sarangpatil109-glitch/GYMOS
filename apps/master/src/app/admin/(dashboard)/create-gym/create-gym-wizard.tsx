"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { Button } from "@shared/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@shared/components/ui/card"
import { Input } from "@shared/components/ui/input"
import { Label } from "@shared/components/ui/label"
import { Checkbox } from "@shared/components/ui/checkbox"
import { toast } from "sonner"
import { ChevronRight, ChevronLeft, Save, Loader2, Wand2, Upload } from "lucide-react"
import { generateGymSoftware, generateLicenseKey } from "@/app/actions/admin"

export function CreateGymWizard() {
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [generatingLicense, setGeneratingLicense] = useState(false)

  // Form State
  const [formData, setFormData] = useState({
    // Step 1: Info
    gymName: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    website: "",
    gstNumber: "",
    
    // Step 2: Branding
    logoUrl: "/logo.svg",
    primaryColor: "orange",
    secondaryColor: "",
    
    // Step 3: Config
    licenseKey: "",
    isDemoMode: true,
    defaultTheme: "dark",
    currency: "INR",
    supportWhatsApp: "+919876543210",
    version: "1.0.0"
  })

  const updateForm = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const generateLicense = async () => {
    setGeneratingLicense(true)
    const res = await generateLicenseKey()
    setGeneratingLicense(false)
    if (res.success && res.licenseKey) {
      updateForm("licenseKey", res.licenseKey)
      toast.success("License generated successfully")
    } else {
      toast.error(res.error || "Failed to generate license")
    }
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingLogo(true)
    try {
      const body = new FormData()
      body.append("file", file)
      const res = await fetch("/api/upload", { method: "POST", body })
      const data = await res.json()
      if (data.success) {
        updateForm("logoUrl", data.url)
        toast.success("Logo uploaded successfully")
      } else {
        toast.error(data.error || "Failed to upload logo")
      }
    } catch {
      toast.error("Failed to upload logo")
    } finally {
      setUploadingLogo(false)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const handleGenerate = async () => {
    setLoading(true)
    try {
      const res = await generateGymSoftware(formData)
      if (res.success) {
        toast.success("GymOS generated successfully!")
        router.push("/admin/customers")
      } else {
        toast.error(res.error || "Generation failed")
      }
    } catch (err) {
      toast.error("An unexpected error occurred")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="max-w-4xl border-primary/20 shadow-md">
      <CardHeader className="bg-muted/30 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>
              {step === 1 && "Step 1: Gym Information"}
              {step === 2 && "Step 2: Branding"}
              {step === 3 && "Step 3: Software Configuration"}
              {step === 4 && "Step 4: Review & Generate"}
            </CardTitle>
            <CardDescription>
              {step === 1 && "Enter the customer's basic business details."}
              {step === 2 && "Configure the visual appearance of their software."}
              {step === 3 && "Set up system settings and generate their license."}
              {step === 4 && "Review details and generate the final ZIP package."}
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3, 4].map(s => (
              <div 
                key={s} 
                className={`size-8 rounded-full flex items-center justify-center font-bold text-sm ${step === s ? "bg-primary text-primary-foreground" : step > s ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"}`}
              >
                {s}
              </div>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label>Gym Name *</Label>
              <Input 
                value={formData.gymName} 
                onChange={e => updateForm("gymName", e.target.value)} 
                placeholder="e.g. Iron Forge Fitness" 
              />
            </div>
            <div className="space-y-2">
              <Label>Owner Name *</Label>
              <Input 
                value={formData.ownerName} 
                onChange={e => updateForm("ownerName", e.target.value)} 
                placeholder="e.g. John Doe" 
              />
            </div>
            <div className="space-y-2">
              <Label>Phone Number *</Label>
              <Input 
                value={formData.phone} 
                onChange={e => updateForm("phone", e.target.value)} 
                placeholder="+1 234 567 8900" 
              />
            </div>
            <div className="space-y-2">
              <Label>Email Address *</Label>
              <Input 
                type="email"
                value={formData.email} 
                onChange={e => updateForm("email", e.target.value)} 
                placeholder="john@example.com" 
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Physical Address</Label>
              <Input 
                value={formData.address} 
                onChange={e => updateForm("address", e.target.value)} 
                placeholder="123 Fitness St, City" 
              />
            </div>
            <div className="space-y-2">
              <Label>Website (Optional)</Label>
              <Input 
                value={formData.website} 
                onChange={e => updateForm("website", e.target.value)} 
                placeholder="https://..." 
              />
            </div>
            <div className="space-y-2">
              <Label>GST Number (Optional)</Label>
              <Input 
                value={formData.gstNumber} 
                onChange={e => updateForm("gstNumber", e.target.value)} 
                placeholder="GSTIN..." 
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex gap-2">
                  <Input
                    value={formData.logoUrl}
                    onChange={e => updateForm("logoUrl", e.target.value)}
                    readOnly
                  />
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/svg+xml,image/webp"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="shrink-0"
                    disabled={uploadingLogo}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {uploadingLogo ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                    Upload
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Default: /logo.svg — every generated ZIP ships with this logo.</p>
              </div>
              
              <div className="space-y-2">
                <Label>Primary Theme Color</Label>
                <select 
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  value={formData.primaryColor}
                  onChange={e => updateForm("primaryColor", e.target.value)}
                >
                  <option value="orange">Orange</option>
                  <option value="blue">Blue</option>
                  <option value="emerald">Emerald</option>
                  <option value="rose">Rose</option>
                  <option value="violet">Violet</option>
                </select>
              </div>
            </div>
            
            <div className="border rounded-lg p-6 bg-muted/20 flex flex-col items-center justify-center space-y-4">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Live Preview</h3>
              <div className="relative size-24 rounded-full bg-background border shadow-sm p-4">
                <Image
                  src={formData.logoUrl}
                  alt="Gym logo preview"
                  fill
                  unoptimized
                  className="object-contain p-4"
                />
              </div>
              <Button style={{ backgroundColor: `var(--${formData.primaryColor}-500, #f97316)` }} className="w-full text-white">
                Primary Button
              </Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2 p-4 border rounded-lg bg-primary/5 border-primary/20">
              <Label className="text-primary font-bold">Software License Key</Label>
              <div className="flex gap-2 mt-2">
                <Input 
                  value={formData.licenseKey} 
                  readOnly 
                  className="font-mono text-lg bg-background"
                  placeholder="GYMOS-YYYY-XXXXXXXX"
                />
                <Button onClick={generateLicense} className="shrink-0" disabled={generatingLicense}>
                  {generatingLicense ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                  Generate
                </Button>
              </div>
            </div>

            <div className="space-y-4 border rounded-lg p-4 bg-muted/10">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="demo-mode" 
                  checked={formData.isDemoMode}
                  onCheckedChange={(checked) => updateForm("isDemoMode", checked)}
                />
                <label
                  htmlFor="demo-mode"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  Enable Demo Mode by Default
                </label>
              </div>
              <p className="text-xs text-muted-foreground ml-6">
                If enabled, the customer will see the activation popup for restricted actions.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Default Theme</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.defaultTheme}
                  onChange={e => updateForm("defaultTheme", e.target.value)}
                >
                  <option value="dark">Dark Mode</option>
                  <option value="light">Light Mode</option>
                  <option value="system">System</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Currency</Label>
                <select 
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.currency}
                  onChange={e => updateForm("currency", e.target.value)}
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
              
              <div className="space-y-2">
                <Label>Support WhatsApp Number</Label>
                <Input 
                  value={formData.supportWhatsApp} 
                  onChange={e => updateForm("supportWhatsApp", e.target.value)} 
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm">
              <h3 className="font-semibold text-lg border-b pb-2 mb-4">Summary Configuration</h3>
              
              <div className="grid grid-cols-2 gap-y-4 text-sm">
                <div className="text-muted-foreground">Gym Name</div>
                <div className="font-medium text-right">{formData.gymName || "—"}</div>
                
                <div className="text-muted-foreground">Owner</div>
                <div className="font-medium text-right">{formData.ownerName || "—"}</div>
                
                <div className="text-muted-foreground">License Key</div>
                <div className="font-mono font-bold text-primary text-right">{formData.licenseKey || "Not generated!"}</div>
                
                <div className="text-muted-foreground">Demo Mode</div>
                <div className="font-medium text-right">{formData.isDemoMode ? "Enabled" : "Disabled"}</div>
              </div>
            </div>
            
            <div className="rounded-lg bg-orange-500/10 border border-orange-500/20 p-4 text-sm text-orange-700 dark:text-orange-400">
              <strong>White Label Engine Ready:</strong> Clicking &quot;Generate Software&quot; will trigger the WhiteLabelService to copy the master project, inject this configuration, and compile the final ZIP package for the customer.
            </div>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-between bg-muted/20 border-t p-6">
        <Button 
          variant="outline" 
          onClick={() => setStep(s => Math.max(1, s - 1))}
          disabled={step === 1 || loading}
        >
          <ChevronLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        
        {step < 4 ? (
          <Button onClick={() => setStep(s => Math.min(4, s + 1))}>
            Next <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleGenerate} disabled={loading || !formData.licenseKey || !formData.gymName}>
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
            Generate Software
          </Button>
        )}
      </CardFooter>
    </Card>
  )
}
