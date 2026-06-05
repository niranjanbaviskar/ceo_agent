import { useState } from 'react';

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <StatCard title="Total Projects" value="12" trend="+2 this month" />
                <StatCard title="Active Workflows" value="3" trend="In progress" />
                <StatCard title="Success Rate" value="92%" trend="+5% last month" />
                <StatCard title="Total Revenue" value="$245K" trend="+$32K this month" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-slate-800/50 rounded-lg p-6 border border-slate-700">
                    <h2 className="text-xl font-semibold text-white mb-4">Recent Projects</h2>
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div
                                key={i}
                                className="flex items-center justify-between p-3 bg-slate-700/30 rounded border border-slate-700 hover:border-slate-600 transition"
                            >
                                <div>
                                    <p className="font-semibold text-white">Project {i}</p>
                                    <p className="text-sm text-gray-400">Started 2 weeks ago</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm font-semibold text-green-400">Completed</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
                    <h2 className="text-xl font-semibold text-white mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <button className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-semibold transition">
                            + New Project
                        </button>
                        <button className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-semibold transition">
                            View Analytics
                        </button>
                        <button className="w-full px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded font-semibold transition">
                            Settings
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    trend,
}: {
    title: string;
    value: string;
    trend: string;
}) {
    return (
        <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
            <p className="text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-3xl font-bold text-white mt-2">{value}</p>
            <p className="text-green-400 text-xs mt-2">{trend}</p>
        </div>
    );
}
