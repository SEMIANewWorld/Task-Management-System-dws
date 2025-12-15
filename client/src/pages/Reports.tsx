import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Download, Calendar, TrendingUp, Users, CheckCircle2, Clock } from "lucide-react";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function Reports() {
  const { user } = useAuth();
  const [dateRange, setDateRange] = useState("30");
  
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: tasks } = trpc.tasks.listAll.useQuery();
  const { data: users } = trpc.users.list.useQuery();
  const { data: analytics } = trpc.analytics.dashboard.useQuery();

  // Calculate statistics
  const totalProjects = projects?.length || 0;
  const completedProjects = projects?.filter(p => p.status === "completed").length || 0;
  const totalTasks = tasks?.length || 0;
  const completedTasks = tasks?.filter(t => t.status === "completed").length || 0;
  const inProgressTasks = tasks?.filter(t => t.status === "in_progress").length || 0;
  const blockedTasks = tasks?.filter(t => t.status === "blocked").length || 0;

  // Task status distribution data
  const taskStatusData = [
    { name: "Completed", value: completedTasks, color: "#10b981" },
    { name: "In Progress", value: inProgressTasks, color: "#3b82f6" },
    { name: "Blocked", value: blockedTasks, color: "#ef4444" },
    { name: "Not Started", value: tasks?.filter(t => t.status === "not_started").length || 0, color: "#6b7280" },
  ];

  // Team productivity data
  const teamProductivityData = users?.slice(0, 5).map(u => ({
    name: u.name?.split(" ")[0] || "User",
    tasks: tasks?.filter(t => idsEqual(t.assigneeId, u._id)).length || 0,
    completed: tasks?.filter(t => idsEqual(t.assigneeId, u._id) && t.status === "completed").length || 0,
  })) || [];

  // Project completion rate data
  const projectStatusData = [
    { name: "Completed", value: completedProjects, color: "#10b981" },
    { name: "In Progress", value: projects?.filter(p => p.status === "in_progress").length || 0, color: "#3b82f6" },
    { name: "On Hold", value: projects?.filter(p => p.status === "on_hold").length || 0, color: "#ef4444" },
    { name: "Not Started", value: projects?.filter(p => p.status === "not_started").length || 0, color: "#6b7280" },
  ];

  // Weekly progress data (mock data for demonstration)
  const weeklyProgressData = [
    { week: "Week 1", tasks: 15 },
    { week: "Week 2", tasks: 22 },
    { week: "Week 3", tasks: 18 },
    { week: "Week 4", tasks: 28 },
  ];

  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const projectCompletionRate = totalProjects > 0 ? Math.round((completedProjects / totalProjects) * 100) : 0;

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Reports & Analytics</h1>
            <p className="text-gray-600">Track team performance and project progress</p>
          </div>
          <div className="flex items-center gap-4">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-48">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Last 7 days</SelectItem>
                <SelectItem value="30">Last 30 days</SelectItem>
                <SelectItem value="90">Last 90 days</SelectItem>
                <SelectItem value="365">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <TrendingUp className="h-6 w-6 text-blue-600" />
                </div>
                <span className="text-sm text-green-600 font-medium">+12%</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{totalProjects}</div>
              <div className="text-sm text-gray-600">Total Projects</div>
              <div className="text-xs text-gray-500 mt-2">{completedProjects} completed</div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <span className="text-sm text-green-600 font-medium">{completionRate}%</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{completedTasks}</div>
              <div className="text-sm text-gray-600">Tasks Completed</div>
              <div className="text-xs text-gray-500 mt-2">Out of {totalTasks} total</div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
                <span className="text-sm text-blue-600 font-medium">Active</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{users?.length || 0}</div>
              <div className="text-sm text-gray-600">Team Members</div>
              <div className="text-xs text-gray-500 mt-2">{users?.filter(u => u.role === "manager").length || 0} managers</div>
            </CardContent>
          </Card>

          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <span className="text-sm text-orange-600 font-medium">{inProgressTasks}</span>
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{blockedTasks}</div>
              <div className="text-sm text-gray-600">Blocked Tasks</div>
              <div className="text-xs text-gray-500 mt-2">Need attention</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Project Completion Rate */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Project Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={projectStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {projectStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="text-center mt-4">
                <div className="text-3xl font-bold text-blue-600">{projectCompletionRate}%</div>
                <div className="text-sm text-gray-600">Overall Completion Rate</div>
              </div>
            </CardContent>
          </Card>

          {/* Team Productivity */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Team Productivity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={teamProductivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="tasks" fill="#3b82f6" name="Total Tasks" />
                  <Bar dataKey="completed" fill="#10b981" name="Completed" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Task Status Distribution */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Task Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={taskStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {taskStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Weekly Progress */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Weekly Task Completion</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={weeklyProgressData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="tasks" stroke="#3b82f6" strokeWidth={2} name="Tasks Completed" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* AI Insights Section */}
        {analytics?.insights && analytics.insights.length > 0 && (
          <Card className="border border-gray-200 mt-6">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                AI-Generated Insights
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {analytics.insights.map((insight: string, index: number) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-purple-600 mt-1">•</span>
                    <span className="text-gray-700">{insight}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
