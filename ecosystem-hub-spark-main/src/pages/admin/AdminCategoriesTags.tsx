import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Tags, Search, Bell, Plus, Edit2, EyeOff, Trash2, Hash,
  CheckCircle, XCircle, TrendingUp, Layers
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import AdminDashboardSidebar from "@/components/dashboard/AdminDashboardSidebar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { toast } from "@/hooks/use-toast";
import { format } from "date-fns";

type CategoryItem = {
  id: string;
  category_name: string;
  category_group: string;
  description: string | null;
  parent_category_id: string | null;
  status: string;
  created_at: string;
};

const TABS = [
  { key: "startup_industry", label: "Startup Industries" },
  { key: "creator_expertise", label: "Creator Expertise" },
  { key: "project_skill", label: "Project Skills" },
  { key: "event_topic", label: "Event Topics" },
  { key: "job_skill", label: "Job Skills" },
];

const groupLabels: Record<string, string> = {
  startup_industry: "Startup Industry",
  creator_expertise: "Creator Expertise",
  project_skill: "Project Skill",
  event_topic: "Event Topic",
  job_skill: "Job Skill",
};

const AdminCategoriesTags = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("startup_industry");
  const [search, setSearch] = useState("");

  // Modal states
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editItem, setEditItem] = useState<CategoryItem | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: "disable" | "delete"; item: CategoryItem } | null>(null);

  // Form state
  const [formName, setFormName] = useState("");
  const [formGroup, setFormGroup] = useState("startup_industry");
  const [formDescription, setFormDescription] = useState("");
  const [formParent, setFormParent] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) navigate("/login");
  }, [authLoading, user]);

  const fetchCategories = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("platform_categories")
      .select("*")
      .order("created_at", { ascending: false });
    setCategories((data as CategoryItem[]) || []);
    setLoading(false);
  };

  useEffect(() => { fetchCategories(); }, []);

  const filtered = categories.filter(
    (c) =>
      c.category_group === activeTab &&
      (search === "" || c.category_name.toLowerCase().includes(search.toLowerCase()))
  );

  const totalCount = categories.length;
  const totalTags = categories.length;
  const activeCount = categories.filter((c) => c.status === "active").length;
  const disabledCount = categories.filter((c) => c.status === "disabled").length;

  // Most used — show top categories by group count
  const topCategories = categories
    .filter((c) => c.status === "active")
    .slice(0, 12);

  const handleCreate = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    const { error } = await supabase.from("platform_categories").insert({
      category_name: formName.trim(),
      category_group: formGroup as any,
      description: formDescription.trim() || null,
      parent_category_id: formParent || null,
    });
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Category created successfully" });
      setCreateOpen(false);
      resetForm();
      fetchCategories();
    }
  };

  const handleEdit = async () => {
    if (!editItem || !formName.trim()) return;
    setSaving(true);
    const { error } = await supabase
      .from("platform_categories")
      .update({
        category_name: formName.trim(),
        description: formDescription.trim() || null,
        parent_category_id: formParent || null,
      })
      .eq("id", editItem.id);
    setSaving(false);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Category updated successfully" });
      setEditOpen(false);
      resetForm();
      fetchCategories();
    }
  };

  const handleDisable = async (item: CategoryItem) => {
    const newStatus = item.status === "active" ? "disabled" : "active";
    const { error } = await supabase
      .from("platform_categories")
      .update({ status: newStatus as any })
      .eq("id", item.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `Category ${newStatus === "disabled" ? "disabled" : "enabled"} successfully` });
      fetchCategories();
    }
  };

  const handleDelete = async (item: CategoryItem) => {
    const { error } = await supabase.from("platform_categories").delete().eq("id", item.id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Category deleted successfully" });
      fetchCategories();
    }
  };

  const resetForm = () => {
    setFormName("");
    setFormGroup("startup_industry");
    setFormDescription("");
    setFormParent("");
  };

  const openEdit = (item: CategoryItem) => {
    setEditItem(item);
    setFormName(item.category_name);
    setFormDescription(item.description || "");
    setFormParent(item.parent_category_id || "");
    setEditOpen(true);
  };

  const metrics = [
    { label: "Total Categories", value: totalCount, icon: Layers, gradient: "from-[#B6C6F5] to-[#c8d5fa]" },
    { label: "Total Tags", value: totalTags, icon: Tags, gradient: "from-[#F5B6E5] to-[#f8cced]" },
    { label: "Active Categories", value: activeCount, icon: CheckCircle, gradient: "from-[#B6F5C6] to-[#ccf8d8]" },
    { label: "Disabled Categories", value: disabledCount, icon: XCircle, gradient: "from-[#F5E5B6] to-[#f8edcc]" },
  ];

  const glassCard = "bg-white/60 backdrop-blur-xl border border-white/40 rounded-[20px] shadow-lg";

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f0f4ff] via-[#fdf0fa] to-[#f0faf4]">
      <AdminDashboardSidebar />
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className={`sticky top-0 z-20 flex items-center gap-3 px-6 h-14 border-b border-white/40 bg-white/70 backdrop-blur-xl`}>
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-muted/40 border border-white/40 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
              placeholder="Search category or tag"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="relative p-2 rounded-xl hover:bg-muted/50 transition">
            <Bell className="w-5 h-5 text-muted-foreground" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-400" />
          </button>
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#B6C6F5] to-[#F5B6E5] flex items-center justify-center text-white text-xs font-bold shadow">A</div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-display font-bold text-foreground">Categories & Tags</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage platform classification structure used across startups, creators, projects, and jobs.</p>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {metrics.map((m) => (
              <div key={m.label} className={`${glassCard} p-5 flex items-center gap-4`}>
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${m.gradient} flex items-center justify-center shadow`}>
                  <m.icon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-foreground">{loading ? "–" : m.value}</div>
                  <div className="text-xs text-muted-foreground">{m.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Usage Insights */}
          <div className={`${glassCard} p-5`}>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> Popular Categories
            </h3>
            <div className="flex flex-wrap gap-2">
              {topCategories.length === 0 && !loading && (
                <span className="text-xs text-muted-foreground">No categories yet.</span>
              )}
              {topCategories.map((c) => (
                <span
                  key={c.id}
                  className="px-3 py-1.5 rounded-full text-xs font-medium bg-gradient-to-r from-[#B6C6F5]/40 to-[#F5B6E5]/40 border border-white/50 text-foreground shadow-sm hover:shadow-md transition-shadow cursor-default"
                >
                  {c.category_name}
                  <span className="ml-1.5 text-[10px] text-muted-foreground">({groupLabels[c.category_group]})</span>
                </span>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${
                  activeTab === t.key
                    ? "bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] text-white shadow-md"
                    : "bg-white/50 text-muted-foreground hover:bg-white/80 border border-white/40"
                }`}
              >
                {t.label}
              </button>
            ))}
            <button
              onClick={() => { resetForm(); setFormGroup(activeTab); setCreateOpen(true); }}
              className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-[#B6C6F5] to-[#B6F5C6] text-white shadow-md hover:shadow-lg transition"
            >
              <Plus className="w-4 h-4" /> Add Category
            </button>
          </div>

          {/* Table */}
          <div className={`${glassCard} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/30">
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">ID</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Category Name</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Group</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Status</th>
                    <th className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">Created</th>
                    <th className="text-right px-5 py-3 text-xs font-semibold text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i} className="border-b border-white/20">
                        {Array.from({ length: 6 }).map((_, j) => (
                          <td key={j} className="px-5 py-4"><div className="h-4 bg-muted/40 rounded-lg animate-pulse w-3/4" /></td>
                        ))}
                      </tr>
                    ))
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-12 text-muted-foreground">No categories found.</td></tr>
                  ) : (
                    filtered.map((c) => (
                      <tr key={c.id} className="border-b border-white/20 hover:bg-white/40 transition-colors group">
                        <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{c.id.slice(0, 8)}</td>
                        <td className="px-5 py-3 font-medium text-foreground">{c.category_name}</td>
                        <td className="px-5 py-3 text-muted-foreground">{groupLabels[c.category_group]}</td>
                        <td className="px-5 py-3">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            c.status === "active"
                              ? "bg-[#B6F5C6]/50 text-green-700"
                              : "bg-[#F5E5B6]/50 text-yellow-700"
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-muted-foreground">{format(new Date(c.created_at), "MMM d, yyyy")}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-[#B6C6F5]/30 transition" title="Edit">
                              <Edit2 className="w-4 h-4 text-blue-600" />
                            </button>
                            <button onClick={() => setConfirmAction({ type: "disable", item: c })} className="p-1.5 rounded-lg hover:bg-[#F5E5B6]/30 transition" title={c.status === "active" ? "Disable" : "Enable"}>
                              <EyeOff className="w-4 h-4 text-yellow-600" />
                            </button>
                            <button onClick={() => setConfirmAction({ type: "delete", item: c })} className="p-1.5 rounded-lg hover:bg-red-100 transition" title="Delete">
                              <Trash2 className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Create Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="bg-white/90 backdrop-blur-xl border-white/40 rounded-[20px] max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
            <DialogDescription>Create a new classification entry for the platform.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category Name</label>
              <input className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Enter category name" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category Group</label>
              <select className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none" value={formGroup} onChange={(e) => setFormGroup(e.target.value)}>
                {TABS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Parent Category (optional)</label>
              <select className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none" value={formParent} onChange={(e) => setFormParent(e.target.value)}>
                <option value="">None</option>
                {categories.filter((c) => c.category_group === formGroup && c.status === "active").map((c) => (
                  <option key={c.id} value={c.id}>{c.category_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description (optional)</label>
              <textarea className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none resize-none" rows={3} placeholder="Describe category purpose" value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
            </div>
            <button onClick={handleCreate} disabled={saving || !formName.trim()} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] shadow-md hover:shadow-lg transition disabled:opacity-50">
              {saving ? "Saving..." : "Save Category"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="bg-white/90 backdrop-blur-xl border-white/40 rounded-[20px] max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
            <DialogDescription>Update category details.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Category Name</label>
              <input className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" value={formName} onChange={(e) => setFormName(e.target.value)} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Parent Category (optional)</label>
              <select className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none" value={formParent} onChange={(e) => setFormParent(e.target.value)}>
                <option value="">None</option>
                {categories.filter((c) => c.category_group === editItem?.category_group && c.id !== editItem?.id && c.status === "active").map((c) => (
                  <option key={c.id} value={c.id}>{c.category_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">Description (optional)</label>
              <textarea className="w-full px-3 py-2 rounded-xl border border-white/40 bg-muted/30 text-sm focus:outline-none resize-none" rows={3} value={formDescription} onChange={(e) => setFormDescription(e.target.value)} />
            </div>
            <button onClick={handleEdit} disabled={saving || !formName.trim()} className="w-full py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5] shadow-md hover:shadow-lg transition disabled:opacity-50">
              {saving ? "Saving..." : "Update Category"}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirm Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <AlertDialogContent className="bg-white/90 backdrop-blur-xl border-white/40 rounded-[20px]">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.type === "disable"
                ? `${confirmAction.item.status === "active" ? "Disable" : "Enable"} Category`
                : "Delete Category"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.type === "disable"
                ? `Are you sure you want to ${confirmAction.item.status === "active" ? "disable" : "enable"} "${confirmAction.item.category_name}"?`
                : `This will permanently delete "${confirmAction?.item.category_name}". This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className={`rounded-xl ${confirmAction?.type === "delete" ? "bg-red-500 hover:bg-red-600" : "bg-gradient-to-r from-[#B6C6F5] to-[#F5B6E5]"}`}
              onClick={() => {
                if (!confirmAction) return;
                if (confirmAction.type === "disable") handleDisable(confirmAction.item);
                else handleDelete(confirmAction.item);
                setConfirmAction(null);
              }}
            >
              {confirmAction?.type === "disable"
                ? confirmAction.item.status === "active" ? "Disable" : "Enable"
                : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminCategoriesTags;
