import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Search, Filter, Calendar, User, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/AppLayout";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function Tasks() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string>("all");
  
  const { data: tasks, isLoading } = trpc.tasks.listAll.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: users } = trpc.users.list.useQuery();

  const filteredTasks = tasks?.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         task.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || task.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
    const matchesAssignee = assigneeFilter === "all" || task.assigneeId?.toString() === assigneeFilter;
    return matchesSearch && matchesStatus && matchesPriority && matchesAssignee;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500 text-white">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500 text-white">In Progress</Badge>;
      case "blocked":
        return <Badge className="bg-red-500 text-white">Blocked</Badge>;
      default:
        return <Badge className="bg-gray-500 text-white">Not Started</Badge>;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return (
          <Badge variant="outline" className="border-red-500 text-red-600">
            <ArrowUp className="h-3 w-3 mr-1" />
            High
          </Badge>
        );
      case "medium":
        return (
          <Badge variant="outline" className="border-yellow-500 text-yellow-600">
            <Minus className="h-3 w-3 mr-1" />
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge variant="outline" className="border-green-500 text-green-600">
            <ArrowDown className="h-3 w-3 mr-1" />
            Low
          </Badge>
        );
      default:
        return null;
    }
  };

  const getUserInitials = (userId: string | null) => {
    if (!userId) return "??";
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name?.substring(0, 2).toUpperCase() || "??";
  };

  const getUserName = (userId: string | null) => {
    if (!userId) return "Unassigned";
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name || "Unknown";
  };

  const getProjectName = (projectId: string) => {
    const project = projects?.find(p => idsEqual(p._id, projectId));
    return project?.name || "Unknown Project";
  };

  const isOverdue = (dueDate: Date) => {
    return new Date(dueDate) < new Date();
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-lg text-gray-600">Loading tasks...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">All Tasks</h1>
          <p className="text-gray-600">View and manage tasks across all projects</p>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base border-gray-300 rounded-lg"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 h-12">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="blocked">Blocked</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>

          <Select value={priorityFilter} onValueChange={setPriorityFilter}>
            <SelectTrigger className="w-48 h-12">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>

          <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
            <SelectTrigger className="w-48 h-12">
              <User className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Assignee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignees</SelectItem>
              {users?.map(u => (
                <SelectItem key={idToString(u._id)} value={idToString(u._id)}>{u.name || u.email}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Tasks List */}
        <div className="space-y-4">
          {filteredTasks?.map((task) => {
            const overdue = task.status !== "completed" && isOverdue(task.dueDate);
            return (
              <Card key={idToString(task._id)} className="hover:shadow-lg transition-shadow border border-gray-200">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {task.title}
                        </h3>
                        {getStatusBadge(task.status)}
                        {getPriorityBadge(task.priority)}
                        {overdue && (
                          <Badge className="bg-red-100 text-red-700 border-red-300">
                            Overdue
                          </Badge>
                        )}
                      </div>

                      {task.description && (
                        <p className="text-sm text-gray-600 mb-3 max-w-3xl line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="flex items-center gap-6 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">Project:</span>
                          <Link href={`/projects/${idToString(task.projectId)}`}>
                            <span className="text-blue-600 hover:underline">{getProjectName(idToString(task.projectId))}</span>
                          </Link>
                        </div>
                        <div className="flex items-center gap-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-gradient-to-br from-purple-400 to-blue-600 text-white text-xs">
                              {getUserInitials(task.assigneeId ? idToString(task.assigneeId) : null)}
                            </AvatarFallback>
                          </Avatar>
                          <span>{getUserName(task.assigneeId ? idToString(task.assigneeId) : null)}</span>
                        </div>
                      </div>
                    </div>

                    <Link href={`/projects/${idToString(task.projectId)}`}>
                      <Button variant="outline" size="sm">
                        View Project
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredTasks?.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No tasks found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
