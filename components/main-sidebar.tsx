"use client"

import Link from "next/link"
import { usePathname } from "next/navigation" // Import usePathname

import type React from "react"
import { cn } from "@/lib/utils"
import { CreditCard, Home, LineChart, Package, Package2, Users, Bug } from "lucide-react" // Removed Bell icon

import { Badge } from "@/components/ui/badge"
import { useSidebar } from "@/components/ui/sidebar"
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"

export function MainSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { state, isMobile, setOpenMobile } = useSidebar() // Get isMobile and setOpenMobile
  const pathname = usePathname() // Get current pathname

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false) // Close sidebar on mobile after clicking a link
    }
  }

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="mt-4">

        <div className={cn("flex items-center w-full", state === "collapsed" ? "justify-center" : "justify-between")}>
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold" onClick={handleLinkClick}>
            <Package2 className="h-6 w-6" />
            {state === "expanded" && <span className="">Loan Admin</span>}
          </Link>
          {/* Removed the notification bell button */}
        </div>
      </SidebarHeader>
       <div className="mt-6"> 
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/dashboard"}>
              <Link href="/dashboard" onClick={handleLinkClick}>
                <Home className="h-4 w-4" />
                <span>Dashboard</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/customers"}>
              <Link href="/customers" onClick={handleLinkClick}>
                <Users className="h-4 w-4" />
                <span>Customers</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/loans"}>
              <Link href="/loans" onClick={handleLinkClick}>
                <CreditCard className="h-4 w-4" />
                <span>Loans</span>
                {state === "expanded" && (
                  <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">6</Badge>
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/issues"}>
              <Link href="/issues" onClick={handleLinkClick}>
                <Bug className="h-4 w-4" />
                <span>Issues</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/analytics"}>
              <Link href="/analytics" onClick={handleLinkClick}>
                <LineChart className="h-4 w-4" />
                <span>Analytics</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton asChild isActive={pathname === "/settings"}>
              <Link href="/settings" onClick={handleLinkClick}>
                <Package className="h-4 w-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarContent>
       </div>
      <SidebarRail />
    </Sidebar>
  )
}
