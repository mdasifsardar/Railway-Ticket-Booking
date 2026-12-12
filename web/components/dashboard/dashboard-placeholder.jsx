export function DashboardPlaceholder({ title, description }) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>

      <div className="flex min-h-64 flex-col items-center justify-center gap-1 rounded-xl border border-dashed bg-background p-8 text-center">
        <p className="text-sm font-medium">Nothing here yet</p>
        <p className="max-w-sm text-sm text-muted-foreground">
          This section is planned and will be implemented in a later step.
        </p>
      </div>
    </div>
  )
}
