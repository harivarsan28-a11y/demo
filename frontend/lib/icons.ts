import {
  BarChart3, Brush, Camera, Code2, Database, Gauge, Globe2, Layers, LayoutGrid, Lightbulb, Megaphone, MessageSquare,
  Monitor, Palette, PenTool, Rocket, Search, Server, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Wand2, Zap,
  type LucideIcon,
} from "lucide-react";

const map: Record<string, LucideIcon> = {
  BarChart3, Brush, Camera, Code2, Database, Gauge, Globe2, Layers, LayoutGrid, Lightbulb, Megaphone, MessageSquare,
  Monitor, Palette, PenTool, Rocket, Search, Server, ShieldCheck, ShoppingCart, Smartphone, Sparkles, Wand2, Zap,
};

/** Icon component for a name chosen in the admin (falls back to Sparkles). */
export const iconOf = (name: string): LucideIcon => map[name] ?? Sparkles;
