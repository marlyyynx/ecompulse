import {
  LayoutDashboard,
  RotateCcw,
  Package,
  Truck,
  PhoneCall,
  MapPin,
  ShoppingCart,
  FileBarChart2,
  Plug,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const DASHBOARD_NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Returns", href: "/dashboard/returns", icon: RotateCcw },
  { label: "Products", href: "/dashboard/products", icon: Package },
  { label: "Delivery", href: "/dashboard/delivery", icon: Truck },
  { label: "Confirmation", href: "/dashboard/confirmation", icon: PhoneCall },
  { label: "Wilayas", href: "/dashboard/wilayas", icon: MapPin },
  { label: "Orders", href: "/dashboard/orders", icon: ShoppingCart },
  { label: "Reports", href: "/dashboard/reports", icon: FileBarChart2 },
  { label: "Integrations", href: "/dashboard/integrations", icon: Plug },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];
