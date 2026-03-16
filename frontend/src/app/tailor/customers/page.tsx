'use client';

import { useEffect, useState } from 'react';
import { fetchWithAuth } from '@/services/api';

export default function TailorCustomers() {
    const [customers, setCustomers] = useState<any[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            const data = await fetchWithAuth('/tailor/customers');
            setCustomers(data);
        } catch (e) {
            console.error(e);
        }
    };

    const updateMeasurements = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCustomer) return;
        try {
            await fetchWithAuth(`/tailor/customer/${selectedCustomer._id}/measurements`, {
                method: 'PUT',
                body: JSON.stringify({ measurements: selectedCustomer.measurements })
            });
            alert('Measurements updated successfully!');
            loadCustomers();
            setSelectedCustomer(null);
        } catch (e) {
            console.error(e);
            alert('Failed to update measurements');
        }
    };

    const handleMeasurementChange = (key: string, value: string) => {
        setSelectedCustomer({
            ...selectedCustomer,
            measurements: {
                ...(selectedCustomer.measurements || {}),
                [key]: Number(value)
            }
        });
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-8 font-sans">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-lg border border-purple-100">
                    <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">Customer Profiles</h1>
                    <a href="/tailor/dashboard" className="text-purple-600 hover:text-pink-500 font-bold transition-colors">&larr; Back to Dashboard</a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="col-span-1 bg-white/80 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-white">
                        <h2 className="text-xl font-bold mb-6 text-gray-800 tracking-tight border-b pb-2 border-purple-100">Customers Directory</h2>
                        <div className="space-y-4">
                            {customers.map(c => (
                                <div
                                    key={c._id}
                                    onClick={() => setSelectedCustomer(c)}
                                    className={`p-4 rounded-xl cursor-pointer border-2 transition-all transform hover:-translate-y-1 shadow-sm
                                        ${selectedCustomer?._id === c._id
                                            ? 'border-purple-500 bg-gradient-to-r from-purple-50 to-pink-50 shadow-md'
                                            : 'border-transparent bg-gray-50 hover:bg-white hover:shadow-md'}`}
                                >
                                    <p className="font-bold text-gray-800 text-lg">{c.name}</p>
                                    <p className="text-sm font-medium text-purple-600 mt-1">{c.phone}</p>
                                </div>
                            ))}
                            {customers.length === 0 && <p className="text-gray-500 text-sm font-medium p-4 bg-gray-50 rounded-xl">No customers yet. Customers appear here once they place an order.</p>}
                        </div>
                    </div>

                    <div className="col-span-2">
                        {selectedCustomer ? (
                            <div className="bg-white/90 backdrop-blur-md p-8 rounded-2xl shadow-xl border border-white transform transition-all">
                                <div className="flex items-center space-x-4 mb-8 border-b border-purple-100 pb-6">
                                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                                        {selectedCustomer.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <h3 className="text-3xl font-extrabold text-gray-800">{selectedCustomer.name}</h3>
                                        <p className="text-purple-600 font-bold">{selectedCustomer.phone}</p>
                                    </div>
                                </div>

                                <form onSubmit={updateMeasurements}>
                                    <h4 className="font-bold text-gray-800 text-lg mb-6 flex items-center">
                                        <span className="bg-gradient-to-r from-purple-600 to-pink-500 w-1.5 h-6 rounded-full mr-2"></span>
                                        Measurements <span className="text-sm font-medium text-gray-500 ml-2">(Inches/CMs)</span>
                                    </h4>
                                    <div className="grid grid-cols-2 gap-6 mb-8">
                                        {['chest', 'shoulder', 'waist', 'sleeve', 'length'].map(key => (
                                            <div key={key} className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                                <label className="block text-sm font-bold text-gray-700 capitalize mb-2">{key}</label>
                                                <input
                                                    type="number"
                                                    value={selectedCustomer.measurements?.[key] || ''}
                                                    onChange={(e) => handleMeasurementChange(key, e.target.value)}
                                                    className="block w-full border-2 border-transparent bg-white rounded-lg shadow-inner p-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent font-medium text-gray-800 transition-shadow"
                                                    placeholder="0.0"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                    <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-lg px-6 py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all">
                                        Save Measurements
                                    </button>
                                </form>
                            </div>
                        ) : (
                            <div className="h-full flex items-center justify-center bg-white/50 backdrop-blur-md rounded-2xl border-2 border-dashed border-purple-200">
                                <div className="text-center p-8">
                                    <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-400">
                                        <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                                    </div>
                                    <p className="text-xl font-bold text-gray-500">Select a customer</p>
                                    <p className="text-gray-400 mt-2 font-medium">Click on a name in the directory to view and edit measurements.</p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
