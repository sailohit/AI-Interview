import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
    Users,
    Settings,
    Briefcase,
    FileText,
    Code,
    LogOut,
    Menu,
    LayoutDashboard
} from "lucide-react";
import { cn } from "../lib/utils";
import { Button } from "../components/ui/Button";
import { useAuth } from "../context/AuthContext";

const SidebarItem = ({ icon: Icon, label, to, active }: any) => (
    <Link to={to}>
        <motion.div
            whileHover={{ scale: 1.02, x: 5 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
                "flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 mb-1",
                active
                    ? "bg-primary/20 text-primary border-r-2 border-primary"
                    : "text-white/60 hover:bg-white/5 hover:text-white"
            )}
        >
            <Icon size={20} />
            <span className="font-medium">{label}</span>
            {active && (
                <motion.div
                    layoutId="sidebar-active"
                    className="absolute left-0 w-1 h-8 bg-primary rounded-r-full"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                />
            )}
        </motion.div>
    </Link>
);

export default function DashboardLayout() {
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();

    // Default to 'Guest' if no user (shouldn't happen due to protected route)
    const currentRole = user?.role || "Guest";
    const displayName = user?.username === "admin" ? "Admin User" : (user?.username || "User");

    const menuItems = [
        { label: "Dashboard", icon: LayoutDashboard, to: "/dashboard", roles: ["Admin", "HR", "Technical"] },
        { label: "User Management", icon: Users, to: "/dashboard/users", roles: ["Admin"] },
        { label: "System Config", icon: Settings, to: "/dashboard/config", roles: ["Admin"] },
        { label: "Candidates", icon: Users, to: "/dashboard/candidates", roles: ["HR"] },
        { label: "Interviews", icon: Briefcase, to: "/dashboard/interviews", roles: ["HR"] },
        { label: "Question Bank", icon: Code, to: "/dashboard/questions", roles: ["Technical", "Admin"] },
        { label: "Reports", icon: FileText, to: "/dashboard/reports", roles: ["HR", "Admin"] },
    ];

    const filteredItems = menuItems.filter(item => item.roles.includes(currentRole));

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="min-h-screen flex bg-background text-white overflow-hidden font-sans selection:bg-primary/30">
            {/* Mobile Sidebar Overlay */}
            {!isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setSidebarOpen(true)}
                />
            )}

            {/* Sidebar */}
            <motion.aside
                initial={{ x: -300 }}
                animate={{ x: isSidebarOpen ? 0 : -300 }} // Simplified for demo logic
                className={cn(
                    "fixed lg:static inset-y-0 left-0 z-50 w-64 glass border-r border-white/10 flex flex-col transition-transform duration-300 ease-in-out",
                    !isSidebarOpen && "lg:translate-x-0" // Just a hack to show toggle logic
                )}
            >
                <div className="p-6 flex items-center justify-between">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary"
                    >
                        AI Interview
                    </motion.div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
                    {filteredItems.map((item) => (
                        <SidebarItem
                            key={item.to}
                            {...item}
                            active={location.pathname === item.to}
                        />
                    ))}
                </nav>

                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center space-x-3 px-4 py-3 rounded-lg bg-surface hover:bg-surfaceHighlight transition-colors">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center font-bold uppercase">
                            {displayName.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{displayName}</p>
                            <p className="text-xs text-white/50">{currentRole}</p>
                        </div>
                        <button onClick={handleLogout} className="text-white/50 hover:text-red-400 transition-colors" title="Logout">
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </motion.aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative overflow-hidden">
                {/* Top Navbar */}
                <header className="h-16 px-6 flex items-center justify-between border-b border-white/10 glass-card m-4 mb-0 rounded-xl">
                    <Button variant="ghost" size="sm" onClick={() => setSidebarOpen(!isSidebarOpen)} className="lg:hidden">
                        <Menu />
                    </Button>
                    <div className="flex items-center space-x-4 ml-auto">
                        {/* Notifications or other top bar items could go here */}
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-primary/20 hover:scrollbar-thumb-primary/40">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
