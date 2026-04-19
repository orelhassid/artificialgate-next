import type { ElementType } from "react";
import {
  Sparkles,
  LayoutGrid,
  Briefcase,
  Mail,
  Megaphone,
  PenTool,
  Terminal,
  FileText,
  Zap,
  MessageSquare,
  LayoutTemplate,
  User,
  Settings,
} from "lucide-react";

const ICON_MAP: Record<string, ElementType> = {
  sparkles: Sparkles,
  layoutgrid: LayoutGrid,
  briefcase: Briefcase,
  mail: Mail,
  megaphone: Megaphone,
  pentool: PenTool,
  terminal: Terminal,
  filetext: FileText,
  zap: Zap,
  messagesquare: MessageSquare,
  layouttemplate: LayoutTemplate,
  user: User,
  settings: Settings,
};

export function getTemplateIconComponent(iconKey?: string | null): ElementType {
  const normalized = (iconKey || "sparkles").toLowerCase().replace(/[-_]/g, "");
  return ICON_MAP[normalized] || Sparkles;
}
