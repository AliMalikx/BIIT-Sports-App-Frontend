import { Link } from "react-router-dom";
import { useSyncExternalStore } from "react";
import {
  subscribeToSessionChanges,
  getSessionAuthSnapshot,
} from "../services/sessionService";

export default function Footer() {
  const isAuthenticated = useSyncExternalStore(
    subscribeToSessionChanges,
    getSessionAuthSnapshot,
    getSessionAuthSnapshot
  );

  return (
    <footer className="mt-24 relative z-10">
      {/* Glass CTA Section */}
      <div className="mx-6 md:mx-20 mb-10 backdrop-blur-md bg-white/30 border border-white/40 rounded-3xl shadow-xl text-center px-6 py-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-6 text-green-900">
          {isAuthenticated
            ? "Welcome back, champion! 🏆"
            : "Ready to dominate the field? 🏟️"}
        </h2>

        <p className="text-gray-700 mb-6 max-w-xl mx-auto">
          {isAuthenticated
            ? "Manage your profile, check notifications, and stay updated with upcoming BIIT events."
            : "Join BIIT’s sports community today. Track your stats, compete in tournaments, and showcase your skills!"}
        </p>

        {isAuthenticated ? (
          <div className="flex flex-col md:flex-row justify-center gap-4">
            <Link
              to="/teams/new"
              className="inline-block bg-gradient-to-r from-[#43A047] to-[#1B5E20] text-white px-10 py-3 rounded-full font-bold hover:scale-105 transition shadow-lg"
            >
              Make New Team
            </Link>
            <Link
              to="/settings"
              className="inline-block border border-[#43A047] text-[#1B5E20] px-10 py-3 rounded-full font-bold hover:bg-[#43A047] hover:text-white transition"
            >
              Open Settings
            </Link>
          </div>
        ) : (
          <Link
            to="/register"
            className="inline-block bg-gradient-to-r from-[#43A047] to-[#1B5E20] text-white px-12 py-4 rounded-full font-bold hover:scale-105 transition shadow-lg"
          >
            Join Now
          </Link>
        )}
      </div>

      {/* Bottom Footer */}
      <div className="backdrop-blur-md bg-white/20 border-t border-white/30 text-center py-4 text-gray-600">
        © {new Date().getFullYear()} BIIT Sports Society. All rights reserved.
      </div>

    </footer>
  );
}