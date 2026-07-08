import { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

export default function SettingsPage() {
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#0B3D0B]">
      <Navbar />

      <main className="max-w-5xl mx-auto pt-28 px-6 pb-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
          <h1 className="text-3xl font-extrabold text-green-700 mb-6">Settings</h1>

          <div className="space-y-4">
            <label className="flex items-center justify-between bg-green-50 rounded-xl p-4">
              <span className="font-medium">Email notifications</span>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={(e) => setEmailAlerts(e.target.checked)}
                className="w-5 h-5 accent-green-600"
              />
            </label>

            <label className="flex items-center justify-between bg-green-50 rounded-xl p-4">
              <span className="font-medium">Dark mode (UI preview)</span>
              <input
                type="checkbox"
                checked={darkMode}
                onChange={(e) => setDarkMode(e.target.checked)}
                className="w-5 h-5 accent-green-600"
              />
            </label>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
