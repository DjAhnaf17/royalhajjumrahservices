"use client";

import React from "react";
import {AlertLink} from "./alert-link";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, Store,
  BarChart3,
  Boxes,
  CalendarCheck,
  Compass,
  FolderTree,
  LayoutDashboard,
  Moon,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { sidebarRow, sidebarIdle, sidebarIdleIcon } from "@/components/admin/sidebar-styles";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchExact?: boolean;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

export function AdminSidebarNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();

  const groups: NavGroup[] = [
    {
      title: "Operations",
      items: [
        {
          href: "/admin",
          label: "Dashboard",
          icon: LayoutDashboard,
          matchExact: true,
        },
        { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
        {
          href: "/admin/inquiries",
          label: "Booking Inquiries",
          icon: CalendarCheck,
        },
        { href: "/admin/activity", label: "Order Activity", icon: Activity },
        { href: "/admin/reports", label: "Reports", icon: BarChart3 },
      ],
    },
    ...(isAdmin
      ? [
          {
            title: "Catalog & Travel",
            items: [
              { href: "/admin/store", label: "Online store", icon: Store },
              { href: "/admin/inventory", label: "Inventory", icon: Boxes },
              {
                href: "/admin/categories",
                label: "Categories",
                icon: FolderTree,
              },
              { href: "/admin/hajj", label: "Hajj Packages", icon: Compass },
              { href: "/admin/umrah", label: "Umrah Packages", icon: Moon },
            ],
          },
          {
            title: "Website",
            items:[{href:"/admin/website", label:"Website settings",icon:Settings}],
          },
          {
            title: "People",
            items: [
              { href: "/admin/customers", label: "Customers", icon: Users },
              { href: "/admin/team", label: "Admin Users", icon: ShieldCheck },
            ],
          },
        ]
      : []),
  ];

  return (
    <nav className="space-y-5" aria-label="Admin navigation">
      {isAdmin&&<AlertLink/>}
      {groups.map((group) => (
        <div key={group.title} className="space-y-1.5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C9B8A3]/60">
            {group.title}
          </p>
          <div className="flex flex-wrap gap-1 lg:flex-col">
            {group.items.map((item) => {
              const active = item.matchExact
                ? pathname === item.href
                : pathname === item.href ||
                  pathname.startsWith(item.href + "/");
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    sidebarRow,
                    active
                      ? "bg-gradient-to-r from-[#D4AF37]/24 to-[#D4AF37]/8 text-[#F3E3B6] ring-1 ring-[#D4AF37]/40 shadow-[0_6px_20px_-8px_rgba(212,175,55,0.45)]"
                      : sidebarIdle
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0 transition-colors",
                      active
                        ? "text-[#D4AF37]"
                        : sidebarIdleIcon
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
