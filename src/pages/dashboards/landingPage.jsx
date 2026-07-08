import { Link } from "react-router-dom";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import CustomCalendar from "../../components/CustomCalender";
import {
  subscribeToSessionChanges,
  getSessionAuthSnapshot,
  getSessionUserSnapshot,
} from "../../services/sessionService";
import { getScheduledMatches, createMatch, getCompletedMatches, getOngoingMatches, updateMatch, getAllMatches } from "../../services/matchServices";
import { getSports, getTeams } from "../../services/teamServices";


export default function LandingPage() {
  const isAuthenticated = useSyncExternalStore(
    subscribeToSessionChanges,
    getSessionAuthSnapshot,
    getSessionAuthSnapshot
  );
  const sessionUser = useSyncExternalStore(
    subscribeToSessionChanges,
    getSessionUserSnapshot,
    getSessionUserSnapshot
  );
  const userId = sessionUser?._id || sessionUser?.id;
  const userRole = sessionUser?.role || "player";
  const isAdmin = userRole === "admin";

  const [selectedEvent, setSelectedEvent] = useState(null);
  const [scheduledMatches, setScheduledMatches] = useState([]);
  const [completedMatches, setCompletedMatches] = useState([]);
  const [ongoingMatches, setOngoingMatches] = useState([]);
  const [allMatches, setAllMatches] = useState([]);
  const [allSports, setAllSports] = useState([]);
  const [allTeams, setAllTeams] = useState([]);
  const [loadingSchedules, setLoadingSchedules] = useState(true);
  const [scheduleMessage, setScheduleMessage] = useState("");
  const [scheduleError, setScheduleError] = useState("");
  const [scheduleForm, setScheduleForm] = useState({
    sport: "",
    team1: "",
    team2: "",
    matchDate: "",
    venue: "",
  });

  const upcomingEvents = useMemo(
    () =>
      scheduledMatches.map((match) => ({
        name: `${match?.team1?.name || "Team 1"} vs ${match?.team2?.name || "Team 2"}`,
        date: match.matchDate,
        time: match?.matchDate
          ? new Date(match.matchDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          : "TBA",
        venue: match.venue || "TBA",
      })),
    [scheduledMatches]
  );

  const pastEventsForCalendar = useMemo(
    () => completedMatches.map((match) => ({
      name: `${match?.team1?.name || "Team 1"} vs ${match?.team2?.name || "Team 2"}`,
      date: match.matchDate,
      time: match?.matchDate
        ? new Date(match.matchDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "TBA",
      venue: match.venue || "TBA",
    })),
    [completedMatches]
  );

  const ongoingEventsForTable = useMemo(
    () => ongoingMatches.map((match) => ({
      name: `${match?.team1?.name || "Team 1"} vs ${match?.team2?.name || "Team 2"}`,
      time: match?.matchDate
        ? new Date(match.matchDate).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        : "TBA",
      venue: match.venue || "TBA",
      desc: `${match?.sport?.name || "Sport"} match`,
    })),
    [ongoingMatches]
  );

  useEffect(() => {
    async function loadScheduleAndMeta() {
      try {
        setLoadingSchedules(true);

        const [scheduleResponse, completedResponse, ongoingResponse] = await Promise.all([
          getScheduledMatches(isAuthenticated ? userId : null, isAuthenticated ? userRole : null),
          getCompletedMatches(isAuthenticated ? userId : null, isAuthenticated ? userRole : null),
          getOngoingMatches(isAuthenticated ? userId : null, isAuthenticated ? userRole : null),
        ]);

        setScheduledMatches(scheduleResponse?.data?.data || []);
        setCompletedMatches(completedResponse?.data?.data || []);
        setOngoingMatches(ongoingResponse?.data?.data || []);

        if (isAdmin) {
          const [sportsResponse, teamsResponse, allMatchesResponse] = await Promise.all([
            getSports(),
            getTeams(),
            getAllMatches(),
          ]);
          setAllSports(sportsResponse?.data?.data || []);
          const teamsData = teamsResponse?.data?.data || teamsResponse?.data || [];
          setAllTeams(Array.isArray(teamsData) ? teamsData : []);
          setAllMatches(allMatchesResponse?.data?.data || []);
        }
      } catch (error) {
        setScheduleError(
          error?.response?.data?.message || error.message || "Failed to load matches."
        );
      } finally {
        setLoadingSchedules(false);
      }
    }

    loadScheduleAndMeta();
  }, [isAuthenticated, isAdmin, userId, userRole]);

  const teamsForSelectedSport = useMemo(
    () => allTeams.filter((team) => (team?.sport?._id || team?.sport) === scheduleForm.sport),
    [allTeams, scheduleForm.sport]
  );

  const handleScheduleMatch = async (event) => {
    event.preventDefault();
    setScheduleError("");
    setScheduleMessage("");

    if (!scheduleForm.sport || !scheduleForm.team1 || !scheduleForm.team2 || !scheduleForm.matchDate) {
      setScheduleError("Please fill sport, both teams, and match date.");
      return;
    }

    if (scheduleForm.team1 === scheduleForm.team2) {
      setScheduleError("Team 1 and Team 2 cannot be same.");
      return;
    }

    try {
      await createMatch({
        ...scheduleForm,
        status: "scheduled",
        matchDate: new Date(scheduleForm.matchDate).toISOString(),
        requestedByRole: userRole,
      });
      setScheduleMessage("Match scheduled successfully.");
      setScheduleForm({ sport: "", team1: "", team2: "", matchDate: "", venue: "" });
      const [scheduleResponse, allMatchesResponse] = await Promise.all([
        getScheduledMatches(userId, userRole),
        getAllMatches(),
      ]);
      setScheduledMatches(scheduleResponse?.data?.data || []);
      setAllMatches(allMatchesResponse?.data?.data || []);
    } catch (error) {
      setScheduleError(error?.response?.data?.message || error.message || "Failed to schedule match.");
    }
  };

  const handleMarkCompleted = async (matchId) => {
    try {
      await updateMatch(matchId, { status: 'completed' });
      const [allMatchesResponse, completedResponse, scheduledResponse] = await Promise.all([
        getAllMatches(),
        getCompletedMatches(userId, userRole),
        getScheduledMatches(userId, userRole),
      ]);
      setAllMatches(allMatchesResponse?.data?.data || []);
      setCompletedMatches(completedResponse?.data?.data || []);
      setScheduledMatches(scheduledResponse?.data?.data || []);
    } catch (error) {
      setScheduleError(error?.response?.data?.message || error.message || "Failed to update match.");
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden font-sans text-[#0B3D0B] bg-white">

      <div className="absolute inset-0 z-0">
        <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-gradient-to-br from-[#66BB6A] to-transparent opacity-20"></div>
        <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-gradient-to-bl from-[#43A047] to-transparent opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-gradient-to-tr from-[#2E7D32] to-transparent opacity-20"></div>
        <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-gradient-to-tl from-[#1B5E20] to-transparent opacity-20"></div>
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-10"
            style={{
              width: `${400 + i * 200}px`,
              height: `${400 + i * 200}px`,
              top: `${Math.random() * 60}%`,
              left: `${Math.random() * 60}%`,
              background: `radial-gradient(circle, ${['#1B5E20', '#2E7D32', '#43A047'][i]} 0%, transparent 70%)`,
              animation: `float${i} ${20 + i * 5}s ease-in-out infinite alternate`
            }}
          ></div>
        ))}
      </div>

      <Navbar />

      <section className="flex flex-col items-center text-center mt-24 px-6 relative z-10">
        <h1 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6 drop-shadow-lg">
          Level Up Your <span className="text-[#43A047]">Game</span> ⚡
        </h1>
        <p className="text-gray-700 max-w-2xl text-lg mb-10 drop-shadow-md">
          The ultimate hub for BIIT athletes — register for tournaments, track your performance, and connect with the campus sports community.
        </p>
        {!isAuthenticated ? (
          <div className="flex flex-col md:flex-row gap-4">
            <Link to="/register" className="bg-gradient-to-r from-[#43A047] to-[#1B5E20] text-white px-10 py-3 rounded-full font-bold hover:scale-105 transition shadow-xl">
              Get Started 🚀
            </Link>
            <Link to="/login" className="border border-[#43A047] px-10 py-3 rounded-full hover:bg-[#43A047] hover:text-white transition">
              Login
            </Link>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-4">
            <Link to="/teams/new" className="bg-gradient-to-r from-[#43A047] to-[#1B5E20] text-white px-10 py-3 rounded-full font-bold hover:scale-105 transition shadow-xl">
              Make New Team
            </Link>
            <Link to="/teams/my" className="border border-[#43A047] px-10 py-3 rounded-full hover:bg-[#43A047] hover:text-white transition">
              My Teams
            </Link>
            <Link to="/notifications" className="border border-[#43A047] px-10 py-3 rounded-full hover:bg-[#43A047] hover:text-white transition">
              View Notifications
            </Link>
          </div>
        )}
      </section>

      {isAdmin && (
        <section className="mt-12 px-6 relative z-10">
          <div className="max-w-5xl mx-auto bg-white rounded-2xl shadow-lg border border-green-100 p-6">
            <h3 className="text-2xl font-bold text-[#2E7D32] mb-4">Admin Panel</h3>
            <p className="text-gray-700 mb-4">You can view all teams and schedule matches.</p>

            {scheduleMessage && <div className="mb-3 rounded-lg bg-green-100 text-green-800 px-4 py-2">{scheduleMessage}</div>}
            {scheduleError && <div className="mb-3 rounded-lg bg-red-100 text-red-700 px-4 py-2">{scheduleError}</div>}

            <form onSubmit={handleScheduleMatch} className="grid md:grid-cols-2 gap-3 mb-5">
              <select value={scheduleForm.sport} onChange={(e) => setScheduleForm((prev) => ({ ...prev, sport: e.target.value, team1: "", team2: "" }))} className="rounded-lg border border-gray-300 px-3 py-2">
                <option value="">Select sport</option>
                {allSports.map((sport) => <option key={sport._id} value={sport._id}>{sport.name}</option>)}
              </select>
              <input type="datetime-local" value={scheduleForm.matchDate} onChange={(e) => setScheduleForm((prev) => ({ ...prev, matchDate: e.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2" />
              <select value={scheduleForm.team1} onChange={(e) => setScheduleForm((prev) => ({ ...prev, team1: e.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2">
                <option value="">Select Team 1</option>
                {teamsForSelectedSport.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
              </select>
              <select value={scheduleForm.team2} onChange={(e) => setScheduleForm((prev) => ({ ...prev, team2: e.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2">
                <option value="">Select Team 2</option>
                {teamsForSelectedSport.map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}
              </select>
              <input type="text" placeholder="Venue" value={scheduleForm.venue} onChange={(e) => setScheduleForm((prev) => ({ ...prev, venue: e.target.value }))} className="rounded-lg border border-gray-300 px-3 py-2 md:col-span-2" />
              <button type="submit" className="md:col-span-2 bg-[#2E7D32] text-white py-2 rounded-lg font-semibold hover:bg-[#1B5E20] transition">Schedule Match</button>
            </form>

            <div>
              <h4 className="text-lg font-semibold text-green-800 mb-2">All Teams</h4>
              <div className="max-h-40 overflow-auto border border-green-100 rounded-lg p-3 bg-green-50">
                {allTeams.map((team) => (
                  <p key={team._id} className="text-sm text-gray-700">{team.name} - {team?.sport?.name || "Unknown sport"}</p>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <h4 className="text-lg font-semibold text-green-800 mb-2">All Matches</h4>
              <div className="max-h-60 overflow-auto border border-green-100 rounded-lg p-3 bg-green-50 space-y-2">
                {allMatches.length === 0 ? (
                  <p className="text-sm text-gray-500">No matches yet.</p>
                ) : (
                  allMatches.map((match) => (
                    <div key={match._id} className="flex items-center justify-between bg-white rounded-lg px-3 py-2 border border-green-100">
                      <div className="text-sm text-gray-700">
                        <span className="font-medium">{match?.team1?.name} vs {match?.team2?.name}</span>
                        <span className="ml-2 text-gray-400">— {match?.sport?.name}</span>
                        <span className="ml-2 text-gray-400">— {new Date(match.matchDate).toLocaleDateString()}</span>
                        <span className={`ml-2 font-semibold ${match.status === 'completed' ? 'text-gray-400' : 'text-green-700'}`}>
                          [{match.status}]
                        </span>
                      </div>
                      {match.status === 'scheduled' && new Date(match.matchDate) <= new Date() && (
                        <button
                          onClick={() => handleMarkCompleted(match._id)}
                          className="ml-3 text-xs bg-green-700 text-white px-3 py-1 rounded-full hover:bg-green-900 transition"
                        >
                          Mark Complete
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </section>
      )}

      <section className="mt-28 px-6 relative z-10">
        <h2 className="text-3xl font-bold text-center mb-10 text-[#2E7D32]">📊 Events Overview</h2>
        <div className="grid md:grid-cols-3 gap-6">

          {/* Past Events */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-300 p-4">
            <h3 className="text-lg font-bold text-center py-2 mb-4 bg-gray-100 text-gray-700 rounded-xl">🏁 Past Events</h3>
            {pastEventsForCalendar.length === 0 ? (
              <p className="text-sm text-gray-500 text-center mt-4">No past matches yet.</p>
            ) : (
              <CustomCalendar
                events={pastEventsForCalendar}
                onDateClick={(events, date) => setSelectedEvent({ date, events: events.map(e => e.extendedProps) })}
              />
            )}
          </div>

          {/* Ongoing Events */}
          <div className="bg-white rounded-3xl shadow-xl border border-green-300 p-4">
            <h3 className="flex items-center justify-between text-lg font-bold py-2 mb-4 bg-green-100 text-[#2E7D32] rounded-xl px-4">
              <span>🔥 Ongoing Events</span>
              <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">LIVE</span>
            </h3>
            {ongoingEventsForTable.length === 0 ? (
              <p className="text-sm text-gray-500 text-center mt-4">No ongoing matches right now.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b">
                      <th className="py-2">Event</th>
                      <th className="py-2">Time</th>
                      <th className="py-2">Venue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ongoingEventsForTable.map((event, index) => (
                      <tr key={index} onClick={() => setSelectedEvent({ date: "Today", events: [event] })} className="border-b hover:bg-green-50 cursor-pointer">
                        <td className="py-2">{event.name}</td>
                        <td>{event.time}</td>
                        <td>{event.venue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Upcoming Events */}
          <div className="bg-white rounded-3xl shadow-xl border border-gray-300 p-4">
            <h3 className="text-lg font-bold text-center py-2 mb-4 bg-gray-100 text-gray-700 rounded-xl">🚀 Upcoming Events</h3>
            {loadingSchedules ? (
              <p className="text-sm text-gray-600 mb-2">Loading schedules...</p>
            ) : (
              <p className="text-sm text-gray-600 mb-2">
                {isAuthenticated ? "Showing your scheduled matches." : "Showing all scheduled matches."}
              </p>
            )}
            <CustomCalendar
              events={upcomingEvents}
              onDateClick={(events, date) => setSelectedEvent({ date, events: events.map(e => e.extendedProps) })}
            />
          </div>

        </div>
      </section>

      {selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl p-6 w-[90%] max-w-md shadow-2xl relative">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-3 right-4 text-gray-500 text-xl">✕</button>
            <h2 className="text-2xl font-bold text-[#2E7D32] mb-4">Events on {selectedEvent.date || "Selected Date"}</h2>
            <div className="space-y-3">
              {(selectedEvent.events || []).map((e, i) => (
                <div key={i} className="border p-3 rounded-xl">
                  <p><strong>📌</strong> {e.name}</p>
                  <p><strong>⏰</strong> {e.time}</p>
                  <p><strong>📍</strong> {e.venue}</p>
                </div>
              ))}
            </div>
            <button className="mt-4 w-full bg-green-600 text-white py-2 rounded-xl hover:bg-green-700">View More Details</button>
          </div>
        </div>
      )}

      <Footer />

      <style>
        {`
          @keyframes float0 { 0% { transform: translateY(0); } 100% { transform: translateY(-20px); } }
          @keyframes float1 { 0% { transform: translateY(0); } 100% { transform: translateY(-25px); } }
          @keyframes float2 { 0% { transform: translateY(0); } 100% { transform: translateY(-30px); } }
        `}
      </style>
    </div>
  );
}