'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';

const MapSelector = dynamic(() => import('@/components/MapSelector'), { ssr: false });

export default function TailorRegister() {
    const [formData, setFormData] = useState({
        shopName: '',
        phone: '',
        password: '',
        location: '', // Still keeping string location to display address text
        services: '',
        priceRange: ''
    });
    const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!coordinates) {
            setError('Please pin your shop location on the map.');
            return;
        }

        const payload = {
            ...formData,
            coordinates,
            services: formData.services.split(',').map(s => s.trim())
        };

        try {
            const res = await fetch('http://localhost:5000/api/auth/tailor/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);

            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data));
            router.push('/tailor/dashboard');
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 py-12">
            <div className="max-w-md w-full p-6 bg-white shadow-lg rounded-xl">
                <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Register as a Tailor</h2>
                {error && <div className="mb-4 text-red-500 text-sm text-center">{error}</div>}
                <form onSubmit={handleRegister} className="space-y-4">
                    <input name="shopName" placeholder="Shop Name" className="w-full border p-2 rounded text-black" onChange={handleChange} required />
                    <input name="phone" placeholder="Phone Number" className="w-full border p-2 rounded text-black" onChange={handleChange} required />
                    <input name="password" type="password" placeholder="Password" className="w-full border p-2 rounded text-black" onChange={handleChange} required />

                    <input name="location" placeholder="City/Area (e.g. Indiranagar)" className="w-full border p-2 rounded text-black" onChange={handleChange} required />
                    <div className="pt-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Pin precise location on the map:</label>
                        <MapSelector onLocationSelect={(lat, lng) => setCoordinates({ lat, lng })} />
                    </div>

                    <input name="services" placeholder="Services (e.g. Shirts, Pants)" className="w-full border p-2 rounded text-black" onChange={handleChange} />
                    <input name="priceRange" placeholder="Price Range (e.g. ₹200 - ₹1000)" className="w-full border p-2 rounded text-black" onChange={handleChange} />
                    <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded font-bold hover:bg-blue-700 transition">Register</button>
                </form>
                <div className="mt-4 text-center">
                    <a href="/tailor/login" className="text-sm text-blue-600 hover:text-blue-500">Already have an account? Login</a>
                </div>
            </div>
        </div>
    );
}
