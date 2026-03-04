import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { usePWAInstall } from "@/hooks/usePWAInstall";

export function InstallAppButton() {
  const { canInstall, install } = usePWAInstall();

  if (!canInstall) return null;

  return (
    <Button variant="outline" size="sm" className="gap-2" onClick={install}>
      <Download className="h-4 w-4" />
      <span className="hidden sm:inline">Baixar App</span>
    </Button>
  );
}
