import { useState } from "react";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import {
  Search, Bell, ChevronDown, Users, Building2, Palette, CreditCard,
  FileText, Calendar, FolderKanban, Briefcase, MessageSquare,
  ArrowUpRight, ArrowDownRight, Download, TrendingUp, BarChart3, PieChart as PieChartIcon
} from "lucide-react";
import {
  ChartContainer, ChartTooltip, ChartTooltipContent
} from "@/components/ui/chart";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  BarChart, Bar,
  PieChart, Pie, Cell,
  AreaChart, Area
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

const registrationData = [
  { day: "Mon", users: 24 }, { day: "Tue", users: 31 }, { day: "Wed", users: 18 },
  { day: "Thu", users: 42 }, { day: "Fri", users: 35 }, { day: "Sat", users: 15 }, { day: "Sun", users: 22 },
];
const activeUsersData = [
  { day: "Mon", active: 180 }, { day: "Tue", active: 210 }, { day: "Wed", active: 195 },
  { day: "Thu", active: 240 }, { day: "Fri", active: 220 }, { day: "Sat", active: 150 }, { day: "Sun", active: 170 },
];
const contentData = [
  { day: "Mon", startups: 5, creators: 12 }, { day: "Tue", startups: 8, creators: 15 },
  { day: "Wed", startups: 3, creators: 9 }, { day: "Thu", startups: 10, creators: 18 },
  { day: "Fri", startups: 7, creators: 14 }, { day: "Sat", startups: 2, creators: 6 }, { day: "Sun", startups: 4, creators: 8 },
];
const engagementData = [
  { day: "Mon", likes: 120, apps: 15, regs: 8 }, { day: "Tue", likes: 150, apps: 22, regs: 12 },
  { day: "Wed", likes: 95, apps: 10, regs: 6 }, { day: "Thu", likes: 200, apps: 30, regs: 18 },
  { day: "Fri", likes: 170, apps: 25, regs: 14 }, { day: "Sat", likes: 80, apps: 8, regs: 4 }, { day: "Sun", likes: 110, apps: 12, regs: 7 },
];
const industryData = [
  { name: "AI", value: 28, color: "#B6C6F5" }, { name: "SaaS", value: 22, color: "#F5B6E5" },
  { name: "Fintech", value: 18, color: "#F5E5B6" }, { name: "HealthTech", value: 14, color: "#B6F5C6" },
  { name: "EdTech", value: 10, color: "#d4b6f5" }, { name: "ClimateTech", value: 8, color: "#f5c6b6" },
];
const revenueMonthly = [
  { month: "Jan", revenue: 12400 }, { month: "Feb", revenue: 15200 }, { month: "Mar", revenue: 18100 },
  { month: "Apr", revenue: 21300 }, { month: "May", revenue: 24800 }, { month: "Jun", revenue: 28500 },
];

