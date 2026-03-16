'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchWithAuth, API_URL } from '@/services/api';

export default function TailorProfile() {
    const { id } = useParams();
    const router = useRouter();
    const [tailor, setTailors] = useState<any>(null);
    const [user, setUser] = useState<any>(null);
    const [formData, setFormData] = useState({
        clothType: '',
        deliveryDate: '',
        specialDesign: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        } else {
            router.push('/customer/login');
            return;
        }

        const loadTailor = async () => {
            try {
                const data = await fetchWithAuth(`/customer/tailors/${id}`);
                setTailors(data);
            } catch (err) {
                console.error(err);
            }
        };
        loadTailor();
    }, [id, router]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const submitRequest = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        try {
            await fetchWithAuth('/orders', {
                method: 'POST',
                body: JSON.stringify({
                    tailorId: id,
                    ...formData
                })
            });
            setSuccess('Stitching request sent successfully!');
            setFormData({ clothType: '', deliveryDate: '', specialDesign: '' });
            setTimeout(() => router.push('/customer/orders'), 2000);
        } catch (err: any) {
            setError(err.message);
        }
    };

    if (!tailor) return <div className="p-12 text-center text-gray-500 font-medium">Loading Tailor Profile...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <div className="mb-6 flex justify-between items-center">
                    <button onClick={() => router.push('/')} className="text-blue-600 hover:underline font-medium">&larr; Back to Search</button>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 mb-8">
                    <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{tailor.shopName}</h1>

                    <div className="flex items-center mb-4 space-x-2">
                        {tailor.rating > 0 ? (
                            <>
                                <span className="text-yellow-400 text-xl font-bold">★ {tailor.rating}</span>
                                <span className="text-gray-500 font-medium">({tailor.reviewsCount} reviews)</span>
                            </>
                        ) : (
                            <span className="text-gray-400 italic">No reviews yet</span>
                        )}
                    </div>

                    <p className="text-lg text-gray-600 mb-6 flex items-center">
                        <svg className="w-5 h-5 mr-1.5 pb-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path></svg>
                        {tailor.location}
                    </p>

                    <div className="flex gap-4 mb-2">
                        <div className="bg-green-50 px-4 py-3 rounded-lg border border-green-100 flex-1">
                            <span className="text-sm text-green-700 block font-medium uppercase tracking-wide">Services</span>
                            <span className="font-bold text-green-900 mt-1 block">{tailor.services?.join(', ') || 'N/A'}</span>
                        </div>
                        <div className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-100 flex-1">
                            <span className="text-sm text-blue-700 block font-medium uppercase tracking-wide">Avg Price</span>
                            <span className="font-bold text-blue-900 mt-1 block">{tailor.priceRange || 'Contact for price'}</span>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Send Stitching Request</h2>
                    {error && <div className="mb-4 text-red-600 font-medium bg-red-50 p-3 rounded border border-red-200">{error}</div>}
                    {success && <div className="mb-4 text-green-600 font-medium bg-green-50 p-3 rounded border border-green-200">{success}</div>}

                    <form onSubmit={submitRequest} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Cloth Type</label>
                            <input
                                name="clothType"
                                placeholder="e.g. Shirt, Blouse, Suit"
                                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                                onChange={handleChange}
                                value={formData.clothType}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Requested Delivery Date</label>
                            <input
                                name="deliveryDate"
                                type="date"
                                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
                                onChange={handleChange}
                                value={formData.deliveryDate}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Special Design / Notes</label>
                            <textarea
                                name="specialDesign"
                                placeholder="E.g. Collar style, fitting preference..."
                                className="w-full border border-gray-300 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 h-24 text-black"
                                onChange={handleChange}
                                value={formData.specialDesign}
                            ></textarea>
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-lg shadow hover:bg-blue-700 transition">
                            Submit Request
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
