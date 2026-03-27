'use client'

import { useState } from 'react';

const Qibla = () => {
  const [direction, setDirection] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getQiblaDirection = (lat: number, lon: number) => {
    const meccaLat = 21.4225;
    const meccaLon = 39.8262;
    const dLon = (meccaLon - lon) * Math.PI / 180;
    const lat1 = lat * Math.PI / 180;
    const lat2 = meccaLat * Math.PI / 180;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    let bearing = Math.atan2(y, x) * 180 / Math.PI;
    bearing = (bearing + 360) % 360;
    return bearing;
  };

  const handleGetLocation = () => {
    setLoading(true);
    setError(null);
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.');
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const qiblaDir = getQiblaDirection(latitude, longitude);
        setDirection(qiblaDir);
        setLoading(false);
      },
      (err) => {
        setError('Unable to retrieve your location. Please allow location access.');
        setLoading(false);
      }
    );
  };

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
      <h1 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-gray-100">Qibla Direction</h1>
      <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
        Find the direction to the Kaaba in Mecca for your prayers.
      </p>
      <button
        onClick={handleGetLocation}
        disabled={loading}
        className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium py-3 px-4 rounded-lg transition-colors mb-4"
      >
        {loading ? 'Getting Location...' : 'Find Qibla Direction'}
      </button>
      {error && (
        <p className="text-red-500 text-center mb-4">{error}</p>
      )}
      {direction !== null && (
        <div className="text-center">
          <p className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
            Qibla Direction: {direction.toFixed(1)}°
          </p>
          <div className="flex justify-center">
            <div
              className="w-24 h-24 border-4 border-blue-500 rounded-full flex items-center justify-center"
              style={{ transform: `rotate(${direction}deg)` }}
            >
              <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-blue-500"></div>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
            Rotate your device or yourself until the arrow points north, then face the direction shown.
          </p>
        </div>
      )}
    </div>
  );
};

export default Qibla;