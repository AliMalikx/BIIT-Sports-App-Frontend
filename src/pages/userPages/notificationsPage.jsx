import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { useEffect, useState } from "react";
import { getSessionUser } from "../../services/sessionService";
import { getUserById } from "../../services/teamServices";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const sessionUser = getSessionUser();
  const userId = sessionUser?._id || sessionUser?.id;

  useEffect(() => {
    async function loadNotifications() {
      if (!userId) {
        setErrorMessage("Please login to view notifications.");
        setLoading(false);
        return;
      }
      try {
        const response = await getUserById(userId);
        const userData = response?.data?.data?.user || response?.data?.user || response?.data?.data || {};
        setNotifications(Array.isArray(userData.notifications) ? userData.notifications : []);
      } catch (error) {
        setErrorMessage(
          error?.response?.data?.message || error.message || "Failed to load notifications."
        );
      } finally {
        setLoading(false);
      }
    }

    loadNotifications();
  }, [userId]);

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#0B3D0B]">
      <Navbar />

      <main className="max-w-5xl mx-auto pt-28 px-6 pb-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
          <h1 className="text-3xl font-extrabold text-green-700 mb-6">Notifications</h1>

          {errorMessage && (
            <div className="mb-4 rounded-lg bg-red-100 text-red-700 px-4 py-3">{errorMessage}</div>
          )}

          {loading ? (
            <p className="text-gray-600">Loading notifications...</p>
          ) : notifications.length === 0 ? (
            <p className="text-gray-600">No notifications yet.</p>
          ) : (
            <div className="space-y-4">
              {notifications.map((item, index) => (
                <div
                  key={`${item.title || "notification"}-${item.createdAt || index}`}
                  className="bg-green-50 rounded-xl p-4 border border-green-100"
                >
                  <h2 className="font-semibold text-lg text-green-800">{item.title}</h2>
                  <p className="text-gray-700">{item.message}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    Status: {item.status || "pending"} | Type: {item.type || "info"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
