import React from 'react';
import { Outlet } from 'react-router-dom';
import DashboardSidebar from '../components/DashboardSidebar';

const PatientLayout = () => {
    return (
        <div className="flex h-screen bg-[#f8faff] overflow-hidden font-outfit">
            <DashboardSidebar />
            <div className="flex-1 flex flex-col overflow-y-auto custom-scrollbar">
                <Outlet />
            </div>
        </div>
    );
};

export default PatientLayout;
