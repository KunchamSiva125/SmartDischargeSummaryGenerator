import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut, ChevronDown, UserCircle } from 'lucide-react';
import { useAuthStore } from '../store/auth';

const UserMenu = ({ user, userType = 'PATIENT' }) => {
    const [isOpen, setIsOpen] = useState(false);
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const menuRef = useRef(null);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    // Close menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const themeColor = userType === 'PATIENT' ? 'teal' : 'blue';
    const bgLight = userType === 'PATIENT' ? 'bg-teal-50' : 'bg-blue-50';
    const textTheme = userType === 'PATIENT' ? 'text-teal-600' : 'text-blue-600';
    const borderTheme = userType === 'PATIENT' ? 'group-hover:border-teal-500' : 'group-hover:border-blue-500';
    const bgHover = userType === 'PATIENT' ? 'group-hover:bg-teal-500' : 'group-hover:bg-blue-500';

    return (
        <div className="relative" ref={menuRef}>
            <div
                className="flex items-center space-x-3 pl-6 border-l border-gray-100 cursor-pointer group"
                onClick={() => setIsOpen(!isOpen)}
            >
                <div className="text-right hidden sm:block">
                    <p className="text-sm font-bold text-gray-900">{user?.name || 'User'}</p>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">{userType}</p>
                </div>
                <div className="relative">
                    <div className={`w-10 h-10 rounded-xl ${bgLight} flex items-center justify-center border-2 border-transparent ${borderTheme} transition-all duration-200`}>
                        <User size={20} className={`${textTheme} group-hover:scale-110 transition-transform`} />
                    </div>
                    <div className={`absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm border border-gray-100 ${bgHover} group-hover:text-white transition-colors`}>
                        <ChevronDown size={12} className={`transform transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                    </div>
                </div>
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 top-14 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-4 py-3 border-b border-gray-50 mb-1">
                        <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Signed in as</p>
                        <p className="text-sm font-bold text-gray-900 truncate">{user?.email || 'user@example.com'}</p>
                    </div>

                    <div className="px-2 space-y-1">
                        <button className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-colors text-sm font-medium">
                            <UserCircle size={18} />
                            <span>My Profile</span>
                        </button>
                        <button
                            onClick={handleLogout}
                            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors text-sm font-medium"
                        >
                            <LogOut size={18} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserMenu;
