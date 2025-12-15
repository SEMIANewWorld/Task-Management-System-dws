import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Search, Plus, Filter, Grid, List } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/AppLayout";
import NewProjectModal from "@/components/NewProjectModal";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function Projects() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  
  const { data: projects, isLoading } = trpc.projects.list.useQuery();
  const { data: users } = trpc.users.list.useQuery();

  const filteredProjects = projects?.filter(project => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500 hover:bg-green-600 text-white">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">In Progress</Badge>;
      case "on_hold":
        return <Badge className="bg-red-500 hover:bg-red-600 text-white">On Hold</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600 text-white">Not Started</Badge>;
    }
  };

  const getUserInitials = (userId: string) => {
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name?.substring(0, 2).toUpperCase() || "??";
  };

  const getUserName = (userId: string) => {
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name || "Unknown";
  };

  const calculateProgress = (project: any) => {
    if (project.status === "completed") return 100;
    if (project.status === "in_progress") return 50;
    if (project.status === "on_hold") return 75;
    return 10;
  };

  const getProgressColor = (progress: number) => {
    if (progress === 100) return "bg-green-500";
    if (progress >= 50) return "bg-blue-500";
    return "bg-blue-300";
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-lg text-gray-600">Loading projects...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Projects</h1>
          <p className="text-gray-600">Manage and track all your projects</p>
        </div>

        {/* Filters and Actions */}
        <div className="mb-8 flex flex-wrap items-center gap-4">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base border-gray-300 rounded-lg"
            />
          </div>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48 h-12">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="not_started">Not Started</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex gap-2 border border-gray-300 rounded-lg p-1">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
              className="h-10"
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
              className="h-10"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>

          {(user?.role === "admin" || user?.role === "manager") && (
            <Button 
              className="bg-blue-500 hover:bg-blue-600 text-white h-12 px-6"
              onClick={() => setShowNewProjectModal(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              New Project
            </Button>
          )}
        </div>

        {/* Projects Grid/List */}
        {viewMode === "grid" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProjects?.map((project) => {
              const progress = calculateProgress(project);
              return (
                <Link key={idToString(project._id)} href={`/projects/${idToString(project._id)}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-gray-200 h-full">
                    <CardContent className="p-6">
                      <div className="mb-4">
                        <h3 className="text-lg font-semibold text-blue-600 mb-2 line-clamp-2">
                          {project.name}
                        </h3>
                        {getStatusBadge(project.status)}
                      </div>

                      {project.description && (
                        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{project.description}</p>
                      )}

                      <div className="mb-4">
                        <div className="flex justify-between text-sm text-gray-600 mb-2">
                          <span className="font-medium">{progress}% Complete</span>
                          <span>Due: {new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div
                            className={`${getProgressColor(progress)} h-2.5 rounded-full transition-all`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <Avatar className="h-8 w-8 border-2 border-white">
                          <AvatarFallback className="bg-gradient-to-br from-purple-400 to-purple-600 text-white text-xs">
                            {getUserInitials(idToString(project.ownerId))}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProjects?.map((project) => {
              const progress = calculateProgress(project);
              return (
                <Link key={idToString(project._id)} href={`/projects/${idToString(project._id)}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="text-lg font-semibold text-blue-600">
                              {project.name}
                            </h3>
                            {getStatusBadge(project.status)}
                          </div>
                          {project.description && (
                            <p className="text-sm text-gray-600 mb-3 max-w-2xl">{project.description}</p>
                          )}
                          <div className="flex items-center gap-6 text-sm text-gray-600">
                            <span>Owner: {getUserName(idToString(project.ownerId))}</span>
                            <span>Start: {new Date(project.assignDate).toLocaleDateString()}</span>
                            <span>Due: {new Date(project.dueDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="w-48">
                          <div className="text-sm text-gray-600 mb-2 text-right">{progress}% Complete</div>
                          <div className="w-full bg-gray-200 rounded-full h-2.5">
                            <div
                              className={`${getProgressColor(progress)} h-2.5 rounded-full transition-all`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        )}

        {filteredProjects?.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg mb-4">No projects found</p>
            {(user?.role === "admin" || user?.role === "manager") && (
              <Button 
                className="bg-blue-500 hover:bg-blue-600 text-white"
                onClick={() => setShowNewProjectModal(true)}
              >
                Create Your First Project
              </Button>
            )}
          </div>
        )}
      </div>

      <NewProjectModal open={showNewProjectModal} onOpenChange={setShowNewProjectModal} />
    </AppLayout>
  );
}
