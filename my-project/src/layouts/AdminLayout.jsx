import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    LogOut,
    Shield,
    Activity,
    ClipboardList
} from 'lucide-react';
import { useAuthStore } from '../store/auth';

const SidebarItem = ({ icon: Icon, label, to }) => (
    <NavLink
        to={to}
        className={({ isActive }) => `
            flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group
            ${isActive
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-100'
                : 'text-gray-500 hover:bg-emerald-50 hover:text-emerald-600'}
        `}
    >
        <Icon size={20} className="group-hover:scale-110 transition-transform" />
        <span className="font-medium">{label}</span>
    </NavLink>
);

const AdminSidebar = () => {
    const logout = useAuthStore((state) => state.logout);

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/admin-dashboard' },
        { icon: Users, label: 'Doctors', to: '/admin/doctors' },
        { icon: ClipboardList, label: 'Patients', to: '/admin/patients' },
        { icon: FileText, label: 'Summaries', to: '/admin/summaries' },
        { icon: Activity, label: 'CloudWatch Logs', to: '/admin/logs' },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
            <div className="p-6 mb-4">
                <div className="flex items-center space-x-2 text-emerald-600">
                    <div className="bg-emerald-600 p-1.5 rounded-lg">
                        <Shield className="text-white" size={24} />
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-gray-900">Admin Panel</span>
                </div>
                <p className="text-xs text-gray-400 font-medium mt-1 ml-10 uppercase tracking-wider">System Management</p>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
                {menuItems.map((item, idx) => (
                    <SidebarItem key={idx} {...item} />
                ))}
            </nav>

            <div className="p-4 border-t border-gray-50 flex flex-col space-y-2">
                <SidebarItem icon={Settings} label="Settings" to="/settings" />
                <button
                    onClick={logout}
                    className="flex items-center space-x-3 px-4 py-3 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-200 w-full"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

const AdminLayout = () => {
    return (
        <div className="flex h-screen bg-[#f8faff] overflow-hidden font-outfit">
            <AdminSidebar />
            <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
                <Outlet />
            </div>
        </div>
    );
};

export default AdminLayout;
