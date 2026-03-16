'use client';

import { useEffect, useState } from 'react';
import { fetchWithAuth } from '@/services/api';

export default function TailorOrders() {
    const [orders, setOrders] = useState<any[]>([]);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            const data = await fetchWithAuth('/orders');
            setOrders(data);
        } catch (e) {
            console.error(e);
        }
    };

    const updateStatus = async (id: string, status: string, currentPrice?: number) => {
        try {
            let payload: any = { status };

            if (status === 'Accepted') {
                const price = prompt('Enter the total price for this order (₹):', currentPrice?.toString() || '');
                if (price === null) return; // cancelled
                if (price && !isNaN(Number(price))) {
                    payload.price = Number(price);
                }
            }

            await fetchWithAuth(`/orders/${id}/status`, {
                method: 'PUT',
                body: JSON.stringify(payload)
            });
            loadOrders();
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-lg border border-purple-100">
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">Order Management</h1>
                    <a href="/tailor/dashboard" className="text-purple-600 hover:text-pink-500 font-bold transition-colors">&larr; Back to Dashboard</a>
                </div>

                <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-2xl overflow-hidden border border-white">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                            <tr>
                                <th className="p-5 font-semibold text-sm tracking-wide">Customer</th>
                                <th className="p-5 font-semibold text-sm tracking-wide">Cloth Type</th>
                                <th className="p-5 font-semibold text-sm tracking-wide">Price</th>
                                <th className="p-5 font-semibold text-sm tracking-wide">Due Date</th>
                                <th className="p-5 font-semibold text-sm tracking-wide">Status</th>
                                <th className="p-5 font-semibold text-sm tracking-wide">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-purple-100">
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-12 text-center text-gray-500 text-lg font-medium">No orders found.</td>
                                </tr>
                            ) : (
                                orders.map((order: any) => (
                                    <tr key={order._id} className="hover:bg-purple-50/50 transition-colors duration-200">
                                        <td className="p-5">
                                            <p className="font-bold text-gray-800 text-lg">{order.customerId?.name || 'Unknown'}</p>
                                            <p className="text-sm text-purple-600 font-medium">{order.customerId?.phone}</p>
                                        </td>
                                        <td className="p-5 text-gray-700 font-medium">{order.clothType}</td>
                                        <td className="p-5">
                                            <span className="inline-block bg-green-100 text-green-800 px-3 py-1 rounded-full font-bold shadow-sm">
                                                {order.price ? `₹${order.price}` : 'Not Set'}
                                            </span>
                                        </td>
                                        <td className="p-5 text-gray-700 font-medium">{order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : 'N/A'}</td>
                                        <td className="p-5">
                                            <span className={`px-4 py-2 text-xs rounded-full font-bold shadow-sm inline-block
                                                ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : ''}
                                                ${order.status === 'Accepted' || order.status === 'Stitching' ? 'bg-blue-100 text-blue-800 border border-blue-200' : ''}
                                                ${order.status === 'Ready' ? 'bg-green-100 text-green-800 border border-green-200' : ''}
                                                ${order.status === 'Delivered' ? 'bg-gray-200 text-gray-800 border border-gray-300' : ''}
                                            `}>
                                                {order.status}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            {order.status === 'Pending' && <button onClick={() => updateStatus(order._id, 'Accepted', order.price)} className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white font-bold py-2 px-4 rounded-lg shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all text-sm mr-2">Accept & Set Price</button>}
                                            {(order.status === 'Accepted' || order.status === 'Stitching') && <button onClick={() => updateStatus(order._id, 'Ready')} className="bg-gradient-to-r from-emerald-400 to-green-500 text-white font-bold py-2 px-4 rounded-lg shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all text-sm mr-2">Mark Ready</button>}
                                            {order.status === 'Ready' && <button onClick={() => updateStatus(order._id, 'Delivered')} className="bg-gradient-to-r from-gray-600 to-gray-700 text-white font-bold py-2 px-4 rounded-lg shadow hover:shadow-lg transform hover:-translate-y-0.5 transition-all text-sm mr-2">Deliver</button>}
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
