import { useEffect, useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { getSessionUser } from "../../services/sessionService";
import { getPlayerTeams, respondToTeamInvite } from "../../services/teamServices";

export default function PlayerTeamsPage() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [message, setMessage] = useState("");

  const user = getSessionUser();
  const userId = user?._id || user?.id;

  const loadTeams = async () => {
    if (!userId) {
      setErrorMessage("Please login to view your teams.");
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await getPlayerTeams(userId);
      const list = response?.data?.data || [];
      setTeams(Array.isArray(list) ? list : []);
      setErrorMessage("");
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error.message || "Failed to load teams.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTeams();
  }, []);

  const onRespond = async (teamId, status) => {
    try {
      await respondToTeamInvite(teamId, userId, status);
      setMessage(`Invitation ${status}.`);
      await loadTeams();
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error.message || "Failed to respond.");
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#0B3D0B]">
      <Navbar />
      <main className="max-w-5xl mx-auto pt-28 px-6 pb-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
          <h1 className="text-3xl font-extrabold text-green-700 mb-6">My Teams</h1>

          {message && <div className="mb-4 rounded-lg bg-green-100 text-green-800 px-4 py-3">{message}</div>}
          {errorMessage && <div className="mb-4 rounded-lg bg-red-100 text-red-700 px-4 py-3">{errorMessage}</div>}

          {loading ? (
            <p className="text-gray-600">Loading teams...</p>
          ) : teams.length === 0 ? (
            <p className="text-gray-600">No teams found.</p>
          ) : (
            <div className="space-y-4">
              {teams.map((team) => (
                <div key={team._id} className="border border-green-100 rounded-xl p-4 bg-green-50">
                  <p className="text-lg font-bold text-green-800">{team.name}</p>
                  <p className="text-sm text-gray-700">Sport: {team?.sport?.name || "N/A"}</p>
                  <p className="text-sm text-gray-700">Team status: {team.teamStatus}</p>
                  <p className="text-sm text-gray-700">Pending invites in team: {team.pendingInvitesCount}</p>
                  <p className="text-sm text-gray-700">
                    Your invite status: {team.currentMemberInviteStatus || "N/A"}
                  </p>

                  {team.currentMemberInviteStatus === "pending" && (
                    <div className="flex gap-2 mt-3">
                      <button
                        type="button"
                        onClick={() => onRespond(team._id, "accepted")}
                        className="px-4 py-2 rounded-lg bg-green-700 text-white hover:bg-green-800 transition"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => onRespond(team._id, "rejected")}
                        className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
                      >
                        Reject
                      </button>
                    </div>
                  )}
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
