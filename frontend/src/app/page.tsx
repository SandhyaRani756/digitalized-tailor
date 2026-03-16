'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchWithAuth, API_URL } from '@/services/api';

// Haversine formula to calculate distance in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Radius of the earth in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return distance.toFixed(1); // Distance in km
}

export default function Home() {
  const [tailors, setTailors] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const userData = localStorage.getItem('user');
      if (userData) setUser(JSON.parse(userData));
    }

    const loadTailors = async () => {
      try {
        const res = await fetch(`${API_URL}/customer/tailors`, {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        if (res.ok) {
          const data = await res.json();
          setTailors(data);
        }
      } catch (err) {
        console.error(err);
      }
    };

    loadTailors();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <nav className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-blue-600">SmartTailor</Link>
          <div className="space-x-4">
            {user ? (
              <>
                <span className="text-gray-700 font-medium">Hi, {user.name || user.shopName}</span>
                {user.role === 'customer' && <Link href="/customer/orders" className="text-blue-600 hover:text-blue-800 ml-4 font-medium">My Orders</Link>}
                {user.role === 'tailor' && <Link href="/tailor/dashboard" className="text-blue-600 hover:text-blue-800 ml-4 font-medium">Dashboard</Link>}
                <button
                  onClick={() => {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.location.reload();
                  }}
                  className="text-red-500 hover:text-red-700 ml-4 font-medium"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/customer/login" className="text-gray-600 hover:text-blue-600 font-medium mr-4">Customer Login</Link>
                <Link href="/tailor/login" className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 font-medium">Tailor Login</Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-16 text-center">
        <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight sm:text-6xl mb-6">
          Find Trusted Local Tailors
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-12">
          Discover top-rated tailors near you. View reviews, send stitching requests, and track your orders online.
        </p>

        {!user ? (
          <div className="p-6 bg-yellow-50 rounded-xl border border-yellow-200 inline-block shadow-sm">
            <p className="text-yellow-800 mb-2">Please login as a customer to browse tailors and place requests.</p>
            <Link href="/customer/login" className="text-blue-600 font-bold hover:underline">Login to get started &rarr;</Link>
          </div>
        ) : user.role === 'customer' ? (
          <div>
            <h2 className="text-2xl font-bold text-left mb-8 text-gray-800 border-b pb-2">Tailors In Your Area</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
              {tailors.length === 0 ? (
                <p className="text-gray-500 col-span-3 text-center py-12">No tailors registered yet.</p>
              ) : (
                tailors.map(tailor => {
                  const dist = calculateDistance(
                    user.location?.lat, user.location?.lng,
                    tailor.coordinates?.lat, tailor.coordinates?.lng
                  );

                  return (
                    <Link key={tailor._id} href={`/tailor/${tailor._id}`} className="block p-6 bg-white rounded-xl shadow-sm hover:shadow-lg transition border border-gray-100 group relative flex flex-col h-full">
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition pr-16">{tailor.shopName}</h3>

                        {/* Rating display */}
                        <div className="flex items-center mt-1 space-x-1">
                          {tailor.rating > 0 ? (
                            <>
                              <span className="text-yellow-400 font-bold">★ {tailor.rating}</span>
                              <span className="text-gray-400 text-sm">({tailor.reviewsCount} reviews)</span>
                            </>
                          ) : (
                            <span className="text-gray-400 text-sm italic">No reviews yet</span>
                          )}
                        </div>

                        {dist && (
                          <div className="absolute top-6 right-6 bg-blue-50 text-blue-700 font-bold text-sm px-2 py-1 rounded-md border border-blue-100 flex items-center">
                            <svg className="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                            {dist} km
                          </div>
                        )}

                        <p className="text-gray-500 mt-3 flex items-center">
                          <svg className="w-4 h-4 mr-1 pb-0.5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"></path></svg>
                          <span className="truncate">{tailor.location}</span>
                        </p>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {tailor.services?.map((svc: string, i: number) => (
                          <span key={i} className="bg-gradient-to-r from-blue-50 to-indigo-50 text-indigo-700 text-xs px-2.5 py-1 rounded-md font-semibold border border-indigo-100">{svc}</span>
                        ))}
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div className="mt-12">
            <Link href="/tailor/dashboard" className="bg-blue-600 text-white font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl hover:bg-blue-700 transition">
              Go to Tailor Dashboard
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
