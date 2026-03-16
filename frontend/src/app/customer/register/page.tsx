'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const MapSelector = dynamic(() => import('@/components/MapSelector'), { ssr: false });

export default function CustomerRegister() {
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        password: ''
    });
    const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!location) {
            setError('Please select your location on the map.');
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/api/auth/customer/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formData, location })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify({ ...data, role: 'customer' }));
            router.push('/');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full p-6 bg-white shadow-lg rounded-xl">
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Register as a Customer</h2>
                {error && <div className="mb-4 text-red-500 text-sm text-center">{error}</div>}
                <form onSubmit={handleRegister} className="space-y-4">
                    <input name="name" placeholder="Full Name" className="w-full border p-2 rounded text-black" onChange={handleChange} required />
                    <input name="phone" placeholder="Phone Number" className="w-full border p-2 rounded text-black" onChange={handleChange} required />
                    <input name="password" type="password" placeholder="Password" className="w-full border p-2 rounded text-black" onChange={handleChange} required />

                    <div className="pt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pin your location on the map:</label>
                        <MapSelector onLocationSelect={(lat, lng) => setLocation({ lat, lng })} />
                    </div>

                    <button type="submit" className="w-full bg-green-600 text-white p-2 text-lg font-bold rounded hover:bg-green-700 transition">Register</button>
                </form>
                <div className="mt-4 text-center">
                    <a href="/customer/login" className="text-sm text-green-600 hover:text-green-500">Already have an account? Login</a>
                </div>
            </div>
        </div>
    );
}
