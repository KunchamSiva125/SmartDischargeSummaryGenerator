import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';
import { ChevronLeft, ChevronRight, LayoutDashboard, User, Settings, FileText, Activity } from 'lucide-react';

const Sidebar = ({ className }) => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const links = [
        { name: 'Dashboard', href: '/doctor-dashboard', icon: LayoutDashboard },
        { name: 'Patients List', href: '/patients', icon: User },
        { name: 'Discharge Summaries', href: '/summaries', icon: FileText },
        { name: 'Analytics', href: '/analytics', icon: Activity },
        { name: 'Settings', href: '/settings', icon: Settings },
    ];

    return (
        <aside
            className={cn(
                "bg-white border-r border-gray-200 h-screen sticky top-0 transition-all duration-300 flex flex-col z-40",
                isCollapsed ? "w-20" : "w-64",
                className
            )}
        >
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                {!isCollapsed && (
                    <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent">
                        MediConnect
                    </span>
                )}
                <button
                    onClick={() => setIsCollapsed(!isCollapsed)}
                    className="p-1 rounded-full hover:bg-gray-100 text-gray-500 transition-colors"
                >
                    {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                </button>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {links.map((link) => (
                    <NavLink
                        key={link.name}
                        to={link.href}
                        className={({ isActive }) =>
                            cn(
                                "flex items-center space-x-3 px-3 py-2 rounded-md transition-colors group",
                                isActive
                                    ? "bg-blue-50 text-blue-600"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                            )
                        }
                    >
                        <link.icon size={20} className="flex-shrink-0" />
                        {!isCollapsed && <span className="font-medium">{link.name}</span>}
                    </NavLink>
                ))}
            </nav>

            {/* Footer or User Info could go here */}
        </aside>
    );
};

export default Sidebar;
