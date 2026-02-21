
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { GraduationCap, LayoutDashboard, ClipboardList, TrendingUp, History, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, useUser } from "@/firebase";
import { signOut } from "firebase/auth";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export function Nav() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/assessment", label: "New Assessment", icon: ClipboardList },
    { href: "/history", label: "Progress History", icon: History },
    { href: "/roadmap", label: "My Roadmap", icon: TrendingUp },
  ];

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t md:relative md:border-t-0 md:bg-transparent md:flex md:flex-col md:w-64 md:min-h-screen p-4">
      <div className="hidden md:flex items-center gap-2 mb-8 px-2">
        <div className="bg-primary p-1.5 rounded-lg">
          <GraduationCap className="text-white h-6 w-6" />
        </div>
        <span className="font-headline font-bold text-xl tracking-tight text-primary">PlacementPro</span>
      </div>

      <ul className="flex justify-around md:flex-col md:gap-2 mb-auto">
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

      <div className="hidden md:block mt-8 pt-4 border-t">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="w-full flex items-center justify-start gap-3 px-2 h-12 rounded-xl">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-white text-xs">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start overflow-hidden">
                <span className="text-sm font-semibold truncate w-full">{user?.email}</span>
                <span className="text-[10px] text-muted-foreground">Student Profile</span>
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-xl">
            <DropdownMenuLabel>Account Settings</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => router.push('/dashboard')} className="cursor-pointer">
              <LayoutDashboard className="mr-2 h-4 w-4" /> Dashboard
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-destructive cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
