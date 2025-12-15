import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Download, Sparkles } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function Analytics() {
  const { data: analyticsData } = trpc.analytics.dashboard.useQuery();

  // Sample data for charts
  const teamProductivityData = [
    { name: "Alice", tasks: 18 },
    { name: "Bob", tasks: 13 },
    { name: "Charlie", tasks: 16 },
  ];

  const progressOverTimeData = [
    { week: "1", progress: 10 },
    { week: "2", progress: 25 },
    { week: "3", progress: 20 },
    { week: "4", progress: 50 },
    { week: "5", progress: 60 },
    { week: "10", progress: 75 },
    { week: "13", progress: 85 },
  ];

  const taskStatusData = [
    { name: "To Do", value: 25, color: "#A78BFA" },
    { name: "In Progress", value: 35, color: "#60A5FA" },
    { name: "Done", value: 40, color: "#93C5FD" },
  ];

  const upcomingDeadlines = [
    { name: "Team A Deadline 1", date: "Oct 31/2024" },
    { name: "Team B Completed", date: "Oct 31/2024", status: "In Progress" },
    { name: "Project Complete 3", date: "Jul 31/2024" },
  ];

  const aiInsights = [
    "Recommendation: Optimize resource allocation for Team B.",
    "Recommendation: Optimize resource allocation for Team A.",
    "Recommendation: Optimize resource allocation for Team C.",
  ];

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">Project insights and performance metrics</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Date Range:</span>
              <Select defaultValue="oct2024">
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="oct2024">Oct 1 - Oct 31, 2024</SelectItem>
                  <SelectItem value="sep2024">Sep 1 - Sep 30, 2024</SelectItem>
                  <SelectItem value="q3">Q3 2024</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Project Completion Rate */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Project Completion Rate</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[{ value: 75 }, { value: 25 }]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      startAngle={90}
                      endAngle={-270}
                      dataKey="value"
                    >
                      <Cell fill="#3B82F6" />
                      <Cell fill="#E5E7EB" />
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-blue-600">75%</span>
                  <span className="text-sm text-gray-600">Completed</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Team Productivity */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Team Productivity</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={teamProductivityData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="tasks" fill="#3B82F6" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <p className="text-xs text-center text-gray-600 mt-2">Tasks Completed</p>
            </CardContent>
          </Card>

          {/* Project Progress Over Weeks */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Project Progress Over Weeks</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={progressOverTimeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="week" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="progress" stroke="#8B5CF6" strokeWidth={2} fill="#8B5CF6" fillOpacity={0.2} />
                </LineChart>
              </ResponsiveContainer>
              <p className="text-xs text-center text-gray-600 mt-2">Weeks / Timeline</p>
            </CardContent>
          </Card>

          {/* Task Status Distribution */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Task Status Distribution</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <div className="relative w-48 h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={taskStatusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                    >
                      {taskStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="ml-6 space-y-2">
                {taskStatusData.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card className="border border-gray-200">
            <CardHeader>
              <CardTitle className="text-lg">Upcoming Deadlines</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingDeadlines.map((deadline, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{deadline.name}</p>
                      {deadline.status && (
                        <p className="text-xs text-gray-500">{deadline.status}</p>
                      )}
                    </div>
                    <span className="text-sm text-gray-600">{deadline.date}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="border border-gray-200 bg-gradient-to-br from-purple-50 to-blue-50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-purple-600" />
                <CardTitle className="text-lg">AI Insights</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {aiInsights.map((insight, i) => (
                  <div key={i} className="p-3 bg-white rounded-lg border border-purple-200">
                    <p className="text-sm text-gray-700">• {insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
