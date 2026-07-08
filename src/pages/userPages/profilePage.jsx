import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { getSessionUserSnapshot } from "../../services/sessionService";

export default function ProfilePage() {
  const user = getSessionUserSnapshot();

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#0B3D0B]">
      <Navbar />

      <main className="max-w-5xl mx-auto pt-28 px-6 pb-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
          <h1 className="text-3xl font-extrabold text-green-700 mb-6">Profile</h1>

          <div className="grid md:grid-cols-2 gap-4 text-gray-700">
            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Name</p>
              <p className="text-lg font-semibold">{user?.name || "Not available"}</p>
            </div>

            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Email</p>
              <p className="text-lg font-semibold">{user?.email || "Not available"}</p>
            </div>

            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Role</p>
              <p className="text-lg font-semibold">
                {user?.role || user?.user_role || "Member"}
              </p>
            </div>

            <div className="bg-green-50 rounded-xl p-4">
              <p className="text-sm text-gray-500">ARID Number</p>
              <p className="text-lg font-semibold">
                {user?.arid_no || user?.aridNo || "Not available"}
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
