"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GraduationCap, LayoutDashboard, ClipboardList, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";

export function Nav() {
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/assessment", label: "Assessment", icon: ClipboardList },
    { href: "/roadmap", label: "Roadmap", icon: TrendingUp },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t md:relative md:border-t-0 md:bg-transparent md:flex md:flex-col md:w-64 md:min-h-screen p-4">
      <div className="hidden md:flex items-center gap-2 mb-8 px-2">
        <div className="bg-primary p-1.5 rounded-lg">
          <GraduationCap className="text-white h-6 w-6" />
        </div>
        <span className="font-headline font-bold text-xl tracking-tight text-primary">PlacementPro</span>
      </div>

      <ul className="flex justify-around md:flex-col md:gap-2">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className={cn(
                "flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:px-4 md:py-3 rounded-xl transition-all",
                pathname === item.href
                  ? "text-primary bg-primary/10 font-semibold"
                  : "text-muted-foreground hover:bg-accent/10 hover:text-accent"
              )}
            >
              <item.icon className="h-5 w-5" />
              <span className="text-[10px] md:text-sm">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}