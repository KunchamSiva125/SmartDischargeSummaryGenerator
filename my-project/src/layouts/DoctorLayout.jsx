import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    FileText,
    Settings,
    LogOut,
    Stethoscope,
    Activity,
    ClipboardList
} from 'lucide-react';
import { useAuthStore } from '../store/auth';

const SidebarItem = ({ icon: Icon, label, to, badge }) => (
    <NavLink
        to={to}
        className={({ isActive }) => `
            flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group
            ${isActive
                ? 'bg-teal-600 text-white shadow-lg shadow-teal-100'
                : 'text-gray-500 hover:bg-teal-50 hover:text-teal-600'}
        `}
    >
        <div className="flex items-center space-x-3">
            <Icon size={20} className="group-hover:scale-110 transition-transform" />
            <span className="font-medium">{label}</span>
        </div>
        {badge && (
            <span className="bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                {badge}
            </span>
        )}
    </NavLink>
);

const DoctorSidebar = () => {
    const logout = useAuthStore((state) => state.logout);

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', to: '/doctor-dashboard' },
        { icon: Users, label: 'Patients List', to: '/patients' },
        { icon: FileText, label: 'Discharge Summaries', to: '/summaries', badge: '3' },
        { icon: Activity, label: 'Analytics', to: '/analytics' },
        { icon: Settings, label: 'Settings', to: '/settings' },
    ];

    return (
        <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
            <div className="p-6 mb-4">
                <div className="flex items-center space-x-2 text-teal-600">
                    <div className="bg-teal-600 p-1.5 rounded-lg">
                        <Stethoscope className="text-white" size={24} />
                    </div>
                    <span className="text-2xl font-bold tracking-tight text-gray-900">MediConnect</span>
                </div>
                <p className="text-xs text-gray-400 font-medium mt-1 ml-10 uppercase tracking-wider">Doctor Portal</p>
            </div>

            <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
                {menuItems.map((item, idx) => (
                    <SidebarItem key={idx} {...item} />
                ))}
            </nav>

            <div className="p-4 border-t border-gray-50 flex flex-col space-y-2">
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

const DoctorLayout = () => {
    return (
        <div className="flex h-screen bg-[#f8faff] overflow-hidden font-outfit">
            <DoctorSidebar />
            <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
                <Outlet />
            </div>
        </div>
    );
};

export default DoctorLayout;
