"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, Calendar, Mic, Brain, Pill, Package,
  Receipt, BarChart3, Video, MessageCircle, Scan, Shield,
  Building2, Settings, LogOut, Stethoscope, ChevronLeft, ChevronRight
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { UserRole } from "@/types";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard", roles: ["admin", "doctor", "receptionist", "pharmacist"] },
  { href: "/dashboard/patients", icon: Users, label: "Patients (EMR)", roles: ["admin", "doctor", "receptionist"] },
  { href: "/dashboard/appointments", icon: Calendar, label: "Scheduling", roles: ["admin", "doctor", "receptionist"] },
  { href: "/dashboard/scribing", icon: Mic, label: "AI Scribing", roles: ["doctor"] },
  { href: "/dashboard/diagnostics", icon: Brain, label: "Diagnostics", roles: ["doctor"] },
  { href: "/dashboard/medications", icon: Pill, label: "Medications", roles: ["doctor", "pharmacist"] },
  { href: "/dashboard/face-checkin", icon: Scan, label: "Face Check-in", roles: ["receptionist", "admin"] },
  { href: "/dashboard/inventory", icon: Package, label: "Inventory", roles: ["admin", "pharmacist", "receptionist"] },
  { href: "/dashboard/billing", icon: Receipt, label: "Billing & GST", roles: ["admin", "receptionist"] },
  { href: "/dashboard/telemedicine", icon: Video, label: "Telemedicine", roles: ["doctor", "receptionist"] },
  { href: "/dashboard/whatsapp", icon: MessageCircle, label: "WhatsApp", roles: ["admin", "receptionist"] },
  { href: "/dashboard/abdm", icon: Shield, label: "ABDM", roles: ["admin", "doctor", "receptionist"] },
  { href: "/dashboard/analytics", icon: BarChart3, label: "Analytics", roles: ["admin"] },
  { href: "/dashboard/settings", icon: Settings, label: "Settings", roles: ["admin", "doctor", "receptionist", "pharmacist"] },
];

interface SidebarProps {
  userRole: UserRole;
  userName: string;
  clinicName: string;
}

export function Sidebar({ userRole, userName, clinicName }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const supabase = createClient();

  const filteredNav = navItems.filter((item) => item.roles.includes(userRole));

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className={cn(
      "flex flex-col h-screen bg-gray-900 text-white transition-all duration-300 flex-shrink-0",
      collapsed ? "w-16" : "w-64"
    )}>
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
              <Stethoscope className="w-4 h-4 text-white" />
            </div>
            <div className="overflow-hidden">
              <p className="font-bold text-sm truncate">ClinIQ</p>
              <p className="text-xs text-gray-400 truncate">{clinicName}</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded hover:bg-gray-700 flex-shrink-0 ml-auto"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      <nav className="flex-1 p-2 space-y-1 overflow-y-auto">
        {filteredNav.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive
                  ? "bg-primary text-white"
                  : "text-gray-300 hover:bg-gray-700 hover:text-white"
              )}
              title={collapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-gray-700">
        {!collapsed && (
          <div className="px-3 py-2 mb-1">
            <p className="text-sm font-medium truncate">{userName}</p>
            <p className="text-xs text-gray-400 capitalize">{userRole}</p>
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
          title={collapsed ? "Sign out" : undefined}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

export function PatientSidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  const patientNav = [
    { href: "/patient", icon: LayoutDashboard, label: "My Dashboard" },
    { href: "/patient/records", icon: Users, label: "My Records" },
    { href: "/patient/appointments", icon: Calendar, label: "Appointments" },
    { href: "/patient/prescriptions", icon: Pill, label: "Prescriptions" },
    { href: "/patient/bills", icon: Receipt, label: "Bills" },
  ];

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="flex flex-col h-screen bg-gray-900 text-white w-64 flex-shrink-0">
      <div className="flex items-center gap-2 p-4 border-b border-gray-700">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
          <Stethoscope className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="font-bold text-sm">ClinIQ</p>
          <p className="text-xs text-gray-400">Patient Portal</p>
        </div>
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {patientNav.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                isActive ? "bg-primary text-white" : "text-gray-300 hover:bg-gray-700 hover:text-white"
              )}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-2 border-t border-gray-700">
        <div className="px-3 py-2 mb-1">
          <p className="text-sm font-medium truncate">{userName}</p>
          <p className="text-xs text-gray-400">Patient</p>
        </div>
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-gray-300 hover:bg-gray-700 hover:text-white"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
