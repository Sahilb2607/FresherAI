import { useEffect, useState } from 'react'
import Sidebar from '../components/Sidebar.jsx'
import { useNavigate } from 'react-router-dom'
import api from '../utils/axios'
import { motion } from "motion/react"
import { FiArrowUpRight, FiClock, FiPlay, FiSidebar } from 'react-icons/fi'
import Statbox from '../components/Statbox.jsx'
import InterviewGraph from '../components/InterviewGraph.jsx'
import { getAllInterviews } from '../apis/interview.api.js'

const formatDate = (date) => {
  if (!date) return 'Date unavailable'

  const parsedDate = new Date(date)
  return Number.isNaN(parsedDate.getTime())
    ? 'Date unavailable'
    : parsedDate.toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
}

function Dashboard({ user, setUser }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [moblieOpen, setMoblieOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null)
  const [dashboardError, setDashboardError] = useState('')
  const [dashboardLoading, setDashboardLoading] = useState(true)
  const navigate=useNavigate();

  useEffect(() => {
    let active = true

    const fetchDashboard = async () => {
      setDashboardLoading(true)
      setDashboardError('')

      try {
        const data = await getAllInterviews()
        if (!data?.success) {
          throw new Error(data?.message || 'Unable to load your interview dashboard.')
        }
        if (active) setDashboardData(data)
      } catch (error) {
        if (active) {
          setDashboardError(error.message || 'Unable to load your interview dashboard.')
        }
      } finally {
        if (active) setDashboardLoading(false)
      }
    }

    fetchDashboard()
    return () => {
      active = false
    }
  }, [])

  const handleLogout = async () => {
    try {
      const response = await api.get("/api/auth/logout");

      if (response.data.success) {
        setUser(null);
        navigate("/");
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="bg-white min-h-screen text-[#0A0A0A] font-sans flex">
      <Sidebar
        user={user}
        onNewInterview={() => navigate("/interview")}
        onLogout={handleLogout}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        moblieOpen={moblieOpen}
        setMoblieOpen={setMoblieOpen}
      />
      <motion.main
        className={`flex-1 min-h-screen px-3 sm:px-4 md:px-6 py-4 md:py-6 transition-all duration-300 ${
          sidebarOpen ? "md:ml-[260px]" : "md:ml-[72px]"
        }`}
      >
        <div className="flex items-center justify-between mb-5 md:mb-6">
          <div className="flex items-center gap-2.5">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setMoblieOpen(true)}
              className="md:hidden text-black/40 hover:text-[#0A0A0A] transition-colors"
            >
              <FiSidebar size={17} />
            </motion.button>

            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <p className="text-black/40 text-[11px] md:text-xs font-medium mb-0.5">
                Overview
              </p>

              <h2 className="text-lg md:text-xl font-bold text-[#0A0A0A]">
                Hello, {user?.name?.split(" ")[0]} 👋{" "}
              </h2>
            </motion.div>
          </div>
        </div>

        {dashboardError ? (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {dashboardError}
          </div>
        ) : (
          <div className="space-y-6">
            <section aria-label="Interview statistics" className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
              <Statbox
                label="Total interviews"
                value={dashboardLoading ? '—' : dashboardData?.stats?.totalInterviews ?? 0}
                sub="Started so far"
                index={0}
              />
              <Statbox
                label="Completed"
                value={dashboardLoading ? '—' : dashboardData?.stats?.completed ?? 0}
                sub="Finished interviews"
                index={1}
              />
              <Statbox
                label="Average score"
                value={dashboardLoading ? '—' : `${dashboardData?.stats?.averageScore ?? 0}/100`}
                sub="Across completed interviews"
                index={2}
              />
              <Statbox
                label="Questions answered"
                value={dashboardLoading ? '—' : dashboardData?.stats?.totalQuestions ?? 0}
                sub="Across all interviews"
                index={3}
              />
            </section>

            {dashboardLoading ? (
              <div className="flex min-h-48 items-center justify-center" role="status">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-black/10 border-t-black" />
                <span className="sr-only">Loading dashboard data</span>
              </div>
            ) : (
              <>
                <section aria-label="Interview performance">
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold">Performance overview</h3>
                    <p className="mt-1 text-xs text-black/45">Your average skills scores by interview type</p>
                  </div>
                  <InterviewGraph
                    technicalData={dashboardData?.technicalData ?? []}
                    hrData={dashboardData?.hrData ?? []}
                    technicalCount={dashboardData?.technicalCount ?? 0}
                    hrCount={dashboardData?.hrCount ?? 0}
                  />
                </section>

                <section aria-label="Recent interviews" className="rounded-xl border border-black/8 bg-white p-4 md:p-5">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-semibold">Recent interviews</h3>
                      <p className="mt-1 text-xs text-black/45">Pick up where you left off or review your results</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/interview')}
                      className="inline-flex items-center gap-1 rounded-lg bg-black px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-black/80"
                    >
                      <FiPlay size={12} />
                      New interview
                    </button>
                  </div>

                  {dashboardData?.interviews?.length ? (
                    <div className="divide-y divide-black/5">
                      {dashboardData.interviews.slice(0, 5).map((interview) => {
                        const completed = interview.status === 'completed'
                        return (
                          <button
                            key={interview._id}
                            type="button"
                            onClick={() => navigate(completed ? `/interview/${interview._id}/report` : `/interview/${interview._id}`)}
                            className="flex w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:bg-black/[0.02]"
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium">{interview.role || 'Interview'}</span>
                              <span className="mt-1 flex items-center gap-1.5 text-xs text-black/45">
                                <span className="capitalize">{interview.type || 'Interview'}</span>
                                <span aria-hidden="true">·</span>
                                <FiClock size={11} />
                                {formatDate(interview.createdAt)}
                              </span>
                            </span>
                            <span className="flex shrink-0 items-center gap-2">
                              <span className={`rounded-full px-2 py-1 text-[10px] font-medium ${completed ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>
                                {completed ? `Score ${interview.overallScore ?? 0}` : 'In progress'}
                              </span>
                              <FiArrowUpRight size={14} className="text-black/35" />
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="rounded-lg bg-black/[0.03] px-4 py-8 text-center">
                      <p className="text-sm font-medium">Your interview dashboard is ready</p>
                      <p className="mt-1 text-xs text-black/45">Start your first interview to see your stats, graphs, and reports here.</p>
                      <button
                        type="button"
                        onClick={() => navigate('/interview')}
                        className="mt-4 rounded-lg bg-black px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-black/80"
                      >
                        Create your first interview
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        )}
      </motion.main>
    </div>
  );
}

export default Dashboard;
