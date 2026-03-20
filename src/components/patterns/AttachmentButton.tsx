import type { ReactNode } from "react";
import { Download } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface AttachmentButtonProps extends ButtonProps {
  children: ReactNode;
  icon?: ReactNode;
}

export function AttachmentButton({
  children,
  icon,
  variant = "outline",
  ...props
}: AttachmentButtonProps) {
  return (
    <Button variant={variant} {...props}>
      {icon ?? <Download className="h-4 w-4" />}
      {children}
    </Button>
  );
}
