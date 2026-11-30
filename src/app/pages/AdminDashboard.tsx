import { DEFAULT_SCHOLARSHIP_IMAGE } from "../data/defaults";
import { OptimizedImage } from "../components/OptimizedImage";
import { MobileDashboardNav } from "../components/layout/MobileDashboardNav";
import { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router";
import {
  LayoutDashboard, GraduationCap, Users, UserCheck, FileText, Bell, BookOpen,
  MessageSquare, MessageCircle, Star, HelpCircle, Settings, LogOut, Plus, Edit,
  Trash2, Eye, Search, ChevronDown, ChevronUp, X, Shield, Globe, BarChart3,
  TrendingUp, TrendingDown, AlertCircle, CheckCircle, Clock, ClipboardList, Image,
  DollarSign, Megaphone, Mail, Phone, ArrowLeft, MoreVertical, Paperclip, Send, ArrowRight, Receipt, Download
} from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { TableSkeleton, DashboardSkeleton, GenericGridSkeleton } from "../components/ui/PremiumSkeletons";
import { Skeleton } from "../components/ui/skeleton";
import ManualApplicationManagement from "../components/admin/ManualApplicationManagement";
import { resetSiteSettings } from "../hooks/useSiteSettings";


// === UTILITIES ===
import { api } from "../services/api";
import { parseVideoUrl } from "../services/video";

function ImageUpload({ value, onChange, label = "Upload Image", hint = "Choose a high-quality image. Recommended size: 1200x600px for carousel." }: { value: string, onChange: (val: string) => void, label?: string, hint?: string }) {
  const [preview, setPreview] = useState(value);
  const [uploading, setUploading] = useState(false);
  useEffect(() => { setPreview(value); }, [value]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploading(true);
      try {
        const res = await api.upload(file);
        setPreview(res.url);
        onChange(res.url);
      } catch (err) {
        console.error("Upload failed", err);
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <div className="space-y-2">
      <label className="text-xs font-bold text-gray-500 uppercase block tracking-wider">{label}</label>
      <div className="flex items-center gap-5 p-4 border border-gray-100 rounded-2xl bg-gray-50/50">
        <div className="w-24 h-24 rounded-xl border-2 border-dashed border-gray-200 overflow-hidden flex items-center justify-center bg-white flex-shrink-0 relative group shadow-inner transition-all hover:border-[#50000050]">
          {preview ? (
            <>
              <OptimizedImage src={preview} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" alt="Preview" />
              <div className="absolute inset-0 bg-[#500000]/40 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center gap-1">
                <Edit size={16} className="text-white" />
                <span className="text-[10px] text-white font-bold uppercase">Change</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center gap-1 text-gray-400 group-hover:text-[#500000] transition-colors">
              <Plus size={24} />
              <span className="text-[10px] font-bold uppercase">Add</span>
            </div>
          )}
          {uploading && (
            <div className="absolute inset-0 bg-white/90 backdrop-blur-sm flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-[#500000] border-t-transparent rounded-full animate-spin" />
            </div>
          )}
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-gray-800 mb-1">Select an image</h4>
          <p className="text-xs text-gray-500 mb-3 leading-relaxed">{hint}</p>
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" id={`upload-${label}`} />
          <label htmlFor={`upload-${label}`} className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-xs font-bold text-gray-700 cursor-pointer hover:shadow-md hover:border-[#50000030] transition-all active:scale-95 group">
            <Plus size={14} className="group-hover:rotate-90 transition-transform" />
            Upload File
          </label>
          {preview && (
            <button type="button" onClick={() => { setPreview(""); onChange(""); }} className="ml-2 text-xs font-semibold text-red-500 hover:underline">Remove</button>
          )}
        </div>
      </div>
    </div>
  );
}

function Toast({ message, type = "success", onClose }: { message: string, type?: "success" | "error", onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className={`mobile-dashboard-toast fixed bottom-6 right-6 z-[100] px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-300 ${type === "success" ? "bg-gray-900 text-white" : "bg-red-600 text-white"}`}>
      {type === "success" ? <CheckCircle size={18} className="text-green-400" /> : <AlertCircle size={18} />}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={onClose} className="ml-2 opacity-50 hover:opacity-100"><X size={14} /></button>
    </div>
  );
}

const navItems = [
  { id: "overview", label: "Dashboard", icon: <LayoutDashboard size={15} /> },
  { id: "scholarships", label: "Scholarships", icon: <GraduationCap size={15} /> },
  { id: "carousel", label: "Hero Carousel", icon: <Megaphone size={15} /> },
  { id: "students", label: "Students", icon: <Users size={15} /> },
  { id: "applications", label: "Applications", icon: <FileText size={15} /> },
  { id: "manual-applications", label: "Manual Applications", icon: <MessageCircle size={15} /> },
  { id: "notices", label: "Notices", icon: <Bell size={15} /> },
  { id: "blog", label: "Blog", icon: <BookOpen size={15} /> },
  { id: "testimonials", label: "Success Stories", icon: <Star size={15} /> },
  { id: "team", label: "Team & Office", icon: <UserCheck size={15} /> },
  { id: "faq", label: "FAQ", icon: <HelpCircle size={15} /> },
  { id: "analytics", label: "Analytics", icon: <BarChart3 size={15} /> },
  { id: "payments", label: "Payments", icon: <DollarSign size={15} /> },
  { id: "receipts", label: "Receipts", icon: <Receipt size={15} /> },
  { id: "expenses", label: "Expenses", icon: <TrendingDown size={15} /> },
  { id: "messages", label: "Messages", icon: <MessageSquare size={15} /> },
];

const mobileTabs = [
  { id: "overview", label: "Home" },
  { id: "students", label: "Students" },
  { id: "applications", label: "Applications" },
  { id: "messages", label: "Messages" },
];

export default function AdminDashboard() {
  const { user, isLoggedIn, isAdmin, logout, loading } = useAuth();
  const navigate = useNavigate();
  const { tab } = useParams();
  const activeTab = tab || "overview";
  const setActiveTab = (t: string) => navigate(`/admin/${t}`);
  const [toasts, setToasts] = useState<any[]>([]);
  const [appFilter, setAppFilter] = useState<string | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  useEffect(() => {
    if (!loading) {
      if (!isLoggedIn || !isAdmin) navigate("/login");
    }
  }, [isLoggedIn, isAdmin, loading]);

  if (loading) return <DashboardSkeleton />;
  if (!isLoggedIn || !isAdmin) return null;

  const renderContent = () => {
    switch (activeTab) {
      case "overview": return <AdminOverview />;
      case "scholarships": return <ScholarshipManagement showToast={showToast} />;
      case "carousel": return <CarouselManagement showToast={showToast} />;
      case "students": return <StudentManagement showToast={showToast} setActiveTab={setActiveTab} setAppFilter={setAppFilter} />;
      case "applications": return <ApplicationManagement showToast={showToast} filter={appFilter} setFilter={setAppFilter} />;
      case "manual-applications": return <ManualApplicationManagement showToast={showToast} />;
      case "notices": return <NoticeManagement showToast={showToast} />;
      case "blog": return <BlogManagement showToast={showToast} />;
      case "testimonials": return <TestimonialManagement showToast={showToast} />;
      case "team": return <TeamOfficeManagement showToast={showToast} />;
      case "faq": return <FAQManagement showToast={showToast} />;
      case "analytics": return <Analytics />;
      case "payments": return <PaymentManagement showToast={showToast} />;
      case "receipts": return <ReceiptGenerator />;
      case "expenses": return <ExpenseManagement showToast={showToast} />;
      case "messages": return <AdminMessages />;
      default: return <AdminOverview />;
    }
  };

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "#FCF9FA" }}>
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-[#EADBE0] bg-white shadow-lg lg:flex">
        <div className="p-4 border-b border-gray-100" style={{ background: "linear-gradient(135deg, #500000, #39000D)" }}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center"><Shield size={14} color="white" /></div>
            <div>
              <div className="text-white font-bold text-sm">RizQara Admin</div>
              <div className="text-red-200 text-xs">Super Administrator</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto">
          <p className="text-xs text-gray-400 px-2 mb-2 mt-1">MANAGEMENT</p>
          <div className="space-y-0.5">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === item.id 
                    ? "bg-[#500000] text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-50 active:bg-gray-100"
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        <div className="p-3 border-t border-gray-100">
          <button onClick={() => { logout(); navigate("/"); }} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-red-500 hover:bg-red-50 transition">
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0">
        <MobileDashboardNav
          role="admin"
          items={navItems}
          primary={mobileTabs}
          activeTab={activeTab}
          onSignOut={() => { logout(); navigate("/"); }}
        />
        <div className="hidden lg:flex bg-white border-b border-gray-200 px-5 py-3.5 items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="font-bold text-gray-900 text-sm">{navItems.find(n => n.id === activeTab)?.label}</h1>
              <p className="text-xs text-gray-500">RizQara Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" target="_blank" className="text-xs px-3 py-1.5 rounded-lg border font-medium text-gray-600 hover:bg-gray-50"><Globe size={12} className="inline mr-1" />View Site</Link>
            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: "#500000" }}>A</div>
          </div>
        </div>

        <div className="mobile-dashboard-content lg:p-7">
          {renderContent()}
        </div>
      </div>

      {/* Toasts Rendering */}
      {toasts.map(t => (
        <Toast key={t.id} message={t.message} type={t.type} onClose={() => removeToast(t.id)} />
      ))}
    </div>
  );
}

