import { CreateGymWizard } from "./create-gym-wizard"

export default function CreateGymPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Create Customer Gym</h2>
        <p className="text-muted-foreground mt-1">
          Generate a new white-labeled GymOS installation.
        </p>
      </div>
      
      <CreateGymWizard />
    </div>
  )
}
