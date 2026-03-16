'use client';

import { useEffect, useState } from 'react';
import { fetchWithAuth, API_URL } from '@/services/api';
import Link from 'next/link';

export default function CustomerOrders() {
    const [orders, setOrders] = useState<any[]>([]);
    const [reviewingOrder, setReviewingOrder] = useState<any>(null);
    const [rating, setRating] = useState<number>(5);
    const [comment, setComment] = useState('');
    const [submitError, setSubmitError] = useState('');

    useEffect(() => {
        const loadOrders = async () => {
            try {
                const data = await fetchWithAuth('/orders');
                setOrders(data);
            } catch (e) {
                console.error(e);
            }
        };
        loadOrders();
    }, []);

    const submitReview = async () => {
        setSubmitError('');
        try {
            const res = await fetch(`${API_URL}/customer/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: JSON.stringify({
                    orderId: reviewingOrder._id,
                    tailorId: reviewingOrder.tailorId._id,
                    rating,
                    comment
                })
            });

            if (!res.ok) {
                const errData = await res.json();
                throw new Error(errData.message || 'Failed to submit review');
            }

            // Update local state to hide button
            setOrders(orders.map(o => o._id === reviewingOrder._id ? { ...o, isReviewed: true } : o));
            setReviewingOrder(null);
            setRating(5);
            setComment('');
        } catch (e: any) {
            setSubmitError(e.message);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-8 font-sans">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8 border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-gray-900">My Orders</h1>
                    <Link href="/" className="text-blue-600 font-medium hover:underline">Back to Home</Link>
                </div>

                {orders.length === 0 ? (
                    <div className="bg-white p-12 text-center rounded-2xl shadow-sm border border-gray-100">
                        <p className="text-gray-500 text-lg mb-4">You have no stitching requests yet.</p>
                        <Link href="/" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition">Find a Tailor</Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {orders.map(order => (
                            <div key={order._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center">
                                <div className="mb-4 md:mb-0">
                                    <h3 className="text-xl font-bold text-gray-800">{order.clothType}</h3>
                                    <p className="text-gray-500 mt-1">Tailor: <span className="font-medium text-gray-700">{order.tailorId?.shopName}</span></p>
                                    <p className="text-gray-500 text-sm">Target Date: {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : 'N/A'}</p>
                                    {order.price && <p className="text-gray-800 font-semibold mt-2">Price: ₹{order.price}</p>}
                                </div>

                                <div className="flex items-center space-x-4">
                                    <div className="flex flex-col items-center">
                                        <span className={`px-4 py-1.5 text-sm rounded-full font-bold
                      ${order.status === 'Pending' ? 'bg-yellow-100 text-yellow-800' : ''}
                      ${order.status === 'Accepted' || order.status === 'Stitching' ? 'bg-indigo-100 text-indigo-800' : ''}
                      ${order.status === 'Ready' ? 'bg-green-100 text-green-800' : ''}
                      ${order.status === 'Delivered' ? 'bg-gray-100 text-gray-800' : ''}
                    `}>
                                            {order.status}
                                        </span>
                                        {order.status === 'Pending' && <span className="text-xs text-gray-400 mt-1">Waiting for tailor</span>}
                                        {order.status === 'Ready' && <span className="text-xs text-green-600 font-medium mt-1">Pick up ready!</span>}
                                        {order.status === 'Delivered' && !order.isReviewed && (
                                            <button
                                                onClick={() => setReviewingOrder(order)}
                                                className="mt-3 text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-md hover:bg-blue-100 transition font-bold"
                                            >
                                                ⭐ Rate Tailor
                                            </button>
                                        )}
                                        {order.status === 'Delivered' && order.isReviewed && (
                                            <span className="mt-2 text-xs text-gray-400 font-medium">✓ Reviewed</span>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Review Modal */}
            {reviewingOrder && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Rate your experience</h3>
                        <p className="text-sm text-gray-500 mb-4">How was the stitching for your {reviewingOrder.clothType} by {reviewingOrder.tailorId?.shopName}?</p>

                        {submitError && <div className="mb-4 text-red-600 text-sm">{submitError}</div>}

                        <div className="flex items-center justify-center space-x-2 mb-6 cursor-pointer">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`text-4xl transition-colors ${star <= rating ? 'text-yellow-400' : 'text-gray-200'}`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>

                        <textarea
                            className="w-full border border-gray-300 rounded-lg p-3 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none mb-4"
                            placeholder="Leave an optional comment..."
                            rows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />

                        <div className="flex space-x-3">
                            <button
                                onClick={() => { setReviewingOrder(null); setRating(5); setComment(''); setSubmitError(''); }}
                                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={submitReview}
                                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
                            >
                                Submit
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
