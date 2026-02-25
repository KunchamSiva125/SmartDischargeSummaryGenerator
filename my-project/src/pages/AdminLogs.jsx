import React from 'react';
import { ExternalLink } from 'lucide-react';

const AdminLogs = () => {
    const dashboardUrl = "https://cloudwatch.amazonaws.com/dashboard.html?dashboard=SmartDischargeDashboard&context=eyJSIjoidXMtZWFzdC0xIiwiRCI6ImN3LWRiLTgwMDMwODExNDg4MCIsIlUiOiJ1cy1lYXN0LTFfZE9yMzZ1ZEVDIiwiQyI6IjVma2hnb205NjdqcDIxNjllc3NxNTl1NTFzIiwiSSI6InVzLWVhc3QtMTpkYTRiZjFjMS0yYjRhLTRiZGItODdkNi1hMzgxMjgzNTAxMTgiLCJNIjoiUHVibGljIn0=";

    return (
        <div className="flex flex-col h-full bg-white">
            <header className="p-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-10">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">CloudWatch Logs</h1>
                    <p className="text-gray-500 text-sm mt-1">Live system monitoring and performance dashboard</p>
                </div>
                <a
                    href={dashboardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-xl font-medium hover:bg-purple-700 transition-colors shadow-sm"
                >
                    <ExternalLink size={18} />
                    <span>Open in CloudWatch</span>
                </a>
            </header>

            <div className="flex-1 w-full bg-gray-50 p-4">
                <div className="w-full h-full bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden min-h-[600px]">
                    <iframe
                        src={dashboardUrl}
                        title="CloudWatch Dashboard"
                        className="w-full h-full border-0"
                        sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    />
                </div>
            </div>

            <div className="p-4 bg-gray-50 border-t border-gray-100">
                <div className="flex items-center justify-center space-x-4 text-xs text-gray-400">
                    <span className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span>Live Connection</span>
                    </span>
                    <span>•</span>
                    <span>Region: us-east-1</span>
                    <span>•</span>
                    <span>Dashboard: SmartDischargeDashboard</span>
                </div>
            </div>
        </div>
    );
};

export default AdminLogs;