// === OVERVIEW ===
function AdminOverview() {
  const [statsData, setStatsData] = useState<any>(null);
  const [scholarshipList, setScholarshipList] = useState<any[]>([]);
  const [appsList, setAppsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [stats, scholars, apps] = await Promise.all([
          api.get('/stats'),
          api.get('/scholarships'),
          api.get('/applications')
        ]);
        setStatsData(stats);
        setScholarshipList(scholars);
        setAppsList(apps);
      } catch (err) {
        console.error("Failed to fetch dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return <DashboardSkeleton />;

  const stats = [
    { label: "Total Students", value: statsData?.totalStudents?.toString() || "0", change: "Registered Accounts", icon: <Users size={20} />, color: "#500000" },
    { label: "Active Applications", value: statsData?.activeApplications?.toString() || "0", change: "In Progress", icon: <ClipboardList size={20} />, color: "#500000" },
    { label: "Open Scholarships", value: statsData?.openScholarships?.toString() || "0", change: "Available", icon: <GraduationCap size={20} />, color: "#783B55" },
    { label: "New Leads", value: statsData?.newLeads?.toString() || "0", change: "Unread Messages", icon: <MessageSquare size={20} />, color: "#783B55" },
    { label: "Pending Documents", value: statsData?.pendingDocuments?.toString() || "0", change: "Awaiting Review", icon: <FileText size={20} />, color: "#783B55" },
    { label: "Total Earn", value: statsData?.totalRevenue || "$0", change: "Gross Revenues", icon: <DollarSign size={20} />, color: "#783B55" },
    { label: "Total Expense", value: statsData?.totalExpense || "$0", change: "Manually Added", icon: <TrendingDown size={20} />, color: "#783B55" },
    { label: "Total Profit", value: statsData?.totalProfit || "$0", change: "Net Profits", icon: <TrendingUp size={20} />, color: "#783B55" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        {stats.map((s, i) => (
          <div key={i} className="brand-card-surface rounded-xl p-4 shadow-sm border border-brand-card-edge transition-all hover:shadow-md">
            <div className="mb-2" style={{ color: s.color }}>{s.icon}</div>
            <div className="text-xl font-black mb-0.5" style={{ color: s.color }}>{s.value}</div>
            <div className="text-xs text-gray-600 font-medium">{s.label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{s.change}</div>
          </div>
        ))}
      </div>

      {/* Individual Breakdown Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        
        {/* Standard Platform Stats */}
        <div className="brand-card-surface rounded-xl p-5 shadow-sm border border-brand-card-edge flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">Standard Platform Stats</span>
            <h4 className="text-sm font-black text-gray-800">Online Registered Applications</h4>
            <div className="flex gap-6 pt-1.5">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Applications</p>
                <p className="text-base font-black text-[#500000]">{statsData?.normalApplicationsCount || 0}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Online Revenue</p>
                <p className="text-base font-black text-gray-800">
                  {statsData?.normalRevenue > 0 && statsData?.normalRevenueBDT > 0 ? (
                    `$${statsData.normalRevenue.toLocaleString()} / ৳${statsData.normalRevenueBDT.toLocaleString()}`
                  ) : statsData?.normalRevenueBDT > 0 ? (
                    `৳${statsData.normalRevenueBDT.toLocaleString()}`
                  ) : (
                    `$${(statsData?.normalRevenue || 0).toLocaleString()}`
                  )}
                </p>
              </div>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-[#500000]/5 text-[#500000] flex items-center justify-center font-bold text-xs uppercase">Online</div>
        </div>

        {/* WhatsApp Manual Stats */}
        <div className="brand-card-surface rounded-xl p-5 shadow-sm border border-brand-card-edge flex items-center justify-between transition-all hover:shadow-md">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">WhatsApp / Offline Stats</span>
            <h4 className="text-sm font-black text-gray-800">WhatsApp Manual Applications</h4>
            <div className="flex gap-6 pt-1.5">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Applications</p>
                <p className="text-base font-black text-[#500000]">{statsData?.manualApplicationsCount || 0}</p>
              </div>
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-semibold">Manual Revenue</p>
                <p className="text-base font-black text-green-700">
                  {statsData?.manualRevenue > 0 && statsData?.manualRevenueBDT > 0 ? (
                    `$${statsData.manualRevenue.toLocaleString()} / ৳${statsData.manualRevenueBDT.toLocaleString()}`
                  ) : statsData?.manualRevenueBDT > 0 ? (
                    `৳${statsData.manualRevenueBDT.toLocaleString()}`
                  ) : (
                    `$${(statsData?.manualRevenue || 0).toLocaleString()}`
                  )}
                </p>
              </div>
            </div>
          </div>
          <div className="w-10 h-10 rounded-full bg-green-50 text-green-700 flex items-center justify-center font-bold text-xs uppercase">Manual</div>
        </div>

      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Add Scholarship", icon: <GraduationCap size={20} />, action: "scholarships" },
          { label: "Add Notice", icon: <Megaphone size={20} />, action: "notices" },
          { label: "Review Documents", icon: <FileText size={20} />, action: "applications" },
          { label: "Add Blog Post", icon: <Edit size={20} />, action: "blog" },
        ].map((qa, i) => (
          <button key={i} className="brand-card-surface rounded-xl p-4 shadow-sm border border-brand-card-edge hover:shadow-md transition text-left flex items-center gap-3">
            <span className="text-[#500000]">{qa.icon}</span>
            <span className="font-semibold text-gray-800 text-sm">{qa.label}</span>
          </button>
        ))}
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-5">
        <div className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge p-5">
          <h3 className="font-bold text-gray-900 mb-4">Recent Applications</h3>
          <div className="space-y-3">
            {appsList.slice(0, 5).map((a, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-600">{a.student?.name?.charAt(0) || "S"}</div>
                  <div>
                    <div className="text-xs font-bold text-gray-900">{a.student?.name || "Unknown Student"}</div>
                    <div className="text-[10px] text-gray-500">{a.scholarship?.name || "Scholarship"}</div>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#50000012] text-[#500000] font-bold">{a.status}</span>
                  <div className="text-[10px] text-gray-400 mt-0.5">{new Date(a.createdAt).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
            {appsList.length === 0 && <div className="text-center py-4 text-xs text-gray-400">No applications yet</div>}
          </div>
        </div>

        <div className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge p-5">
          <h3 className="font-bold text-gray-900 mb-4">Closing Soon Scholarships</h3>
          <div className="space-y-3">
            {scholarshipList.filter(s => s.daysLeft && s.daysLeft < 30).slice(0, 5).map((s, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                <div className="flex items-center gap-2">
                  <span>{s.countryFlag}</span>
                  <div>
                    <div className="text-sm font-medium text-gray-800 line-clamp-1">{s.name}</div>
                    <div className="text-xs text-gray-500">{s.country}</div>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${s.daysLeft! <= 14 ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"}`}>
                  {s.daysLeft} days left
                </span>
              </div>
            ))}
            {scholarshipList.filter(s => s.daysLeft && s.daysLeft < 30).length === 0 && <div className="text-center py-4 text-xs text-gray-400">No urgent deadlines</div>}
          </div>
        </div>
      </div>
    </div>
  );
}

// === SCHOLARSHIP MANAGEMENT ===
function ScholarshipManagement({ showToast }: any) {
  const [scholarshipList, setScholarshipList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>({ name: "", slug: "", country: "", degree: "", fundingType: "Fully Funded", status: "Open", ieltsRequired: false, deadline: "", university: "", description: "" });

  const fetchScholarships = async () => {
    try {
      const data = await api.get('/scholarships');
      setScholarshipList(data);
    } catch (err) {
      showToast("Failed to fetch scholarships", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
  }, []);

  const filtered = scholarshipList.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.country.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    const finalForm = { 
      ...form, 
      degree: typeof form.degree === "string" ? form.degree.split(",").map((d: string) => d.trim()) : form.degree 
    };
    try {
      if (editItem) {
        await api.put(`/scholarships/${editItem._id || editItem.id}`, finalForm);
        showToast("Scholarship updated successfully");
      } else {
        await api.post('/scholarships', finalForm);
        showToast("New scholarship added");
      }
      fetchScholarships();
      setShowModal(false);
      setEditItem(null);
      setForm({ name: "", slug: "", country: "", degree: "", fundingType: "Fully Funded", status: "Open", ieltsRequired: false, deadline: "", university: "", description: "" });
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this scholarship?")) {
      try {
        await api.delete(`/scholarships/${id}`);
        fetchScholarships();
        showToast("Scholarship deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  const statusColors: any = { "Open": "bg-green-100 text-green-700", "Closing Soon": "bg-red-100 text-red-700", "Upcoming": "bg-blue-100 text-blue-700", "Closed": "bg-gray-100 text-gray-500" };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="font-bold text-gray-900">Scholarship Management ({filtered.length})</h2>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative flex-1 min-w-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="w-full sm:w-auto pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
          </div>
          <button 
            onClick={() => setShowModal(true)} 
            className="flex flex-shrink-0 items-center gap-1.5 px-4 py-2 bg-[#500000] text-white text-sm rounded-lg font-medium whitespace-nowrap transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
          >
            <Plus size={14} /> Add Scholarship
          </button>
        </div>
      </div>

      <div className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: "#FDF5F7" }}>
              <tr>
                {["Scholarship", "Country", "Degree", "Funding", "Status", "Deadline", "Actions"].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, index) => (
                <tr key={s._id || s.id || index} className="border-t border-gray-50 hover:bg-gray-50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span>{s.countryFlag}</span>
                      <div>
                        <div className="font-medium text-gray-900 text-xs">{s.name}</div>
                        <div className="text-xs text-gray-400">{s.university}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{s.country}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{s.degree.slice(0, 2).join(", ")}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{s.fundingType}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[s.status]}`}>{s.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-600">{s.daysLeft ? `${s.daysLeft}d` : "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Link to={`/scholarships/${s.slug || s._id || s.id}`} className="p-1.5 rounded hover:bg-gray-100 text-blue-500"><Eye size={13} /></Link>
                      <button onClick={() => { setEditItem(s); setForm({ name: s.name, slug: s.slug || "", country: s.country, degree: s.degree.join(", "), fundingType: s.fundingType, status: s.status, ieltsRequired: s.ieltsRequired, deadline: s.deadline, university: s.university, description: s.description, officialLink: s.officialLink || "", lastVerified: s.lastVerified || "" }); setShowModal(true); }} className="p-1.5 rounded hover:bg-gray-100 text-gray-500"><Edit size={13} /></button>
                      <button onClick={() => handleDelete(s._id || s.id)} className="p-1.5 rounded hover:bg-gray-100 text-red-500"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">{editItem ? "Edit Scholarship" : "Add New Scholarship"}</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: "Scholarship Name", key: "name", type: "text" },
                { label: "URL Slug (Custom)", key: "slug", type: "text", placeholder: "e.g., turkiye-burslari-2027" },
                { label: "Country", key: "country", type: "text" },
                { label: "University", key: "university", type: "text" },
                { label: "Degree Level(s)", key: "degree", type: "text", placeholder: "Bachelor, Master's, PhD" },
                { label: "Deadline", key: "deadline", type: "text", placeholder: "e.g., 2027-02-28" },
                { label: "Official website", key: "officialLink", type: "url", placeholder: "https://…" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs text-gray-500 mb-1 block">{f.label}</label>
                  <input type={f.type} value={form[f.key] || ""} onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                </div>
              ))}
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Last verified against the official source</label>
                <div className="flex gap-2">
                  <input type="date" value={form.lastVerified || ""} onChange={e => setForm((p: any) => ({ ...p, lastVerified: e.target.value }))} className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                  <button type="button" onClick={() => setForm((p: any) => ({ ...p, lastVerified: new Date().toISOString().slice(0, 10) }))} className="px-3 py-2 rounded-lg text-xs font-semibold border border-[#500000]/20 text-[#500000] hover:bg-[#500000]/5">Verified today</button>
                </div>
                <p className="text-[11px] text-gray-400 mt-1">Shown to students as "Verified on …". Update it whenever you re-check the details.</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Funding Type</label>
                <select value={form.fundingType} onChange={e => setForm((p: any) => ({ ...p, fundingType: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none bg-white">
                  {["Fully Funded", "Partially Funded", "Self-Funded"].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Status</label>
                <select value={form.status} onChange={e => setForm((p: any) => ({ ...p, status: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none bg-white">
                  {["Open", "Closing Soon", "Upcoming", "Closed"].map(v => <option key={v} value={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Description</label>
                <textarea value={form.description || ""} onChange={e => setForm((p: any) => ({ ...p, description: e.target.value }))} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none resize-none" />
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="ielts" checked={form.ieltsRequired} onChange={e => setForm((p: any) => ({ ...p, ieltsRequired: e.target.checked }))} />
                <label htmlFor="ielts" className="text-sm text-gray-700">IELTS Required</label>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button 
                onClick={handleSave} 
                className="flex-1 py-2.5 bg-[#500000] text-white rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
              >
                {editItem ? "Update" : "Add Scholarship"}
              </button>
              <button 
                onClick={() => { setShowModal(false); setEditItem(null); }} 
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 transition-all duration-200 hover:bg-gray-50 active:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === STUDENT MANAGEMENT ===
function StudentManagement({ showToast, setActiveTab, setAppFilter }: any) {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [viewItem, setViewItem] = useState<any>(null);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState<any>({ name: "", email: "", targetCountry: "", targetDegree: "", gpa: "", ieltsStatus: "No IELTS" });

  const fetchStudents = async () => {
    try {
      const data = await api.get('/users');
      setStudents(data);
    } catch (err) {
      showToast("Failed to fetch students", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  if (loading) return <TableSkeleton />;

  const handleSave = async () => {
    try {
      if (editItem) {
        await api.put(`/users/${editItem.id || editItem._id}`, form);
        showToast("Student profile updated");
      }
      fetchStudents();
      setShowModal(false);
      setEditItem(null);
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete student?")) {
      try {
        await api.delete(`/users/${id}`);
        fetchStudents();
        showToast("Student deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h2 className="font-bold text-gray-900">Student Management ({students.length})</h2>
        <div className="relative w-full sm:w-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search students..." className="w-full sm:w-auto pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
        </div>
      </div>

      <div className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge overflow-hidden">
        <table className="w-full text-sm">
          <thead style={{ backgroundColor: "#FDF5F7" }}>
            <tr>
              {["Student", "Target Country", "Degree", "GPA", "IELTS", "Applications", "Status", "Actions"].map(h => (
                <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {students.map((s: any, i) => (
              <tr key={s._id || s.id || i} className="border-t border-gray-50 hover:bg-gray-50 transition">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ backgroundColor: "#500000" }}>{s.name?.charAt(0)}</div>
                    <div>
                      <div className="font-medium text-gray-900 text-xs">{s.name}</div>
                      <div className="text-xs text-gray-400">{s.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-gray-600">{s.targetCountry}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{s.targetDegree}</td>
                <td className="px-4 py-3 text-xs font-semibold" style={{ color: "#500000" }}>{s.gpa}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{s.ieltsStatus}</td>
                <td className="px-4 py-3 text-xs text-gray-600">{s.applications?.length || 0}</td>
                <td className="px-4 py-3">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 font-medium">Active</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => setViewItem(s)} className="p-1.5 rounded hover:bg-gray-100 text-blue-500 transition-colors"><Eye size={13} /></button>
                    <button onClick={() => { setEditItem(s); setForm({ name: s.name, email: s.email, targetCountry: s.targetCountry, targetDegree: s.targetDegree, gpa: s.gpa, ieltsStatus: s.ieltsStatus }); setShowModal(true); }} className="p-1.5 rounded hover:bg-gray-100 text-yellow-500 transition-colors"><Edit size={13} /></button>
                    <button onClick={() => handleDelete(s.id || s._id)} className="p-1.5 rounded hover:bg-gray-100 text-red-500 transition-colors"><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* View Profile Modal */}
      {viewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="relative h-24 bg-gradient-to-r from-[#500000] to-[#39000D]">
              <button onClick={() => setViewItem(null)} className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"><X size={18} /></button>
            </div>
            <div className="px-8 pb-8">
              <div className="relative -mt-12 mb-4 flex justify-between items-end">
                <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-xl">
                  <div className="w-full h-full rounded-xl flex items-center justify-center text-white text-3xl font-black" style={{ backgroundColor: "#500000" }}>{viewItem.name?.charAt(0)}</div>
                </div>
                <div className="flex gap-2 pb-2">
                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold uppercase tracking-wider">Active</span>
                  <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider">Verified</span>
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-black text-gray-900">{viewItem.name}</h3>
                <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm"><Mail size={14} /> {viewItem.email}</p>
                <p className="text-gray-500 flex items-center gap-1.5 mt-1 text-sm"><Phone size={14} /> {viewItem.phone || "No phone added"}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-8">
                {[
                  { label: "Target Country", value: viewItem.targetCountry, icon: <Globe size={14} /> },
                  { label: "GPA / Result", value: viewItem.gpa, icon: <BarChart3 size={14} /> },
                  { label: "Current Education", value: viewItem.educationLevel, icon: <BookOpen size={14} /> },
                  { label: "Target Degree", value: viewItem.targetDegree, icon: <GraduationCap size={14} /> },
                  { label: "Target Subject", value: viewItem.targetSubject, icon: <BookOpen size={14} /> },
                  { label: "IELTS Status", value: viewItem.ieltsStatus, icon: <FileText size={14} /> },
                  { label: "Budget Range", value: viewItem.budget, icon: <DollarSign size={14} /> },
                  { label: "Passport Status", value: viewItem.passportStatus, icon: <UserCheck size={14} /> },
                ].map((item, idx) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-2xl border border-gray-100">
                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1.5">
                      <span className="text-[#500000]">{item.icon}</span> {item.label}
                    </div>
                    <div className="text-xs font-bold text-gray-800 truncate">{item.value || "N/A"}</div>
                  </div>
                ))}
              </div>

              {/* Uploaded Documents Section */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4 border-l-4 border-[#500000] pl-3">
                  <h4 className="flex items-center gap-2 font-black text-gray-900 text-sm">
                    <Paperclip size={16} className="text-[#500000]" /> Verification Documents
                  </h4>
                  {viewItem.documents && Object.keys(viewItem.documents).length > 0 && (
                    <button 
                      onClick={() => {
                        Object.values(viewItem.documents).forEach((url: any) => {
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = '';
                          link.target = '_blank';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        });
                      }}
                      className="text-[10px] font-bold text-white bg-[#500000] px-2 py-1 rounded-lg flex items-center gap-1 hover:opacity-90 shadow-sm"
                    >
                      <Download size={10} /> Download All
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {viewItem.documents && Object.keys(viewItem.documents).length > 0 ? (
                    Object.entries(viewItem.documents).map(([key, url]: any) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-white hover:shadow-sm transition-all group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#50000010] text-[#500000] flex items-center justify-center">
                            <FileText size={14} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-800 capitalize truncate w-32 sm:w-40">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                            <p className="text-[10px] text-gray-400">PDF/Image Document</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <a href={url} target="_blank" rel="noreferrer" className="p-1.5 bg-white text-[#500000] rounded-lg border border-gray-100 hover:border-[#500000] transition-colors"><Eye size={12} /></a>
                          <a href={url} download className="p-1.5 bg-[#500000] text-white rounded-lg hover:opacity-90 transition-colors shadow-sm"><Download size={12} /></a>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <p className="text-xs text-gray-500 font-medium">No documents uploaded yet.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-gray-900 text-sm">Profile Completion</h4>
                  <span className="text-xs font-bold text-[#500000]">{viewItem.profileCompletion || 0}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-[#500000] rounded-full transition-all duration-1000" style={{ width: `${viewItem.profileCompletion || 0}%` }} />
                </div>
                <div className="flex items-center gap-2 pt-4">
                  <button 
                    onClick={() => {
                      setAppFilter(viewItem.name);
                      setActiveTab("applications");
                      setViewItem(null);
                    }}
                    className="flex-1 py-3 bg-[#500000] text-white rounded-xl font-bold text-sm shadow-lg shadow-[#50000040] hover:opacity-90 active:scale-[0.98] transition-all"
                  >
                    View Applications
                  </button>
                  <button onClick={() => { setEditItem(viewItem); setForm({ ...viewItem }); setShowModal(true); setViewItem(null); }} className="px-5 py-3 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 active:scale-[0.98] transition-all"><Edit size={18} /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">Edit Student</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              {[
                { label: "Name", key: "name" },
                { label: "Email", key: "email" },
                { label: "Target Country", key: "targetCountry" },
                { label: "Target Degree", key: "targetDegree" },
                { label: "GPA", key: "gpa" },
                { label: "IELTS Status", key: "ieltsStatus" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs text-gray-500 mb-1 block">{f.label}</label>
                  <input type="text" value={form[f.key as keyof typeof form]} onChange={e => setForm((p: any) => ({ ...p, [f.key]: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={handleSave} className="flex-1 py-2.5 text-white rounded-lg font-semibold text-sm" style={{ backgroundColor: "#500000" }}>Update Student</button>
              <button onClick={() => { setShowModal(false); setEditItem(null); }} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === APPLICATION MANAGEMENT ===
function ApplicationManagement({ showToast, filter, setFilter }: any) {
  const [apps, setApps] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any>(null);

  const fetchApps = async () => {
    try {
      const data = await api.get('/applications');
      setApps(data);
    } catch (err) {
      showToast("Failed to fetch applications", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, []);

  if (loading) return <TableSkeleton />;

  const filteredApps = filter 
    ? apps.filter(a => (a.student?.name || "").toLowerCase().includes(filter.toLowerCase())) 
    : apps;

  const statuses = ["Profile Received", "Document Checking", "Missing Documents", "SOP/CV Preparing", "Application Form Started", "Submitted", "Waiting for Result", "Interview Stage", "Visa Guidance", "Completed", "Rejected"];
  const statusColors: any = { 
    "Profile Received": "bg-blue-100 text-blue-700", 
    "Document Checking": "bg-yellow-100 text-yellow-700", 
    "SOP/CV Preparing": "bg-purple-100 text-purple-700", 
    "Submitted": "bg-green-100 text-green-700", 
    "Waiting for Result": "bg-gray-100 text-gray-700" 
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/applications/${id}`, { status });
      showToast(`Status updated to: ${status}`);
      fetchApps();
    } catch (err) {
      showToast("Update failed", "error");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-gray-900">Application Management {filter && `(Filtered: ${filter})`}</h2>
        {filter && (
          <button onClick={() => setFilter(null)} className="text-xs text-[#500000] font-bold hover:underline">Clear Filter</button>
        )}
      </div>

      <div className="space-y-4">
        {filteredApps.map(app => (
          <div key={app._id || app.id} className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge p-5">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-gray-900 text-sm">{app.student?.name}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[app.status] || "bg-gray-100 text-gray-600"}`}>{app.status}</span>
                </div>
                <p className="text-xs text-gray-500">{app.scholarship?.countryFlag} {app.scholarship?.country} • {app.scholarship?.name}</p>
                <p className="text-xs text-gray-400 mt-1">Advisor: {app.advisor} • Updated: {app.updatedAt ? new Date(app.updatedAt).toLocaleDateString() : app.lastUpdate}</p>
              </div>
              <div className="flex items-center gap-2">
                <select value={app.status} onChange={e => updateStatus(app._id || app.id, e.target.value)} className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 bg-white focus:outline-none font-medium">
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <button 
                  onClick={async () => {
                    setLoading(true);
                    try {
                      const details = await api.get(`/applications/${app._id || app.id}`);
                      setSelectedApp(details);
                    } catch (err) {
                      showToast("Failed to fetch application details", "error");
                    } finally {
                      setLoading(false);
                    }
                  }}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-blue-500 transition-all active:scale-95 border border-gray-100"
                  title="View Full Application Details"
                >
                  <Eye size={16} />
                </button>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Progress</span>
                <span style={{ color: "#500000" }}>{app.progress}%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full">
                <div className="h-full rounded-full" style={{ width: `${app.progress}%`, backgroundColor: "#500000" }} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full Application Details Modal */}
      {selectedApp && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full my-auto overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="relative h-28 bg-gradient-to-r from-[#500000] to-[#39000D] p-6 flex items-end">
              <button 
                onClick={() => setSelectedApp(null)} 
                className="absolute top-4 right-4 p-2 bg-black/20 hover:bg-black/40 text-white rounded-full transition-colors"
              >
                <X size={18} />
              </button>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-lg">
                  <div className="w-full h-full rounded-xl flex items-center justify-center text-white text-2xl font-black" style={{ backgroundColor: "#500000" }}>
                    {selectedApp.student?.name?.charAt(0)}
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-black text-white">{selectedApp.student?.name}</h3>
                  <p className="text-red-100/70 text-xs font-medium">Application ID: {selectedApp._id || selectedApp.id}</p>
                </div>
              </div>
            </div>

            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              {/* Status & Progress Section */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Current Status</p>
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${statusColors[selectedApp.status] || "bg-gray-100 text-gray-600"}`}>
                    {selectedApp.status}
                  </span>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Completion</p>
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div className="h-full bg-[#500000] rounded-full" style={{ width: `${selectedApp.progress}%` }} />
                    </div>
                    <span className="text-xs font-black text-[#500000]">{selectedApp.progress}%</span>
                  </div>
                </div>
              </div>

              {/* Student Profile Info */}
              <div className="mb-8">
                <h4 className="flex items-center gap-2 font-black text-gray-900 mb-4 text-sm border-l-4 border-[#500000] pl-3">
                  <Users size={16} className="text-[#500000]" /> Student Profile Information
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Email", value: selectedApp.student?.email, icon: <Mail size={12} /> },
                    { label: "Phone", value: selectedApp.student?.phone || "Not provided", icon: <Phone size={12} /> },
                    { label: "Current Education", value: selectedApp.student?.educationLevel, icon: <BookOpen size={12} /> },
                    { label: "GPA / Result", value: selectedApp.student?.gpa, icon: <BarChart3 size={12} /> },
                    { label: "IELTS Status", value: selectedApp.student?.ieltsStatus, icon: <FileText size={12} /> },
                    { label: "Target Degree", value: selectedApp.student?.targetDegree, icon: <GraduationCap size={12} /> },
                    { label: "Target Country", value: selectedApp.student?.targetCountry, icon: <Globe size={12} /> },
                    { label: "Budget", value: selectedApp.student?.budget, icon: <DollarSign size={12} /> },
                    { label: "Passport", value: selectedApp.student?.passportStatus, icon: <CheckCircle size={12} /> },
                  ].map((field, idx) => (
                    <div key={idx} className="p-3 brand-card-surface border border-brand-card-edge rounded-xl hover:border-[#50000030] transition-colors">
                      <div className="text-[10px] font-bold text-gray-400 uppercase flex items-center gap-1.5 mb-1">
                        {field.icon} {field.label}
                      </div>
                      <div className="text-xs font-bold text-gray-800 break-words">{field.value || "N/A"}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Uploaded Documents Section */}
              <div>
                <div className="flex items-center justify-between mb-4 border-l-4 border-[#500000] pl-3">
                  <h4 className="flex items-center gap-2 font-black text-gray-900 text-sm">
                    <Paperclip size={16} className="text-[#500000]" /> Verification Documents
                  </h4>
                  {selectedApp.student?.documents && Object.keys(selectedApp.student.documents).length > 1 && (
                    <button 
                      onClick={() => {
                        Object.values(selectedApp.student.documents).forEach((url: any) => {
                          const link = document.createElement('a');
                          link.href = url;
                          link.download = '';
                          link.target = '_blank';
                          document.body.appendChild(link);
                          link.click();
                          document.body.removeChild(link);
                        });
                      }}
                      className="text-[10px] font-bold text-white bg-[#500000] px-2 py-1 rounded-lg flex items-center gap-1 hover:opacity-90 shadow-sm"
                    >
                      <Download size={10} /> Download All
                    </button>
                  )}
                </div>
                <div className="space-y-2">
                  {selectedApp.student?.documents && Object.keys(selectedApp.student.documents).length > 0 ? (
                    Object.entries(selectedApp.student.documents).map(([key, url]: any) => (
                      <div key={key} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-100 hover:bg-white hover:shadow-sm transition-all group">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-[#50000010] text-[#500000] flex items-center justify-center">
                            <FileText size={14} />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-gray-800 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</p>
                            <p className="text-[10px] text-gray-400">PDF/Image Document</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <a 
                            href={url} 
                            target="_blank" 
                            rel="noreferrer"
                            className="p-2 bg-white text-[#500000] rounded-lg border border-gray-200 hover:border-[#500000] transition-colors shadow-sm"
                            title="Preview Document"
                          >
                            <Eye size={14} />
                          </a>
                          <a 
                            href={url} 
                            download
                            className="p-2 bg-[#500000] text-white rounded-lg hover:opacity-90 transition-colors shadow-md shadow-[#50000020]"
                            title="Download Document"
                          >
                            <Download size={14} />
                          </a>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                      <p className="text-xs text-gray-500">No documents uploaded yet by the student.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => setSelectedApp(null)}
                className="flex-1 py-2.5 text-xs font-bold text-gray-600 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors"
              >
                Close View
              </button>
              <button 
                onClick={() => {
                  window.open(`mailto:${selectedApp.student?.email}?subject=RizQara Application Update: ${selectedApp.scholarship?.name}`, '_blank');
                }}
                className="flex-1 py-2.5 text-xs font-bold text-white bg-[#500000] rounded-xl hover:opacity-90 transition-colors shadow-lg shadow-[#50000020] flex items-center justify-center gap-2"
              >
                <Mail size={14} /> Contact Student
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === NOTICE MANAGEMENT ===
function NoticeManagement({ showToast }: any) {
  const [noticeList, setNoticeList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ title: "", content: "", category: "General", isUrgent: false, isImportant: false });

  const fetchNotices = async () => {
    try {
      const data = await api.get('/notices');
      setNoticeList(data);
    } catch (err) {
      showToast("Failed to fetch notices", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  if (loading) return <GenericGridSkeleton />;

  const handleSave = async () => {
    try {
      if (editItem) {
        await api.put(`/notices/${editItem._id || editItem.id}`, form);
        showToast("Notice updated");
      } else {
        await api.post('/notices', form);
        showToast("Notice published");
      }
      fetchNotices();
      setShowModal(false);
      setEditItem(null);
      setForm({ title: "", content: "", category: "General", isUrgent: false, isImportant: false });
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this notice?")) {
      try {
        await api.delete(`/notices/${id}`);
        fetchNotices();
        showToast("Notice deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-gray-900">Notice Management</h2>
        <button 
          onClick={() => setShowModal(true)} 
          className="flex items-center gap-1.5 px-4 py-2 bg-[#500000] text-white text-sm rounded-lg font-medium transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
        >
          <Plus size={14} /> Add Notice
        </button>
      </div>

      <div className="space-y-3">
        {noticeList.map((n, i) => (
          <div key={n._id || n.id || i} className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  {n.isUrgent && <span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-600">🔴 Urgent</span>}
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded">{n.category}</span>
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">{n.title}</h4>
                <p className="text-xs text-gray-500 mt-1">{n.content.substring(0, 100)}...</p>
                <p className="text-xs text-gray-400 mt-1">{n.date}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => { setEditItem(n); setForm({ title: n.title, content: n.content, category: n.category, isUrgent: n.isUrgent, isImportant: n.isImportant }); setShowModal(true); }} className="p-1.5 rounded hover:bg-gray-100 text-yellow-500"><Edit size={13} /></button>
                <button onClick={() => handleDelete(n._id || n.id)} className="p-1.5 rounded hover:bg-gray-100 text-red-500"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-bold text-gray-900">{editItem ? "Edit Notice" : "Add Notice"}</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Title</label>
                <input type="text" value={form.title} onChange={e => setForm((p: any) => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Category</label>
                <select value={form.category} onChange={e => setForm((p: any) => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none">
                  {["Deadline Reminder", "New Scholarship Open", "Embassy Update", "RizQara Announcement", "Upcoming Scholarship"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Content</label>
                <textarea value={form.content} onChange={e => setForm((p: any) => ({ ...p, content: e.target.value }))} rows={4} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none resize-none" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isUrgent} onChange={e => setForm((p: any) => ({ ...p, isUrgent: e.target.checked }))} />
                  <span>Mark Urgent</span>
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isImportant} onChange={e => setForm((p: any) => ({ ...p, isImportant: e.target.checked }))} />
                  <span>Mark Important</span>
                </label>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button 
                onClick={handleSave} 
                className="flex-1 py-2.5 bg-[#500000] text-white rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
              >
                {editItem ? "Update Notice" : "Publish Notice"}
              </button>
              <button 
                onClick={() => { setShowModal(false); setEditItem(null); }} 
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 transition-all duration-200 hover:bg-gray-50 active:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === BLOG MANAGEMENT ===
function BlogManagement({ showToast }: any) {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState<any>({ title: "", slug: "", category: "", excerpt: "", content: "", author: "Admin", readTime: "5 min read", image: "" });

  const fetchBlogs = async () => {
    try {
      const data = await api.get('/blogs');
      setPosts(data);
    } catch (err) {
      showToast("Failed to fetch blogs", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  if (loading) return <GenericGridSkeleton />;

  const handleSave = async () => {
    if (!form.image) {
      showToast("Please upload an image", "error");
      return;
    }
    try {
      if (editItem) {
        await api.put(`/blogs/${editItem._id || editItem.id}`, form);
        showToast("Blog post updated successfully");
      } else {
        await api.post('/blogs', { ...form, date: new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) });
        showToast("New blog post published");
      }
      fetchBlogs();
      setShowModal(false);
      setEditItem(null);
      setForm({ title: "", slug: "", category: "", excerpt: "", content: "", author: "Admin", readTime: "5 min read", image: "" });
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const calculateReadTime = (text: string) => {
    if (!text) return "1 min read";
    const wordsPerMinute = 200;
    const words = text.trim().split(/\s+/).length;
    const minutes = Math.ceil(words / wordsPerMinute);
    return `${minutes} min read`;
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this post?")) {
      try {
        await api.delete(`/blogs/${id}`);
        fetchBlogs();
        showToast("Blog post deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-gray-900">Blog Management ({posts.length})</h2>
        <button 
          onClick={() => setShowModal(true)} 
          className="flex items-center gap-1.5 px-4 py-2 bg-[#500000] text-white text-sm rounded-lg font-medium transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
        >
          <Plus size={14} /> New Post
        </button>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {posts.map((p, i) => (
          <div key={p._id || p.id || i} className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge overflow-hidden">
            <div className="h-32 overflow-hidden">
              <OptimizedImage src={p.image || DEFAULT_SCHOLARSHIP_IMAGE} alt={p.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-4">
              <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-500">{p.category}</span>
              <h4 className="font-bold text-gray-900 text-sm mt-2 mb-1 line-clamp-2">{p.title}</h4>
              <p className="text-xs text-gray-400">{p.date} • {p.readTime}</p>
              <p className="text-xs text-gray-500 mt-2 line-clamp-2">{p.excerpt}</p>
              <div className="flex gap-2 mt-3">
                <Link to={`/blog/${p.slug || p._id || p.id}`} className="flex-1 py-1.5 text-xs text-center border rounded-lg" style={{ borderColor: "#50000030", color: "#500000" }}>View</Link>
                <button onClick={() => { setEditItem(p); setForm({ title: p.title, slug: p.slug || "", category: p.category, excerpt: p.excerpt, content: p.content || "", author: p.author || "Admin", readTime: p.readTime || "5 min read", image: p.image }); setShowModal(true); }} className="flex-1 py-1.5 text-xs text-white rounded-lg" style={{ backgroundColor: "#500000" }}>Edit</button>
                <button onClick={() => handleDelete(p._id || p.id)} className="p-1.5 rounded hover:bg-gray-100 text-red-500 transition-colors"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between mb-4 flex-shrink-0">
              <h3 className="font-bold text-gray-900">{editItem ? "Edit Post" : "Add Post"}</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }}><X size={18} /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Title</label>
                  <input value={form.title} onChange={e => setForm((p: any) => ({ ...p, title: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">URL Slug (Custom)</label>
                  <input value={form.slug} onChange={e => setForm((p: any) => ({ ...p, slug: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" placeholder="e.g. mext-scholarship-guide" />
                </div>
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Category</label>
                <input value={form.category} onChange={e => setForm((p: any) => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">Full Content (HTML Supported)</label>
                <textarea 
                  value={form.content} 
                  onChange={e => {
                    const val = e.target.value;
                    const autoExcerpt = val.substring(0, 150).replace(/<[^>]*>?/gm, '') + (val.length > 150 ? '...' : '');
                    setForm((p: any) => ({ ...p, content: val, excerpt: autoExcerpt, readTime: calculateReadTime(val) }));
                  }} 
                  rows={10} 
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" 
                  placeholder="Write your blog content here..." 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Author</label>
                  <input value={form.author} onChange={e => setForm((p: any) => ({ ...p, author: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Read Time</label>
                  <input value={form.readTime} onChange={e => setForm((p: any) => ({ ...p, readTime: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
                </div>
              </div>

              <ImageUpload value={form.image} onChange={val => setForm((p: any) => ({ ...p, image: val }))} label="Blog Cover Image" />
            </div>

            <div className="flex gap-2 mt-6 pt-4 border-t border-gray-100 flex-shrink-0">
              <button 
                onClick={handleSave} 
                className="flex-1 py-2.5 bg-[#500000] text-white rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
              >
                {editItem ? "Update Post" : "Add Post"}
              </button>
              <button 
                onClick={() => { setShowModal(false); setEditItem(null); }} 
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 transition-all duration-200 hover:bg-gray-50 active:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === TESTIMONIAL MANAGEMENT ===
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="text-xs font-semibold text-gray-500 mb-1 block">{label}</label>{children}</div>;
}

const EMPTY_STORY = { name: "", country: "", program: "", university: "", scholarship: "", year: "", feedback: "", status: "Enrolled", rating: 5, featured: false, image: "", coverImage: "", videoUrl: "" };

function TestimonialManagement({ showToast }: any) {
  const [list, setList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>(EMPTY_STORY);
  const set = (key: string, value: any) => setForm((p: any) => ({ ...p, [key]: value }));

  const fetchTestimonials = async () => {
    try {
      const data = await api.get('/testimonials');
      setList(data);
    } catch (err) {
      showToast("Failed to fetch success stories", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
  }, []);

  if (loading) return <GenericGridSkeleton />;

  const openNew = () => { setEditItem(null); setForm(EMPTY_STORY); setShowModal(true); };
  const openEdit = (t: any) => { setEditItem(t); setForm({ ...EMPTY_STORY, ...t, rating: t.rating || 5, featured: !!t.featured }); setShowModal(true); };
  const close = () => { setShowModal(false); setEditItem(null); setForm(EMPTY_STORY); };

  const handleSave = async () => {
    if (!form.name.trim() || !form.feedback.trim()) { showToast("Name and review are required", "error"); return; }
    setSaving(true);
    try {
      const { _id, id, __v, createdAt, updatedAt, ...payload } = form;
      if (editItem) {
        await api.put(`/testimonials/${editItem._id || editItem.id}`, payload);
        showToast("Story updated");
      } else {
        await api.post('/testimonials', payload);
        showToast("New story added");
      }
      await fetchTestimonials();
      close();
    } catch (err) {
      showToast("Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const toggleFeatured = async (t: any) => {
    try {
      await api.put(`/testimonials/${t._id || t.id}`, { featured: !t.featured });
      fetchTestimonials();
    } catch {
      showToast("Update failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this success story? This cannot be undone.")) {
      try {
        await api.delete(`/testimonials/${id}`);
        fetchTestimonials();
        showToast("Story deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  const input = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#500000]";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="font-bold text-gray-900">Success Stories ({list.length})</h2>
          <p className="text-xs text-gray-500">Shown on the home page (first 6, featured first) and the Success Gallery page.</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-1.5 px-4 py-2 text-white text-sm rounded-lg" style={{ backgroundColor: "#500000" }}>
          <Plus size={14} /> Add Story
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {list.map((t, i) => (
          <div key={t._id || t.id || i} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="relative h-32 bg-gray-100">
              {t.coverImage || t.image ? (
                <OptimizedImage src={t.coverImage || t.image} alt={t.name} className={`w-full h-full object-cover ${t.coverImage ? "" : "object-top"}`} />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">No photo yet</div>
              )}
              {t.featured && <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-[#500000] shadow">★ Featured</span>}
              {t.videoUrl && <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#500000] text-white shadow">▶ Video</span>}
              {t.image && t.coverImage && (
                <OptimizedImage src={t.image} alt="" className="absolute -bottom-5 right-3 w-11 h-11 rounded-full object-cover object-top ring-2 ring-white" />
              )}
            </div>
            <div className="p-4">
              <div className="font-bold text-gray-900 text-sm">{t.name}</div>
              <div className="text-xs text-gray-500 truncate">{[t.scholarship, t.university, t.country].filter(Boolean).join(" · ") || t.program}</div>
              <div className="flex gap-0.5 my-2">{[...Array(5)].map((_, s) => <Star key={s} size={11} fill={s < (t.rating || 5) ? "#F5A524" : "none"} color={s < (t.rating || 5) ? "#F5A524" : "#D0D5DD"} />)}</div>
              <p className="text-xs text-gray-600 italic line-clamp-2 mb-3">"{t.feedback}"</p>
              <div className="flex items-center justify-between">
                <span className={`text-xs px-2 py-0.5 rounded-full ${t.status === "Enrolled" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{t.status}</span>
                <div className="flex gap-1">
                  <button onClick={() => toggleFeatured(t)} title={t.featured ? "Remove from featured" : "Mark as featured"} className={`p-1.5 rounded hover:bg-gray-100 ${t.featured ? "text-amber-500" : "text-gray-400"}`}><Star size={13} fill={t.featured ? "currentColor" : "none"} /></button>
                  <button onClick={() => openEdit(t)} title="Edit" className="p-1.5 rounded hover:bg-gray-100 text-yellow-600"><Edit size={13} /></button>
                  <button onClick={() => handleDelete(t._id || t.id)} title="Delete" className="p-1.5 rounded hover:bg-gray-100 text-red-500"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editItem ? "Edit Success Story" : "Add Success Story"}</h3>
              <button onClick={close} aria-label="Close"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-4 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Student name *"><input value={form.name} onChange={e => set("name", e.target.value)} className={input} /></Field>
                <Field label="Scholarship won"><input value={form.scholarship} onChange={e => set("scholarship", e.target.value)} placeholder="e.g. Stipendium Hungaricum" className={input} /></Field>
                <Field label="University"><input value={form.university} onChange={e => set("university", e.target.value)} className={input} /></Field>
                <Field label="Program"><input value={form.program} onChange={e => set("program", e.target.value)} placeholder="e.g. BSc Computer Engineering" className={input} /></Field>
                <Field label="Destination country"><input value={form.country} onChange={e => set("country", e.target.value)} className={input} /></Field>
                <Field label="Year"><input value={form.year} onChange={e => set("year", e.target.value)} placeholder="e.g. 2026" className={input} /></Field>
                <Field label="Status">
                  <select value={form.status} onChange={e => set("status", e.target.value)} className={`${input} bg-white`}>
                    {["Enrolled", "Visa Approved", "Selected", "Under Process", "Applied"].map(s => <option key={s}>{s}</option>)}
                  </select>
                </Field>
                <Field label="Rating">
                  <div className="flex items-center gap-1 h-[38px]">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button key={n} type="button" onClick={() => set("rating", n)} aria-label={`${n} stars`}>
                        <Star size={22} fill={n <= form.rating ? "#F5A524" : "none"} color={n <= form.rating ? "#F5A524" : "#D0D5DD"} />
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="Student's review *">
                <textarea value={form.feedback} onChange={e => set("feedback", e.target.value)} rows={4} className={`${input} resize-none`} placeholder="In the student's own words…" />
              </Field>
              <div className="grid sm:grid-cols-2 gap-3">
                <ImageUpload value={form.image} onChange={val => set("image", val)} label="Student photo" hint="A clear portrait of the student (square works best)." />
                <ImageUpload value={form.coverImage} onChange={val => set("coverImage", val)} label="Campus / celebration photo" hint="Optional: at the university, arrival, or with the offer letter. Landscape works best." />
              </div>
              <Field label="Video testimonial link (optional)">
                <input value={form.videoUrl} onChange={e => set("videoUrl", e.target.value)} placeholder="YouTube, YouTube Shorts, Vimeo or .mp4 link" className={input} />
                {form.videoUrl && !parseVideoUrl(form.videoUrl) && <p className="text-[11px] text-red-500 mt-1">This link isn't a YouTube, Vimeo or video-file link, so it won't play.</p>}
                {form.videoUrl && parseVideoUrl(form.videoUrl) && <p className="text-[11px] text-green-600 mt-1">✓ Video link recognised — the card will show a "Watch story" button.</p>}
              </Field>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={form.featured} onChange={e => set("featured", e.target.checked)} className="w-4 h-4 accent-[#500000]" />
                Featured — show first and on the home page
              </label>
              <p className="text-[11px] text-gray-400">Only publish photos and reviews the student has agreed to share.</p>
            </div>
            <div className="flex gap-2 px-6 py-4 border-t border-gray-100">
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 text-white rounded-lg font-semibold text-sm disabled:opacity-60" style={{ backgroundColor: "#500000" }}>{saving ? "Saving…" : editItem ? "Update Story" : "Add Story"}</button>
              <button onClick={close} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === TEAM & OFFICE ===
const EMPTY_MEMBER = { name: "", role: "", photo: "", bio: "", languages: "", specialties: "", linkedin: "", order: 0, active: true };
const OFFICE_FIELDS = [
  { key: "officeName", label: "Office name" },
  { key: "address", label: "Street address", placeholder: "e.g. House 12, Road 5, Dhanmondi" },
  { key: "city", label: "City", placeholder: "e.g. Dhaka 1205, Bangladesh" },
  { key: "hours", label: "Office hours" },
  { key: "mapQuery", label: "Map location (optional)", placeholder: "Coordinates like 23.7465,90.3760 if the address isn't found" },
];

function TeamOfficeManagement({ showToast }: any) {
  const [team, setTeam] = useState<any[]>([]);
  const [office, setOffice] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState<any>(EMPTY_MEMBER);
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: any) => setForm((p: any) => ({ ...p, [k]: v }));
  const input = "w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#500000]";

  const load = async () => {
    try {
      const [t, o] = await Promise.all([api.get("/team/all"), api.get("/settings")]);
      setTeam(t); setOffice(o);
    } catch { showToast("Failed to load team", "error"); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);
  if (loading) return <GenericGridSkeleton />;

  const openNew = () => { setForm({ ...EMPTY_MEMBER, order: team.length }); setEditing("new"); };
  const openEdit = (m: any) => { setForm({ ...EMPTY_MEMBER, ...m, languages: (m.languages || []).join(", "), specialties: (m.specialties || []).join(", ") }); setEditing(m); };
  const list = (v: string) => v.split(",").map(x => x.trim()).filter(Boolean);

  const saveMember = async () => {
    if (!form.name.trim()) return showToast("Name is required", "error");
    setSaving(true);
    const payload = { name: form.name, role: form.role, photo: form.photo, bio: form.bio, linkedin: form.linkedin, order: Number(form.order) || 0, active: !!form.active, languages: list(form.languages), specialties: list(form.specialties) };
    try {
      if (editing === "new") await api.post("/team", payload); else await api.put(`/team/${editing._id}`, payload);
      showToast(editing === "new" ? "Team member added" : "Team member updated");
      setEditing(null); load();
    } catch { showToast("Save failed", "error"); }
    finally { setSaving(false); }
  };

  const remove = async (m: any) => {
    if (!confirm(`Remove ${m.name} from the team page? This cannot be undone.`)) return;
    try { await api.delete(`/team/${m._id}`); showToast("Removed", "error"); load(); } catch { showToast("Delete failed", "error"); }
  };

  const saveOffice = async () => {
    try { setOffice(await api.put("/settings", office)); resetSiteSettings(); showToast("Office details saved"); }
    catch { showToast("Save failed", "error"); }
  };

  return (
    <div className="space-y-8">
      <section className="bg-white rounded-2xl border border-gray-100 p-5">
        <h2 className="font-bold text-gray-900">Office details</h2>
        <p className="text-xs text-gray-500 mb-4">Shown on the Contact and About pages (with a Google map) and in the footer. Leave the address empty to keep showing "Global Offices".</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {OFFICE_FIELDS.map(f => (
            <div key={f.key} className={f.key === "address" || f.key === "mapQuery" ? "sm:col-span-2" : ""}>
              <label className="text-xs font-semibold text-gray-500 mb-1 block">{f.label}</label>
              <input value={office[f.key] || ""} onChange={e => setOffice((o: any) => ({ ...o, [f.key]: e.target.value }))} placeholder={(f as any).placeholder} className={input} />
            </div>
          ))}
        </div>
        <button onClick={saveOffice} className="mt-4 px-5 py-2 rounded-lg text-white text-sm font-semibold" style={{ backgroundColor: "#500000" }}>Save office details</button>
      </section>

      <section>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-bold text-gray-900">Counsellors ({team.length})</h2>
            <p className="text-xs text-gray-500">Shown on the About page as "Meet your counsellors", in this order.</p>
          </div>
          <button onClick={openNew} className="flex items-center gap-1.5 px-4 py-2 text-white text-sm rounded-lg" style={{ backgroundColor: "#500000" }}><Plus size={14} /> Add counsellor</button>
        </div>
        {team.length === 0 && <p className="text-sm text-gray-500 bg-white rounded-2xl border border-dashed border-gray-200 p-8 text-center">No team members yet. Add your counsellors so students can see the real people behind RizQara.</p>}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {team.map(m => (
            <div key={m._id} className={`bg-white rounded-2xl border border-gray-100 p-4 flex gap-3 ${m.active ? "" : "opacity-60"}`}>
              {m.photo ? <OptimizedImage src={m.photo} alt={m.name} className="w-14 h-14 rounded-full object-cover object-top flex-shrink-0" /> : <div className="w-14 h-14 rounded-full flex-shrink-0 flex items-center justify-center text-white font-bold" style={{ backgroundColor: "#500000" }}>{m.name.charAt(0)}</div>}
              <div className="flex-1 min-w-0">
                <div className="font-bold text-sm text-gray-900 truncate">{m.name}{!m.active && <span className="ml-2 text-[10px] font-semibold text-gray-400">HIDDEN</span>}</div>
                <div className="text-xs text-gray-500 truncate">{m.role}</div>
                <div className="flex gap-1 mt-2">
                  <button onClick={() => openEdit(m)} className="p-1.5 rounded hover:bg-gray-100 text-yellow-600" title="Edit"><Edit size={13} /></button>
                  <button onClick={() => remove(m)} className="p-1.5 rounded hover:bg-gray-100 text-red-500" title="Delete"><Trash2 size={13} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[92vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">{editing === "new" ? "Add counsellor" : "Edit counsellor"}</h3>
              <button onClick={() => setEditing(null)} aria-label="Close"><X size={18} /></button>
            </div>
            <div className="px-6 py-5 space-y-3 overflow-y-auto">
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Name *"><input value={form.name} onChange={e => set("name", e.target.value)} className={input} /></Field>
                <Field label="Role"><input value={form.role} onChange={e => set("role", e.target.value)} placeholder="e.g. Senior Counsellor — Europe" className={input} /></Field>
                <Field label="Languages (comma separated)"><input value={form.languages} onChange={e => set("languages", e.target.value)} placeholder="Bangla, English" className={input} /></Field>
                <Field label="Specialties (comma separated)"><input value={form.specialties} onChange={e => set("specialties", e.target.value)} placeholder="Hungary, SOP writing" className={input} /></Field>
                <Field label="LinkedIn URL"><input value={form.linkedin} onChange={e => set("linkedin", e.target.value)} className={input} /></Field>
                <Field label="Display order"><input type="number" value={form.order} onChange={e => set("order", e.target.value)} className={input} /></Field>
              </div>
              <Field label="Short bio (max 600 characters)"><textarea value={form.bio} maxLength={600} onChange={e => set("bio", e.target.value)} rows={3} className={`${input} resize-none`} /></Field>
              <ImageUpload value={form.photo} onChange={v => set("photo", v)} label="Photo" hint="A friendly, professional portrait (square works best)." />
              <label className="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" checked={!!form.active} onChange={e => set("active", e.target.checked)} className="w-4 h-4 accent-[#500000]" /> Show on the website</label>
            </div>
            <div className="flex gap-2 px-6 py-4 border-t border-gray-100">
              <button onClick={saveMember} disabled={saving} className="flex-1 py-2.5 text-white rounded-lg font-semibold text-sm disabled:opacity-60" style={{ backgroundColor: "#500000" }}>{saving ? "Saving…" : "Save"}</button>
              <button onClick={() => setEditing(null)} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === FAQ MANAGEMENT ===
function FAQManagement({ showToast }: any) {
  const [faqList, setFaqList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ question: "", answer: "", category: "General" });

  const fetchFAQs = async () => {
    try {
      const data = await api.get('/faqs');
      setFaqList(data);
    } catch (err) {
      showToast("Failed to fetch FAQs", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFAQs();
  }, []);

  if (loading) return <GenericGridSkeleton />;

  const handleSave = async () => {
    try {
      if (editItem) {
        await api.put(`/faqs/${editItem.id || editItem._id}`, form);
        showToast("FAQ updated");
      } else {
        await api.post('/faqs', form);
        showToast("New FAQ added");
      }
      fetchFAQs();
      setShowModal(false);
      setEditItem(null);
      setForm({ question: "", answer: "", category: "General" });
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this FAQ?")) {
      try {
        await api.delete(`/faqs/${id}`);
        fetchFAQs();
        showToast("FAQ deleted", "error");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h2 className="font-bold text-gray-900">FAQ Management ({faqList.length})</h2>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-1.5 px-4 py-2 text-white text-sm rounded-lg" style={{ backgroundColor: "#500000" }}>
          <Plus size={14} /> Add FAQ
        </button>
      </div>
      <div className="space-y-3">
        {faqList.map((f: any) => (
          <div key={f.id || f._id} className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2 py-0.5 bg-gray-100 text-gray-500 rounded">{f.category}</span>
                </div>
                <h4 className="font-semibold text-gray-900 text-sm">{f.question}</h4>
                <p className="text-xs text-gray-500 mt-1">{f.answer.substring(0, 80)}...</p>
              </div>
              <div className="flex gap-1">
                <button onClick={() => { setEditItem(f); setForm({ question: f.question, answer: f.answer, category: f.category }); setShowModal(true); }} className="p-1 rounded hover:bg-gray-100 text-yellow-500"><Edit size={13} /></button>
                <button onClick={() => handleDelete(f.id || f._id)} className="p-1 rounded hover:bg-gray-100 text-red-500"><Trash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900">{editItem ? "Edit FAQ" : "Add FAQ"}</h3>
              <button onClick={() => { setShowModal(false); setEditItem(null); }}><X size={18} /></button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Question</label>
                <input value={form.question} onChange={e => setForm((p: any) => ({ ...p, question: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Answer</label>
                <textarea value={form.answer} onChange={e => setForm((p: any) => ({ ...p, answer: e.target.value }))} rows={4} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none resize-none" />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Category</label>
                <select value={form.category} onChange={e => setForm((p: any) => ({ ...p, category: e.target.value }))} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white">
                  {["General", "Documents", "Financial", "Scholarships", "Services", "Countries", "MBBS"].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button onClick={handleSave} className="flex-1 py-2.5 text-white rounded-lg font-semibold text-sm" style={{ backgroundColor: "#500000" }}>
                {editItem ? "Update FAQ" : "Add FAQ"}
              </button>
              <button onClick={() => { setShowModal(false); setEditItem(null); }} className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// === ANALYTICS ===
function Analytics() {
  const [scholarshipList, setScholarshipList] = useState<any[]>([]);
  const [statsData, setStatsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const [scholars, stats] = await Promise.all([
          api.get('/scholarships'),
          api.get('/stats')
        ]);
        setScholarshipList(scholars);
        setStatsData(stats);
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="font-bold text-gray-900">Analytics Overview</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Page Views", value: statsData?.pageViews?.toLocaleString() || "0", trend: "Active Analytics", icon: <Eye size={22} />, color: "#500000" },
          { label: "Profile Checks", value: statsData?.profileChecks?.toLocaleString() || "0", trend: "Total Leads", icon: <UserCheck size={22} />, color: "#783B55" },
          { label: "WhatsApp Clicks", value: statsData?.whatsappClicks?.toLocaleString() || "0", trend: "Active Advisor Clicks", icon: <MessageCircle size={22} />, color: "#783B55" },
          { label: "Applications Started", value: statsData?.applicationsStarted?.toLocaleString() || "0", trend: "Total Applications", icon: <ClipboardList size={22} />, color: "#F59E0B" },
        ].map((s, i) => (
          <div key={i} className="brand-card-surface rounded-xl p-4 shadow-sm border border-brand-card-edge transition-all hover:shadow-md">
            <div className="mb-2" style={{ color: s.color }}>{s.icon}</div>
            <div className="text-xl font-black text-gray-900 mb-0.5">{s.value}</div>
            <div className="text-xs text-gray-500">{s.label}</div>
            <div className="text-xs font-semibold text-gray-400 mt-1">{s.trend}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <div className="brand-card-surface rounded-xl p-5 shadow-sm border border-brand-card-edge">
          <h4 className="font-bold text-gray-900 mb-4">Recently Added Scholarships</h4>
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex items-center gap-3 py-2">
                  <Skeleton className="h-4 w-4 rounded" />
                  <Skeleton className="h-4 flex-1 rounded" />
                  <Skeleton className="h-4 w-12 rounded" />
                </div>
              ))}
            </div>
          ) : (
            scholarshipList.slice(0, 5).map((s: any, i: number) => (
              <div key={i} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-b-0">
                <span>{s.countryFlag}</span>
                <span className="text-sm text-gray-700 flex-1 line-clamp-1">{s.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-gray-500 bg-gray-100 px-2 py-1 rounded-md">{s.fundingType || "Funded"}</span>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="brand-card-surface rounded-xl p-5 shadow-sm border border-brand-card-edge">
          <h4 className="font-bold text-gray-900 mb-4">Top Countries by Interest</h4>
          {loading ? (
             <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex flex-col gap-2 py-2">
                  <div className="flex justify-between"><Skeleton className="h-4 w-24 rounded" /><Skeleton className="h-4 w-8 rounded" /></div>
                  <Skeleton className="h-1.5 w-full rounded" />
                </div>
              ))}
            </div>
          ) : (
            (statsData?.topCountries || []).map((c: any, i: number) => (
              <div key={i} className="py-2 border-b border-gray-50 last:border-b-0">
                <div className="flex justify-between text-sm mb-1">
                  <span>{c.country}</span>
                  <span className="font-semibold" style={{ color: "#500000" }}>{c.percent}%</span>
                </div>
                <div className="h-1.5 bg-gray-100 rounded-full">
                  <div className="h-full rounded-full" style={{ width: `${c.percent}%`, backgroundColor: "#500000" }} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// === ADMIN MESSAGES ===
function AdminMessages() {
  const [selectedMsg, setSelectedMsg] = useState<any>(null);
  const [replyText, setReplyText] = useState("");
  const [leads, setLeads] = useState<any[]>([]);
  const [conversations, setConversations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatHistory, setChatHistory] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      const [leadsData, convsData] = await Promise.all([
        api.get('/leads'),
        api.get('/messages/admin/conversations')
      ]);
      setLeads(leadsData);
      setConversations(convsData);
    } catch (err) {
      console.error("Failed to fetch communications data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchChatHistory = async (studentId: string) => {
    try {
      const data = await api.get(`/messages/admin/${studentId}`);
      setChatHistory(data);
    } catch (err) {
      console.error("Failed to fetch chat history", err);
    }
  };

  useEffect(() => {
    if (selectedMsg && !selectedMsg.isLead) {
      fetchChatHistory(selectedMsg.studentId);
      const interval = setInterval(() => fetchChatHistory(selectedMsg.studentId), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedMsg]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.put(`/leads/${id}`, { unread: false });
      fetchData();
    } catch (err) {
      console.error("Failed to mark as read", err);
    }
  };

  if (loading) return <GenericGridSkeleton />;

  const allMessages = [
    ...leads.map((l: any, index: number) => ({
      id: l._id || l.id || `lead-${index}`,
      studentId: l._id,
      student: l.name,
      message: `Profile Check: ${l.targetCountry} | ${l.targetSubject || l.targetDegree} | GPA: ${l.gpa}`,
      fullLeadData: l,
      time: l.createdAt ? new Date(l.createdAt).toLocaleDateString() : "Just now",
      unread: l.unread,
      isLead: true,
      phone: l.phone,
      email: l.email
    })),
    ...conversations.map((c: any) => ({
      id: c.student._id,
      studentId: c.student._id,
      student: c.student.name,
      message: c.lastMessage.content,
      time: c.lastMessage.createdAt ? new Date(c.lastMessage.createdAt).toLocaleDateString() : "Recently",
      unread: c.unreadCount > 0,
      isLead: false,
      phone: c.student.phone,
      email: c.student.email
    }))
  ];

  const handleSend = async () => {
    if (!replyText.trim() || !selectedMsg) return;
    try {
      const studentId = selectedMsg.studentId;
      const sentMsg = await api.post('/messages', {
        receiverId: studentId,
        content: replyText,
        isAdmin: true
      });
      
      setChatHistory(prev => [...prev, sentMsg]);
      setReplyText("");
    } catch (err) {
      console.error("Failed to send message", err);
    }
  };

  if (selectedMsg) {
    const history = selectedMsg.isLead 
      ? [{ isAdmin: false, content: selectedMsg.message, createdAt: selectedMsg.createdAt || new Date(), _id: "lead-init" }, ...chatHistory]
      : chatHistory;
    
    return (
      <div className="brand-card-surface rounded-2xl shadow-sm border border-brand-card-edge flex flex-col h-[calc(100vh-180px)] overflow-hidden animate-in fade-in slide-in-from-right-4 duration-300">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedMsg(null)} className="p-2 hover:bg-gray-100 rounded-xl transition text-gray-500">
              <ArrowLeft size={18} />
            </button>
            <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-sm" style={{ backgroundColor: selectedMsg.isLead ? "#3B82F6" : "#500000" }}>
              {selectedMsg.student.charAt(0)}
            </div>
            <div>
              <h3 className="font-bold text-gray-900 text-sm leading-tight">{selectedMsg.student}</h3>
              <p className="text-[10px] text-gray-500 font-medium">{selectedMsg.isLead ? "New Lead" : "Active Student"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a href={`tel:${selectedMsg.phone || "01915342776"}`} className="p-2 hover:bg-white hover:shadow-sm rounded-lg border border-transparent hover:border-gray-100 transition text-gray-600"><Phone size={16} /></a>
            <button className="p-2 hover:bg-white hover:shadow-sm rounded-lg border border-transparent hover:border-gray-100 transition text-gray-600"><MoreVertical size={16} /></button>
          </div>
        </div>

        {/* Chat Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FDF5F7]/30">
          <div className="text-center">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full border border-gray-50">Conversation Started</span>
          </div>

          {selectedMsg.isLead && (
            <div className="brand-card-surface rounded-2xl p-5 border border-blue-100 shadow-sm space-y-4">
              <div className="flex items-center gap-2 text-blue-600 font-bold text-xs uppercase tracking-wider">
                <FileText size={14} /> Profile Check Details
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { label: "Target Country", value: selectedMsg.fullLeadData?.targetCountry },
                  { label: "Target Subject", value: selectedMsg.fullLeadData?.targetSubject },
                  { label: "GPA/Result", value: selectedMsg.fullLeadData?.gpa },
                  { label: "IELTS Status", value: selectedMsg.fullLeadData?.ieltsStatus },
                  { label: "Budget", value: selectedMsg.fullLeadData?.budget },
                ].map((f, idx) => (
                  <div key={idx}>
                    <div className="text-[10px] text-gray-400 font-bold uppercase">{f.label}</div>
                    <div className="text-sm font-semibold text-gray-800">{f.value || "—"}</div>
                  </div>
                ))}
              </div>
              <div className="pt-3 border-t border-gray-50">
                <div className="text-[10px] text-gray-400 font-bold uppercase mb-1">Student Message</div>
                <p className="text-sm text-gray-600 italic">"{selectedMsg.fullLeadData?.message || "No additional message"}"</p>
              </div>
            </div>
          )}
          
          {chatHistory.map((m: any, i: number) => (
            <div key={m._id || i} className={`flex ${m.isAdmin ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                m.isAdmin 
                  ? "bg-[#500000] text-white rounded-tr-none"
                  : "bg-white text-gray-800 border border-gray-100 rounded-tl-none"
              }`}>
                <p className="leading-relaxed">{m.content}</p>
                <div className={`text-[10px] mt-1 flex items-center gap-1 ${m.isAdmin ? "text-red-100/70" : "text-gray-400"}`}>
                  <Clock size={10} /> {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  {m.isAdmin && <CheckCircle size={10} className="ml-auto" />}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex items-end gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-100 focus-within:border-[#50000030] focus-within:bg-white transition-all">
            <button className="p-2 text-gray-400 hover:text-[#500000] transition"><Paperclip size={18} /></button>
            <textarea 
              value={replyText}
              onChange={e => setReplyText(e.target.value)}
              placeholder="Type your reply here..."
              rows={1}
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-1 resize-none max-h-32"
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
            />
            <button 
              onClick={handleSend}
              className="p-2.5 rounded-xl text-white transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:shadow-none"
              style={{ backgroundColor: "#500000" }}
              disabled={!replyText.trim()}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-bold text-gray-900 text-lg">Communications</h2>
          <p className="text-xs text-gray-500">Manage student inquiries and leads</p>
        </div>
        <span className="text-xs font-bold px-3 py-1.5 bg-[#50000010] text-[#500000] rounded-xl border border-[#50000020]">
          {leads.length} New Inquiries
        </span>
      </div>
      
      <div className="grid gap-3">
        {allMessages.map((m: any, i: number) => (
          <div 
            key={i} 
            onClick={() => {
              setSelectedMsg(m);
              if (m.isLead && m.unread) handleMarkAsRead(m.id);
            }}
            className={`bg-white rounded-2xl p-4 shadow-sm border cursor-pointer hover:shadow-md transition-all duration-300 group hover:-translate-y-0.5 ${
              m.unread ? "border-[#50000020]" : "border-gray-100"
            }`}
            style={m.unread ? { backgroundColor: m.isLead ? "#3B82F605" : "#50000004" } : {}}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0 shadow-sm transition-transform group-hover:scale-105" 
                  style={{ backgroundColor: m.isLead ? "#3B82F6" : "#500000" }}>
                  {m.student.charAt(0)}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold text-sm text-gray-900 group-hover:text-[#500000] transition-colors">{m.student}</span>
                    {m.unread && <span className={`w-2 h-2 rounded-full inline-block animate-pulse ${m.isLead ? "bg-blue-500" : "bg-[#500000]"}`} />}
                    {m.isLead && <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-100">Lead</span>}
                  </div>
                  <p className="text-xs text-gray-500 line-clamp-1 group-hover:text-gray-700 transition-colors">{m.message}</p>
                </div>
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                <span className="text-[10px] font-bold text-gray-400 flex items-center gap-1">
                  <Clock size={10} /> {m.time}
                </span>
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                   <span className="text-[10px] font-bold text-[#500000] flex items-center gap-1 uppercase tracking-wider">
                     Reply <ArrowRight size={10} />
                   </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {allMessages.length === 0 && (
          <div className="text-center py-20 brand-card-surface rounded-3xl border-2 border-dashed border-brand-card-edge">
            <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <MessageSquare size={32} className="text-gray-300" />
            </div>
            <h3 className="font-bold text-gray-900">No messages yet</h3>
            <p className="text-sm text-gray-500 mt-1">When students contact you, they will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ======================== CAROUSEL MANAGEMENT ========================

function CarouselManagement({ showToast }: any) {
  const [slides, setSlides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchSlides = async () => {
    try {
      const data = await api.get('/heroslides');
      setSlides(data);
    } catch (err) {
      showToast("Failed to fetch slides", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSlides(); }, []);

  if (loading) return <GenericGridSkeleton />;

  const openAdd = () => { setEditItem(null); setImageUrl(""); setShowModal(true); };
  const openEdit = (s: any) => { setEditItem(s); setImageUrl(s.image || ""); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditItem(null); setImageUrl(""); };

  const handleSave = async () => {
    if (!imageUrl.trim()) { showToast("Please upload or enter an image URL", "error"); return; }
    setSaving(true);
    try {
      if (editItem) {
        await api.put(`/heroslides/${editItem._id || editItem.id}`, { image: imageUrl });
        showToast("Slide image updated");
      } else {
        await api.post('/heroslides', { image: imageUrl, order: slides.length });
        showToast("Slide added to carousel");
      }
      closeModal();
      fetchSlides();
    } catch (err) {
      showToast(editItem ? "Failed to update slide" : "Failed to add slide", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this slide from the carousel?")) return;
    try {
      await api.delete(`/heroslides/${id}`);
      showToast("Slide deleted", "error");
      fetchSlides();
    } catch (err) {
      showToast("Delete failed", "error");
    }
  };

  const moveSlide = async (idx: number, dir: "up" | "down") => {
    const newSlides = [...slides];
    const swapIdx = dir === "up" ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= newSlides.length) return;
    [newSlides[idx], newSlides[swapIdx]] = [newSlides[swapIdx], newSlides[idx]];
    const withOrder = newSlides.map((s, i) => ({ ...s, order: i }));
    setSlides(withOrder);
    try {
      await api.patch('/heroslides/reorder', withOrder.map(s => ({ id: s._id || s.id, order: s.order })));
      showToast("Order saved");
    } catch {
      showToast("Failed to save order", "error");
      fetchSlides();
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="font-bold text-gray-900 text-lg">Hero Carousel</h2>
          <p className="text-xs text-gray-500 mt-0.5">{slides.length} slide{slides.length !== 1 ? "s" : ""} · use ↑↓ to reorder</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 text-white text-sm rounded-xl font-semibold shadow-sm transition hover:opacity-90 active:scale-95" style={{ backgroundColor: "#500000" }}>
          <Plus size={16} /> Add Image
        </button>
      </div>

      {slides.length === 0 && (
        <div className="text-center py-20 brand-card-surface rounded-3xl border-2 border-dashed border-brand-card-edge">
          <div className="w-16 h-16 bg-gray-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Image size={32} className="text-gray-300" />
          </div>
          <h3 className="font-bold text-gray-900">No slides yet</h3>
          <p className="text-sm text-gray-500 mt-1">Click "Add Image" to upload your first carousel slide.</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {slides.map((s: any, idx: number) => (
          <div key={s._id || s.id || idx} className="brand-card-surface rounded-2xl shadow-sm border border-brand-card-edge overflow-hidden flex flex-col group">
            <div className="relative aspect-video bg-gray-100 overflow-hidden">
              {s.image ? (
                <OptimizedImage src={s.image} alt={`Slide ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-300"><Image size={40} /></div>
              )}
              <div className="absolute top-2 left-2 flex items-center gap-1.5">
                {idx === 0 && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider text-white" style={{ backgroundColor: "#500000" }}>★ Shows First</span>
                )}
                <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-black/50 text-white backdrop-blur-sm">#{idx + 1}</span>
              </div>
              <button onClick={() => openEdit(s)} className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-gray-700 hover:bg-white hover:text-[#500000] shadow-sm transition opacity-0 group-hover:opacity-100" title="Replace image">
                <Edit size={13} />
              </button>
            </div>

            <div className="p-3 flex items-center justify-between bg-gray-50/60">
              <div className="flex items-center gap-1">
                <button onClick={() => moveSlide(idx, "up")} disabled={idx === 0} title="Move earlier" className="p-1.5 rounded-lg text-gray-500 hover:bg-white hover:shadow-sm hover:text-[#500000] transition disabled:opacity-30 disabled:pointer-events-none">
                  <ChevronUp size={16} />
                </button>
                <button onClick={() => moveSlide(idx, "down")} disabled={idx === slides.length - 1} title="Move later" className="p-1.5 rounded-lg text-gray-500 hover:bg-white hover:shadow-sm hover:text-[#500000] transition disabled:opacity-30 disabled:pointer-events-none">
                  <ChevronDown size={16} />
                </button>
                <span className="text-[10px] text-gray-400 font-medium ml-1">Reorder</span>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openEdit(s)} className="p-1.5 rounded-lg text-yellow-500 hover:bg-yellow-50 hover:text-yellow-600 transition" title="Edit image">
                  <Edit size={14} />
                </button>
                <button onClick={() => handleDelete(s._id || s.id)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 hover:text-red-600 transition" title="Delete slide">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-7">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{editItem ? "Edit Slide Image" : "Add Carousel Image"}</h3>
                <p className="text-xs text-gray-500 mt-0.5">Recommended: 16:9 ratio (e.g. 1920×1080px)</p>
              </div>
              <button onClick={closeModal} className="p-1.5 hover:bg-gray-100 rounded-full transition"><X size={18} /></button>
            </div>

            <ImageUpload value={imageUrl} onChange={(val: string) => setImageUrl(val)} label={editItem ? "Replace Image" : "Carousel Image"} />

            {imageUrl && (
              <div className="mt-4 rounded-xl overflow-hidden border border-gray-100 aspect-video bg-gray-50">
                <OptimizedImage src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button onClick={handleSave} disabled={saving || !imageUrl.trim()} className="flex-1 py-3 text-white rounded-xl font-bold text-sm transition hover:opacity-90 hover:shadow-lg active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2" style={{ backgroundColor: "#500000" }}>
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : editItem ? <Edit size={15} /> : <Plus size={15} />}
                {saving ? "Saving..." : editItem ? "Update Image" : "Add to Carousel"}
              </button>
              <button onClick={closeModal} className="flex-1 py-3 border border-gray-200 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50 transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PaymentManagement({ showToast }: { showToast: (msg: string, type?: "success" | "error") => void }) {

  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPayments = async () => {
    try {
      const data = await api.get('/payments/admin');
      setPayments(data);
    } catch (err) {
      console.error("Failed to fetch payments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/payments/admin/${id}`, { status });
      showToast(`Payment ${status} successfully`);
      fetchPayments();
    } catch (err) {
      showToast("Failed to update payment", "error");
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Verification</h2>
          <p className="text-sm text-gray-500">Review and verify student transaction requests</p>
        </div>
        <div className="flex items-center gap-3 brand-card-surface p-1.5 rounded-2xl shadow-sm border border-brand-card-edge">
           <span className="px-3 py-1 text-[10px] font-bold uppercase text-[#500000] bg-[#50000010] rounded-xl">Manual Review</span>
        </div>
      </div>

      <div className="brand-card-surface rounded-3xl shadow-xl shadow-gray-200/50 border border-brand-card-edge overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Student</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Transaction Info</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Purpose</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400">No payment requests found.</td>
                </tr>
              ) : (
                payments.map((p) => (
                  <tr key={p._id} className="hover:bg-gray-50/30 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#500000] text-white flex items-center justify-center font-bold">
                          {p.student?.name?.charAt(0) || "U"}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 text-sm">{p.student?.name || "Unknown"}</div>
                          <div className="text-[10px] text-gray-500">{p.student?.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 mb-1">
                        {['BKash', 'Nagad', 'Rocket'].includes(p.method) && (
                          <OptimizedImage
                            src={p.method === 'BKash' ? '/payment/Bkash.webp' : p.method === 'Nagad' ? '/payment/Nagad.webp' : '/payment/Rocket.webp'}
                            alt={p.method} 
                            className="h-4 w-4 object-contain rounded-sm" 
                          />
                        )}
                        <div className="inline-flex items-center px-2 py-0.5 bg-gray-100 rounded-md text-[10px] font-bold text-gray-700">
                          {p.method}
                        </div>
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono select-all">TrxID: {p.transactionId}</div>
                      <div className="text-[10px] text-gray-400 mt-1 italic">{new Date(p.createdAt).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium text-gray-700">{p.purpose}</span>
                    </td>
                    <td className="px-6 py-4 font-black text-gray-900">
                      {p.currency === "BDT" ? `৳${p.amount}` : `$${p.amount}`}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] px-2 py-1 rounded-lg font-bold uppercase tracking-tight ${
                        p.status === 'accepted' ? "bg-green-100 text-green-700" : 
                        p.status === 'rejected' ? "bg-red-100 text-red-700" : 
                        "bg-blue-100 text-blue-700"
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {p.status === 'pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleUpdateStatus(p._id, 'rejected')}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition"
                            title="Reject Payment"
                          >
                            <X size={18} />
                          </button>
                          <button 
                            onClick={() => handleUpdateStatus(p._id, 'accepted')}
                            className="p-2 text-green-500 hover:bg-green-50 rounded-xl transition"
                            title="Accept Payment"
                          >
                            <CheckCircle size={18} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-bold text-gray-300 uppercase italic">Verified</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// === RECEIPTS ===
function ReceiptGenerator() {
  const [data, setData] = useState({
    name: "",
    number: "",
    className: "",
    services: "",
    totalPayment: 0,
    paid: 0,
    currency: "USD"
  });

  const due = Math.max(0, data.totalPayment - data.paid);
  const invoiceNo = `INV-${new Date().getTime().toString().slice(-6)}`;
  const date = new Date().toLocaleDateString('en-GB');

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <h2 className="font-bold text-gray-900 text-lg">Generate Receipt</h2>
      <p className="text-sm text-gray-500 -mt-4">Create and print premium receipts for students.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:block [&>*]:min-w-0">
        {/* Form Controls (Hidden during print) */}
        <div className="space-y-5 brand-card-surface p-4 sm:p-6 rounded-2xl shadow-sm border border-brand-card-edge print:hidden h-fit [&_.grid>*]:min-w-0">
          <h3 className="font-bold text-[#500000] border-b pb-2 mb-4">Receipt Details</h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Student Name</label>
              <input type="text" className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.name} onChange={e => setData({...data, name: e.target.value})} placeholder="e.g. John Doe" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Phone Number</label>
              <input type="text" className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.number} onChange={e => setData({...data, number: e.target.value})} placeholder="e.g. 017..." />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Class / Target Degree</label>
            <input type="text" className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.className} onChange={e => setData({...data, className: e.target.value})} placeholder="e.g. Masters / BSc" />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1">Services Provided</label>
            <textarea rows={3} className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.services} onChange={e => setData({...data, services: e.target.value})} placeholder="e.g. University Application, Visa Support..." />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Currency</label>
              <select 
                className="w-full border rounded-lg p-2 text-sm bg-white focus:ring-2 focus:ring-[#500000]/20 outline-none"
                value={data.currency || "USD"} 
                onChange={e => setData({...data, currency: e.target.value})}
              >
                <option value="USD">USD ($)</option>
                <option value="BDT">BDT (৳)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Total Payment</label>
              <input type="number" className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.totalPayment || ""} onChange={e => setData({...data, totalPayment: Number(e.target.value)})} placeholder="0" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Paid Amount</label>
              <input type="number" className="w-full border rounded-lg p-2 text-sm focus:ring-2 focus:ring-[#500000]/20 outline-none" value={data.paid || ""} onChange={e => setData({...data, paid: Number(e.target.value)})} placeholder="0" />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex justify-end">
            <button onClick={handlePrint} className="px-6 py-2.5 bg-[#500000] text-white font-bold rounded-lg shadow-md hover:bg-[#39000D] transition-all flex items-center gap-2">
              <Receipt size={16} /> Print / Save as PDF
            </button>
          </div>
        </div>

        {/* Invoice Preview (Printed). On phones the A4 layout scrolls sideways instead of squashing. */}
        <div className="overflow-x-auto print:overflow-visible -mx-1 px-1">
        <div id="printable-receipt" className="min-w-[600px] print:min-w-0 brand-card-surface p-10 rounded-2xl shadow-lg border border-brand-card-edge print:shadow-none print:border-none print:p-0 relative mx-auto w-full max-w-3xl min-h-[800px]">
          <div className="absolute inset-0 bg-white z-0 rounded-2xl print:rounded-none"></div>
          
          <div className="relative z-10 h-full flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-start border-b-2 border-[#500000] pb-6 mb-8">
              <div className="flex items-center gap-4">
                <OptimizedImage src="/mainlogo.webp" alt="Rizqara Global Education" className="h-16 object-contain" />
                <div>
                  <h1 className="text-2xl font-black text-[#500000] tracking-tight uppercase">Rizqara Global Education</h1>
                  <p className="text-sm text-gray-500 font-medium tracking-wide">Your Gateway to Global Success</p>
                </div>
              </div>
              <div className="text-right">
                <h2 className="text-3xl font-black text-gray-200 uppercase tracking-widest mb-2">INVOICE</h2>
                <p className="text-sm font-bold text-gray-800">No: <span className="text-gray-500 font-medium">{invoiceNo}</span></p>
                <p className="text-sm font-bold text-gray-800">Date: <span className="text-gray-500 font-medium">{date}</span></p>
              </div>
            </div>

            {/* Client Info */}
            <div className="bg-gray-50/80 p-5 rounded-xl border border-gray-100 mb-8 flex justify-between">
              <div>
                <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Billed To</h3>
                <p className="font-bold text-lg text-gray-900">{data.name || "Student Name"}</p>
                <p className="text-sm text-gray-600 mt-1 flex items-center gap-2"><Phone size={12}/> {data.number || "Phone Number"}</p>
                <p className="text-sm text-gray-600 mt-0.5 flex items-center gap-2"><GraduationCap size={12}/> {data.className || "Class / Degree"}</p>
              </div>
            </div>

            {/* Services */}
            <div className="flex-1">
              <h3 className="text-sm font-bold text-[#500000] uppercase tracking-wider mb-3 border-b pb-2">Description of Services</h3>
              <div className="p-4 border rounded-xl border-gray-200 bg-white min-h-[120px] whitespace-pre-wrap text-sm text-gray-700 leading-relaxed">
                {data.services || "Enter services provided..."}
              </div>
            </div>

            {/* Payment Summary */}
            <div className="mt-auto pt-8">
              <div className="w-full md:w-1/2 ml-auto space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-bold text-gray-600">Total Payment:</span>
                  <span className="font-bold text-gray-900">
                    {data.currency === "BDT" ? "৳" : "$"} {data.totalPayment.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm border-b pb-3">
                  <span className="font-bold text-gray-600">Amount Paid:</span>
                  <span className="font-bold text-green-600">
                    {data.currency === "BDT" ? "৳" : "$"} {data.paid.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-1">
                  {due > 0 ? (
                    <>
                      <span className="font-black text-lg text-[#500000] uppercase">Total Due:</span>
                      <span className="font-black text-xl text-[#500000]">
                        {data.currency === "BDT" ? "৳" : "$"} {due.toLocaleString()}
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="font-black text-lg text-green-600 uppercase">Status:</span>
                      <span className="font-black text-xl text-green-600">FULLY PAID</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-12 pt-6 border-t border-gray-100 text-center">
              <p className="text-sm font-bold text-gray-800">Thank you for choosing Rizqara Global Education!</p>
              <p className="text-xs text-gray-500 mt-1">If you have any questions concerning this invoice, please contact our support.</p>
              <div className="flex justify-center items-center gap-6 mt-4 text-[10px] font-bold text-gray-400">
                <span className="flex items-center gap-1"><Globe size={10} /> rizqaraglobaleducation.vercel.app</span>
                <span className="flex items-center gap-1"><Mail size={10} /> rizqaraglobaleducation@gmail.com</span>
              </div>
            </div>
          </div>
        </div>
        </div>
      </div>
      
      {/* Print CSS Injection */}
      <style>{`
        @media print {
          @page { margin: 0; size: A4 portrait; }
          body { 
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact; 
          }
          body * {
            visibility: hidden;
          }
          #printable-receipt, #printable-receipt * {
            visibility: visible;
          }
          #printable-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100vw !important;
            height: 100vh !important;
            max-width: 100% !important;
            max-height: 100vh !important;
            margin: 0 !important;
            padding: 30px 40px !important;
            border: none !important;
            box-shadow: none !important;
            box-sizing: border-box !important;
            page-break-after: avoid !important;
            page-break-inside: avoid !important;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:block {
            display: block !important;
          }
        }
      `}</style>
    </div>
  );
}

// === EXPENSE MANAGEMENT ===
function ExpenseManagement({ showToast }: any) {
  const [expenseList, setExpenseList] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<any>({
    title: "",
    amount: "",
    currency: "BDT",
    category: "Other",
    notes: "",
    date: new Date().toISOString().substring(0, 10)
  });

  const fetchExpenses = async () => {
    try {
      const data = await api.get('/expenses');
      setExpenseList(data);
    } catch (err) {
      showToast("Failed to fetch expenses", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  const filtered = expenseList.filter(
    (e) =>
      !search ||
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSave = async () => {
    if (!form.title.trim() || !form.amount) {
      showToast("Title and Amount are required", "error");
      return;
    }
    const finalForm = {
      ...form,
      amount: Number(form.amount)
    };
    try {
      if (editItem) {
        await api.put(`/expenses/${editItem._id || editItem.id}`, finalForm);
        showToast("Expense updated successfully");
      } else {
        await api.post('/expenses', finalForm);
        showToast("New expense added");
      }
      fetchExpenses();
      setShowModal(false);
      setEditItem(null);
      setForm({
        title: "",
        amount: "",
        currency: "BDT",
        category: "Other",
        notes: "",
        date: new Date().toISOString().substring(0, 10)
      });
    } catch (err) {
      showToast("Save failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      try {
        await api.delete(`/expenses/${id}`);
        fetchExpenses();
        showToast("Expense deleted", "success");
      } catch (err) {
        showToast("Delete failed", "error");
      }
    }
  };

  if (loading) return <TableSkeleton />;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="font-bold text-gray-950 text-lg">Expense Management ({filtered.length})</h2>
          <p className="text-xs text-gray-500">Track and manage manual organizational expenses. These amounts will be deducted from your total revenue to calculate profit.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <div className="relative bg-white rounded-lg flex-1 min-w-0">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search expenses..."
              className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none bg-white w-full sm:w-64"
            />
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex flex-shrink-0 items-center gap-1.5 px-4 py-2 bg-[#500000] text-white text-sm rounded-lg font-medium whitespace-nowrap transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
          >
            <Plus size={14} /> Add Expense
          </button>
        </div>
      </div>

      <div className="brand-card-surface rounded-xl shadow-sm border border-brand-card-edge overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ backgroundColor: "#FDF5F7" }}>
              <tr>
                {["Expense Title", "Category", "Amount", "Currency", "Date", "Notes", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-gray-600 text-xs uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((e, index) => (
                <tr key={e._id || e.id || index} className="border-t border-gray-50 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 font-medium text-gray-900 text-xs">{e.title}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-[10px] font-semibold">{e.category}</span>
                  </td>
                  <td className="px-4 py-3 text-xs font-bold text-red-650">
                    {e.currency === "BDT" ? "৳" : "$"} {Number(e.amount).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold text-gray-600">{e.currency}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">
                    {e.date ? new Date(e.date).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500 max-w-[200px] truncate" title={e.notes || ""}>
                    {e.notes || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => {
                          setEditItem(e);
                          setForm({
                            title: e.title,
                            amount: e.amount,
                            currency: e.currency || "BDT",
                            category: e.category || "Other",
                            notes: e.notes || "",
                            date: e.date ? new Date(e.date).toISOString().substring(0, 10) : new Date().toISOString().substring(0, 10)
                          });
                          setShowModal(true);
                        }}
                        className="p-1.5 rounded hover:bg-gray-100 text-gray-500 transition animate-all hover:text-[#500000]"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(e._id || e.id)}
                        className="p-1.5 rounded hover:bg-gray-100 text-red-500 transition animate-all hover:text-red-750"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400 text-xs">
                    No expense records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 max-h-[85vh] overflow-y-auto transform scale-100 transition-all">
            <div className="flex items-center justify-between mb-5 border-b pb-3">
              <h3 className="font-bold text-gray-950 text-base">{editItem ? "Edit Expense Record" : "Add New Expense"}</h3>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditItem(null);
                  setForm({
                    title: "",
                    amount: "",
                    currency: "BDT",
                    category: "Other",
                    notes: "",
                    date: new Date().toISOString().substring(0, 10)
                  });
                }}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-600 mb-1 block">Expense Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p: any) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g., Office Rent, Facebook Ads, Internet Bill"
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Amount *</label>
                  <input
                    type="number"
                    required
                    value={form.amount}
                    onChange={(e) => setForm((p: any) => ({ ...p, amount: e.target.value }))}
                    placeholder="0"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Currency</label>
                  <select
                    value={form.currency}
                    onChange={(e) => setForm((p: any) => ({ ...p, currency: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850"
                  >
                    <option value="BDT">BDT (৳)</option>
                    <option value="USD">USD ($)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((p: any) => ({ ...p, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850"
                  >
                    <option value="Marketing">Marketing / Ads</option>
                    <option value="Rent">Office Rent</option>
                    <option value="Salaries">Salaries / Bonuses</option>
                    <option value="Utilities">Utilities (WiFi, Electricity)</option>
                    <option value="Software">Software / Subscriptions</option>
                    <option value="Government">Govt / Legal Fees</option>
                    <option value="Travel">Travel / Entertainment</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600 mb-1 block">Expense Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm((p: any) => ({ ...p, date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-600 mb-1 block">Additional Notes</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => setForm((p: any) => ({ ...p, notes: e.target.value }))}
                  placeholder="Enter any additional remarks or details here..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#500000]/20 bg-white text-gray-850 resize-none"
                />
              </div>
            </div>
            <div className="flex gap-2 mt-6 border-t pt-4">
              <button
                onClick={handleSave}
                className="flex-1 py-2.5 bg-[#500000] text-white rounded-lg font-semibold text-sm transition-all duration-200 hover:opacity-90 active:scale-95 focus:ring-2 focus:ring-[#50000030]"
              >
                {editItem ? "Update Record" : "Add Expense"}
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditItem(null);
                  setForm({
                    title: "",
                    amount: "",
                    currency: "BDT",
                    category: "Other",
                    notes: "",
                    date: new Date().toISOString().substring(0, 10)
                  });
                }}
                className="flex-1 py-2.5 border border-gray-200 rounded-lg text-sm font-semibold text-gray-600 transition hover:bg-gray-50 active:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