const AdminReportsAnalytics = () => {
  const [dateRange, setDateRange] = useState("30d");

  const { data: profilesCount } = useQuery({ queryKey: ["admin-profiles-count"], queryFn: async () => { const { count } = await supabase.from("profiles").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: startupsCount } = useQuery({ queryKey: ["admin-startups-count"], queryFn: async () => { const { count } = await supabase.from("startup_profiles").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: creatorsCount } = useQuery({ queryKey: ["admin-creators-count"], queryFn: async () => { const { count } = await supabase.from("creator_profiles").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: postsCount } = useQuery({ queryKey: ["admin-posts-count"], queryFn: async () => { const { count } = await supabase.from("startup_posts").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: eventsCount } = useQuery({ queryKey: ["admin-events-count"], queryFn: async () => { const { count } = await supabase.from("startup_events").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: projectsCount } = useQuery({ queryKey: ["admin-projects-count"], queryFn: async () => { const { count } = await supabase.from("startup_projects").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: rolesCount } = useQuery({ queryKey: ["admin-roles-count"], queryFn: async () => { const { count } = await supabase.from("startup_job_roles").select("*", { count: "exact", head: true }); return count || 0; } });
  const { data: messagesCount } = useQuery({ queryKey: ["admin-messages-count"], queryFn: async () => { const { count } = await supabase.from("messages").select("*", { count: "exact", head: true }); return count || 0; } });

  const handleExport = () => {
    const csv = "Metric,Value\nTotal Users," + (profilesCount || 0) + "\nStartups," + (startupsCount || 0) + "\nCreators," + (creatorsCount || 0) + "\nPosts," + (postsCount || 0) + "\nEvents," + (eventsCount || 0) + "\nProjects," + (projectsCount || 0) + "\nJob Roles," + (rolesCount || 0) + "\nMessages," + (messagesCount || 0);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "platform-report.csv"; a.click();
    toast.success("Report exported");
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0fdf4]">
      <AdminDashboardSidebar />
      <main className="flex-1 overflow-y-auto">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center gap-4 px-8 h-16 bg-white/60 backdrop-blur-xl border-b border-white/40">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input placeholder='Search reports or metrics' className="pl-10 bg-white/50 border-white/40 rounded-xl" />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <button className="relative p-2 rounded-xl hover:bg-white/60 transition"><Bell className="w-5 h-5 text-muted-foreground" /><span className="absolute top-1 right-1 w-2 h-2 bg-red-400 rounded-full" /></button>
            <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/60 transition"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5]" /><span className="text-sm font-medium">Admin</span><ChevronDown className="w-4 h-4" /></button>
          </div>
        </header>

        <div className="px-8 py-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
              <p className="text-muted-foreground text-sm mt-1">Understand platform growth, engagement, and performance trends.</p>
            </div>
            <div className="flex items-center gap-3">
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[160px] rounded-xl bg-white/50 border-white/40 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="3m">Last 3 months</SelectItem>
                  <SelectItem value="12m">Last 12 months</SelectItem>
                </SelectContent>
              </Select>
              <Button size="sm" variant="outline" className="rounded-xl text-xs" onClick={handleExport}><Download className="w-3 h-3 mr-1" />Export CSV</Button>
            </div>
          </div>

          {/* Growth KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Users", value: profilesCount || 0, change: "+14.2%", up: true, icon: Users, grad: "from-[#B6C6F5]/30" },
              { label: "Startups", value: startupsCount || 0, change: "+22.1%", up: true, icon: Building2, grad: "from-[#F5E5B6]/30" },
              { label: "Creators", value: creatorsCount || 0, change: "+18.5%", up: true, icon: Palette, grad: "from-[#F5B6E5]/30" },
              { label: "Subscriptions", value: "1,247", change: "+12.5%", up: true, icon: CreditCard, grad: "from-[#B6F5C6]/30" },
            ].map(m => (
              <div key={m.label} className={`rounded-2xl bg-gradient-to-br ${m.grad} to-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm hover:shadow-md transition-all`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-medium text-muted-foreground">{m.label}</span>
                  <m.icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="text-2xl font-bold text-foreground">{typeof m.value === "number" ? m.value.toLocaleString() : m.value}</div>
                <div className="flex items-center gap-1 mt-1 text-xs font-medium text-emerald-600"><ArrowUpRight className="w-3 h-3" />{m.change}</div>
              </div>
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Registration Trend */}
            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">User Registration Trend</h3>
              <ChartContainer config={{ users: { label: "Registrations", color: "#B6C6F5" } }} className="h-[220px] w-full">
                <AreaChart data={registrationData}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} /><ChartTooltip content={<ChartTooltipContent />} /><Area type="monotone" dataKey="users" stroke="#B6C6F5" fill="#B6C6F5" fillOpacity={0.3} strokeWidth={2} /></AreaChart>
              </ChartContainer>
            </div>

            {/* Active Users */}
            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">Active Users Trend</h3>
              <ChartContainer config={{ active: { label: "Active Users", color: "#B6F5C6" } }} className="h-[220px] w-full">
                <LineChart data={activeUsersData}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} /><ChartTooltip content={<ChartTooltipContent />} /><Line type="monotone" dataKey="active" stroke="#B6F5C6" strokeWidth={2} dot={{ fill: "#B6F5C6", r: 4 }} /></LineChart>
              </ChartContainer>
            </div>

            {/* Content Publishing */}
            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">Content Publishing Trend</h3>
              <ChartContainer config={{ startups: { label: "Startups", color: "#F5E5B6" }, creators: { label: "Creators", color: "#F5B6E5" } }} className="h-[220px] w-full">
                <BarChart data={contentData}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} /><ChartTooltip content={<ChartTooltipContent />} /><Bar dataKey="startups" fill="#F5E5B6" radius={[4, 4, 0, 0]} /><Bar dataKey="creators" fill="#F5B6E5" radius={[4, 4, 0, 0]} /></BarChart>
              </ChartContainer>
            </div>

            {/* Engagement */}
            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">Engagement Trend</h3>
              <ChartContainer config={{ likes: { label: "Likes", color: "#F5B6E5" }, apps: { label: "Applications", color: "#B6C6F5" }, regs: { label: "Registrations", color: "#B6F5C6" } }} className="h-[220px] w-full">
                <LineChart data={engagementData}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="day" fontSize={11} /><YAxis fontSize={11} /><ChartTooltip content={<ChartTooltipContent />} /><Line type="monotone" dataKey="likes" stroke="#F5B6E5" strokeWidth={2} /><Line type="monotone" dataKey="apps" stroke="#B6C6F5" strokeWidth={2} /><Line type="monotone" dataKey="regs" stroke="#B6F5C6" strokeWidth={2} /></LineChart>
              </ChartContainer>
            </div>
          </div>

          {/* Industry Distribution & Revenue */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">Industry Distribution</h3>
              <ChartContainer config={{ value: { label: "Share" } }} className="h-[250px] w-full">
                <PieChart><Pie data={industryData} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={10}>{industryData.map((e, i) => <Cell key={i} fill={e.color} />)}</Pie><ChartTooltip content={<ChartTooltipContent />} /></PieChart>
              </ChartContainer>
            </div>

            <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-foreground mb-3">Monthly Revenue Trend</h3>
              <ChartContainer config={{ revenue: { label: "Revenue", color: "#B6F5C6" } }} className="h-[250px] w-full">
                <AreaChart data={revenueMonthly}><CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" /><XAxis dataKey="month" fontSize={11} /><YAxis fontSize={11} /><ChartTooltip content={<ChartTooltipContent />} /><Area type="monotone" dataKey="revenue" stroke="#B6F5C6" fill="#B6F5C6" fillOpacity={0.3} strokeWidth={2} /></AreaChart>
              </ChartContainer>
            </div>
          </div>

          {/* Feature Usage */}
          <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-4">Feature Usage Insights</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {[
                { label: "Posts Created", value: postsCount || 0, icon: FileText, grad: "from-[#B6C6F5]/20" },
                { label: "Events Created", value: eventsCount || 0, icon: Calendar, grad: "from-[#F5B6E5]/20" },
                { label: "Projects Created", value: projectsCount || 0, icon: FolderKanban, grad: "from-[#F5E5B6]/20" },
                { label: "Job Roles", value: rolesCount || 0, icon: Briefcase, grad: "from-[#B6F5C6]/20" },
                { label: "Messages Sent", value: messagesCount || 0, icon: MessageSquare, grad: "from-[#d4b6f5]/20" },
              ].map(f => (
                <div key={f.label} className={`rounded-xl bg-gradient-to-br ${f.grad} to-white/30 backdrop-blur-sm border border-white/30 p-4 text-center hover:shadow-md transition-all`}>
                  <f.icon className="w-5 h-5 mx-auto text-muted-foreground mb-2" />
                  <div className="text-xl font-bold text-foreground">{f.value.toLocaleString()}</div>
                  <span className="text-[10px] text-muted-foreground">{f.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Performers */}
          <div className="rounded-2xl bg-white/40 backdrop-blur-md border border-white/40 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground mb-4">Top Performing Entities</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { title: "Top Startups", items: ["NeuralForge AI", "GreenWave Tech", "FinScope"], icon: Building2 },
                { title: "Top Creators", items: ["Priya Patel", "Arjun Mehta", "Sneha Roy"], icon: Palette },
                { title: "Popular Categories", items: ["AI & ML", "SaaS", "Fintech"], icon: BarChart3 },
              ].map(s => (
                <div key={s.title} className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><s.icon className="w-4 h-4" />{s.title}</div>
                  {s.items.map((item, i) => (
                    <div key={item} className="flex items-center gap-2 text-xs px-3 py-2 rounded-xl bg-white/30 border border-white/20">
                      <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center text-[10px] font-bold text-white">{i + 1}</span>
                      {item}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminReportsAnalytics;
