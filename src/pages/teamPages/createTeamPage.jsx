import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { createTeam, getSports, getUsers } from "../../services/teamServices";
import { getSessionUser } from "../../services/sessionService";

export default function CreateTeamPage() {
  const navigate = useNavigate();
  const [teamName, setTeamName] = useState("");
  const [sport, setSport] = useState("");
  const [sports, setSports] = useState([]);
  const [users, setUsers] = useState([]);
  const [members, setMembers] = useState([]);
  const [loadingSports, setLoadingSports] = useState(true);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const sessionUser = getSessionUser();
  const sessionUserId = sessionUser?._id || sessionUser?.id || "";

  const selectedSport = useMemo(
    () => sports.find((sportOption) => sportOption._id === sport) || null,
    [sports, sport]
  );

  const maxPlayers = selectedSport?.maxPlayers || 0;

  const userOptions = useMemo(() => {
    const baseUsers = (Array.isArray(users) ? users : []).filter(
      (user) => (user?.role || "player") === "player"
    );
    if (!sessionUserId) return baseUsers;
    const hasSessionUser = baseUsers.some((user) => user?._id === sessionUserId);
    if (hasSessionUser) return baseUsers;
    return [
      ...baseUsers,
      {
        _id: sessionUserId,
        name: sessionUser?.name || "Current User",
        email: sessionUser?.email || "",
      },
    ];
  }, [users, sessionUserId, sessionUser]);

  useEffect(() => {
    async function loadDependencies() {
      try {
        const [sportsResponse, usersResponse] = await Promise.all([getSports(), getUsers()]);

        const sportsList = sportsResponse?.data?.data || sportsResponse?.data || [];
        const usersList =
          usersResponse?.data?.users ||
          usersResponse?.data?.data?.users ||
          usersResponse?.data?.data ||
          usersResponse?.data ||
          [];

        setSports(Array.isArray(sportsList) ? sportsList : []);
        setUsers(Array.isArray(usersList) ? usersList : []);
      } catch (error) {
        setErrorMessage(
          error?.response?.data?.message || error.message || "Failed to load required data."
        );
      } finally {
        setLoadingSports(false);
        setLoadingUsers(false);
      }
    }

    loadDependencies();
  }, []);

  const initializeMembersForSport = (sportId) => {
    const chosenSport = sports.find((sportOption) => sportOption._id === sportId);
    const slots = Number(chosenSport?.maxPlayers || 0);
    if (!slots) {
      setMembers([]);
      return;
    }

    const nextMembers = Array.from({ length: slots }, (_, index) => ({
      user: index === 0 ? sessionUserId : "",
      role: index === 0 ? "captain" : "player",
    }));
    setMembers(nextMembers);
  };

  const updateMember = (index, key, value) => {
    setMembers((prev) =>
      prev.map((member, memberIndex) =>
        memberIndex === index ? { ...member, [key]: value } : member
      )
    );
  };

  const enforceSingleCaptain = (captainIndex) => {
    setMembers((prev) =>
      prev.map((member, memberIndex) => ({
        ...member,
        role: memberIndex === captainIndex ? "captain" : "player",
      }))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setErrorMessage("");
    if (!sessionUserId) {
      setErrorMessage("Unable to identify logged-in user.");
      return;
    }

    if (!selectedSport) {
      setErrorMessage("Please select a sport.");
      return;
    }

    if (members.length !== maxPlayers) {
      setErrorMessage(`Team must include exactly ${maxPlayers} members for this sport.`);
      return;
    }

    if (members.some((member) => !member.user)) {
      setErrorMessage("Please select a user for every member slot.");
      return;
    }

    const userIds = members.map((member) => member.user);
    if (new Set(userIds).size !== userIds.length) {
      setErrorMessage("Duplicate members are not allowed.");
      return;
    }

    const captainCount = members.filter((member) => member.role === "captain").length;
    if (captainCount !== 1) {
      setErrorMessage("Exactly one captain is required.");
      return;
    }

    setLoading(true);

    try {
      const response = await createTeam({
        name: teamName,
        sport,
        createdBy: sessionUserId,
        members,
      });

      const backendMessage =
        response?.data?.message || response?.data?.data?.message || "Team created successfully.";

      setMessage(backendMessage);
      setTeamName("");
      setSport("");
      setMembers([]);
    } catch (error) {
      setErrorMessage(error?.response?.data?.message || error.message || "Failed to create team.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] text-[#0B3D0B]">
      <Navbar />

      <main className="max-w-4xl mx-auto pt-28 px-6 pb-12">
        <div className="bg-white rounded-2xl shadow-lg border border-green-100 p-8">
          <h1 className="text-3xl font-extrabold text-green-700 mb-2">Make New Team</h1>
          <p className="text-gray-600 mb-6">
            Create your team and start participating in BIIT Sports events.
          </p>

          {message && (
            <div className="mb-4 rounded-lg bg-green-100 text-green-800 px-4 py-3">{message}</div>
          )}
          {errorMessage && (
            <div className="mb-4 rounded-lg bg-red-100 text-red-700 px-4 py-3">{errorMessage}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Team Name</label>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
                placeholder="Falcons"
                required
                disabled={loading || loadingSports}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Sport</label>
              <select
                value={sport}
                onChange={(e) => {
                  setSport(e.target.value);
                  initializeMembersForSport(e.target.value);
                }}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
                required
                disabled={loading || loadingSports || loadingUsers}
              >
                <option value="">
                  {loadingSports ? "Loading sports..." : "Select a sport"}
                </option>
                {sports.map((sportOption) => (
                  <option key={sportOption._id} value={sportOption._id}>
                    {sportOption.name} (max players: {sportOption.maxPlayers})
                  </option>
                ))}
              </select>
            </div>

            {selectedSport && (
              <div className="rounded-lg border border-green-100 bg-green-50 p-4 space-y-3">
                <p className="text-sm text-green-800 font-semibold">
                  This sport requires exactly {maxPlayers} members, including one captain.
                </p>
                {members.map((member, index) => (
                  <div key={`member-${index}`} className="grid md:grid-cols-3 gap-2 items-center">
                    <label className="text-sm font-medium text-gray-700">
                      Member {index + 1}
                    </label>
                    <select
                      value={member.user}
                      onChange={(e) => updateMember(index, "user", e.target.value)}
                      className="rounded-lg border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
                      disabled={loading || loadingUsers}
                    >
                      <option value="">Select user</option>
                      {userOptions.map((user) => (
                        <option key={user._id} value={user._id}>
                          {user.name} ({user.email})
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => enforceSingleCaptain(index)}
                      className={`px-3 py-2 rounded-lg border transition ${
                        member.role === "captain"
                          ? "bg-green-700 text-white border-green-700"
                          : "border-gray-300 text-gray-700 hover:border-green-500"
                      }`}
                      disabled={loading}
                    >
                      {member.role === "captain" ? "Captain" : "Make Captain"}
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-3">
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-[#43A047] to-[#1B5E20] text-white px-6 py-3 rounded-full font-bold hover:scale-105 transition shadow-lg disabled:opacity-70"
              >
                {loading ? "Creating..." : "Create Team"}
              </button>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="border border-[#43A047] text-[#1B5E20] px-6 py-3 rounded-full font-bold hover:bg-[#43A047] hover:text-white transition"
              >
                Back to Home
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
