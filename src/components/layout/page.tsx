import { cn } from "@/lib/utils";

export function PageHeader({
  icon,
  title,
  description,
  actions,
}: {
  icon: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 max-md:mb-4">
      <div className="mb-2 text-4xl leading-none max-md:hidden">{icon}</div>
      <div className="flex flex-wrap items-center justify-between md:items-end gap-x-4 gap-y-2">
        <h1 className="min-w-0 text-2xl font-bold tracking-tight md:text-3xl">
          <span className="mr-2 md:hidden">{icon}</span>
          {title}
        </h1>
        {actions && <div className="flex flex-wrap items-center justify-end gap-1">{actions}</div>}
      </div>
      {description && <p className="mt-1 text-muted-foreground">{description}</p>}
    </div>
  );
}

export function PageContainer({ children, wide, className }: { children: React.ReactNode; wide?: boolean; className?: string }) {
  return (
    <div className={cn("mx-auto px-4 pb-8 pt-5 md:px-12 md:pb-24 md:pt-14", wide ? "max-w-[1400px]" : "max-w-4xl", className)}>{children}</div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-border px-4 py-12 text-center md:px-6">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-1 text-sm text-muted-foreground">{children}</div>}
    </div>
  );
}
