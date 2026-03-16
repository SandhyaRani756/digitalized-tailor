'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchWithAuth } from '@/services/api';

export default function TailorDashboard() {
    const [stats, setStats] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const router = useRouter();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (!userData) {
            router.push('/tailor/login');
            return;
        }
        setUser(JSON.parse(userData));

        const loadStats = async () => {
            try {
                const data = await fetchWithAuth('/tailor/dashboard');
                setStats(data);
            } catch (err: any) {
                if (err.message.includes('authorized')) {
                    router.push('/tailor/login');
                }
            }
        };
        loadStats();
    }, [router]);

    if (!stats) return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="h-12 w-12 bg-purple-400 rounded-full mb-4"></div>
                <div className="text-purple-600 font-bold text-xl">Loading Dashboard...</div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <header className="flex justify-between items-center mb-10 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-lg border border-white">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-tr from-purple-600 to-pink-500 rounded-xl shadow-md flex items-center justify-center text-white font-bold text-2xl">
                            {user?.shopName?.charAt(0).toUpperCase() || 'T'}
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-800 tracking-tight">Welcome, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">{user?.shopName}</span></h1>
                    </div>
                    <button
                        onClick={() => {
                            localStorage.removeItem('token');
                            localStorage.removeItem('user');
                            router.push('/tailor/login');
                        }}
                        className="text-white bg-gradient-to-r from-red-500 to-rose-500 px-6 py-2 rounded-xl shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all font-bold"
                    >
                        Logout
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                    <div className="relative overflow-hidden bg-white p-6 rounded-2xl shadow-xl border border-gray-100 group hover:-translate-y-1 transition-transform">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-gradient-to-bl from-purple-100 to-transparent rounded-full opacity-50"></div>
                        <h3 className="text-gray-500 text-sm font-bold tracking-wider uppercase mb-2 group-hover:text-purple-500 transition-colors">Total Orders</h3>
                        <p className="text-5xl font-extrabold text-gray-800">{stats.totalOrders}</p>
                    </div>
                    <div className="relative overflow-hidden bg-gradient-to-br from-indigo-500 to-blue-600 p-6 rounded-2xl shadow-xl text-white group hover:-translate-y-1 transition-transform">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                        <h3 className="text-indigo-100 text-sm font-bold tracking-wider uppercase mb-2">Pending / Stitching</h3>
                        <p className="text-5xl font-extrabold text-white">{stats.pendingOrders}</p>
                    </div>
                    <div className="relative overflow-hidden bg-gradient-to-br from-emerald-400 to-teal-500 p-6 rounded-2xl shadow-xl text-white group hover:-translate-y-1 transition-transform">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                        <h3 className="text-emerald-100 text-sm font-bold tracking-wider uppercase mb-2">Ready for Delivery</h3>
                        <p className="text-5xl font-extrabold text-white">{stats.readyOrders}</p>
                    </div>
                    <div className="relative overflow-hidden bg-gradient-to-br from-amber-400 to-orange-500 p-6 rounded-2xl shadow-xl text-white group hover:-translate-y-1 transition-transform">
                        <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
                        <h3 className="text-amber-100 text-sm font-bold tracking-wider uppercase mb-2">Monthly Earnings</h3>
                        <p className="text-5xl font-extrabold text-white">₹{stats.monthlyEarnings}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <a href="/tailor/orders" className="block relative overflow-hidden p-8 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white group transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-purple-200 to-transparent rounded-bl-full opacity-30 group-hover:scale-110 transition-transform"></div>
                        <div className="flex items-center mb-4">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 mr-4">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
                            </div>
                            <h2 className="text-2xl font-extrabold text-gray-800 group-hover:text-purple-600 transition-colors">Manage Orders &rarr;</h2>
                        </div>
                        <p className="text-gray-500 text-lg">View, accept, and update active stitching requests.</p>
                    </a>

                    <a href="/tailor/customers" className="block relative overflow-hidden p-8 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-white group transform hover:-translate-y-1">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-pink-200 to-transparent rounded-bl-full opacity-30 group-hover:scale-110 transition-transform"></div>
                        <div className="flex items-center mb-4">
                            <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center text-pink-600 mr-4">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
                            </div>
                            <h2 className="text-2xl font-extrabold text-gray-800 group-hover:text-pink-600 transition-colors">Customer Profiles &rarr;</h2>
                        </div>
                        <p className="text-gray-500 text-lg">View and update customer records and body measurements.</p>
                    </a>
                </div>
            </div>
        </div>
    );
}
