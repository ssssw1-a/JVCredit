import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  className?: string;
  variant?: "default" | "primary" | "secondary" | "accent";
}

export function StatCard({ 
  title, 
  value, 
  icon: Icon, 
  trend, 
  trendUp, 
  className,
  variant = "default" 
}: StatCardProps) {
  
  const variants = {
    default: "bg-card border-border/50 hover:border-border",
    primary: "bg-gradient-to-br from-primary to-primary/90 text-primary-foreground border-transparent",
    secondary: "bg-secondary/50 border-secondary hover:bg-secondary/70",
    accent: "bg-accent/10 border-accent/20 text-accent-foreground"
  };

  const iconColors = {
    default: "text-primary bg-primary/10",
    primary: "text-primary-foreground bg-white/20",
    secondary: "text-foreground bg-background",
    accent: "text-accent bg-accent/20"
  };

  return (
    <Card className={cn(
      "shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-1",
      variants[variant],
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className={cn(
              "text-sm font-medium mb-1",
              variant === "primary" ? "text-primary-foreground/80" : "text-muted-foreground"
            )}>
              {title}
            </p>
            <h3 className={cn(
              "text-3xl font-display font-bold",
              variant === "primary" ? "text-white" : "text-foreground"
            )}>
              {value}
            </h3>
          </div>
          <div className={cn("p-3 rounded-xl", iconColors[variant])}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
        
        {trend && (
          <div className="mt-4 flex items-center text-xs">
            <span className={cn(
              "font-medium px-2 py-0.5 rounded-full mr-2",
              trendUp 
                ? (variant === "primary" ? "bg-white/20 text-white" : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400")
                : (variant === "primary" ? "bg-white/20 text-white" : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400")
            )}>
              {trend}
            </span>
            <span className={variant === "primary" ? "text-white/60" : "text-muted-foreground"}>vs mes anterior</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
