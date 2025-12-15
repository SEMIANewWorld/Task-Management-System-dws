import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { idToString, idsEqual } from "@/lib/utils-db";
import { Search, Plus } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import AppLayout from "@/components/AppLayout";
import NewProjectModal from "@/components/NewProjectModal";

export default function Dashboard() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  
  const { data: projects, isLoading } = trpc.projects.list.useQuery();
  const { data: users } = trpc.users.list.useQuery();

  const filteredProjects = projects?.filter(project =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500 hover:bg-green-600 text-white">Completed</Badge>;
      case "in_progress":
        return <Badge className="bg-blue-500 hover:bg-blue-600 text-white">In Progress</Badge>;
      case "on_hold":
        return <Badge className="bg-red-500 hover:bg-red-600 text-white">Overdue</Badge>;
      default:
        return <Badge className="bg-gray-500 hover:bg-gray-600 text-white">Not Started</Badge>;
    }
  };

  const getUserInitials = (userId: string) => {
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name?.substring(0, 2).toUpperCase() || "??";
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
        {/* Search and Actions */}
        <div className="mb-8 flex items-center gap-4">
          <div className="relative flex-1 max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search projects, tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base border-gray-300 rounded-full"
            />
          </div>
          {(user?.role === "admin" || user?.role === "manager") && (
            <Button 
              className="bg-blue-500 hover:bg-blue-600 text-white h-12 px-6 rounded-full"
              onClick={() => setShowNewProjectModal(true)}
            >
              <Plus className="h-5 w-5 mr-2" />
              New Project
            </Button>
          )}
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProjects?.map((project) => {
            const progress = calculateProgress(project);
            const projectId = idToString(project._id);
            const ownerId = idToString(project.ownerId);
            
            return (
              <Link key={projectId} href={`/projects/${projectId}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer border border-gray-200">
                  <CardContent className="p-6">
                    {/* Project Title and Status */}
                    <div className="mb-4">
                      <h3 className="text-lg font-semibold text-blue-600 mb-2 line-clamp-1">
                        {project.name}
                      </h3>
                      {getStatusBadge(project.status)}
                    </div>

                    {/* Progress Bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span className="font-medium">{progress}% Complete</span>
                        <span>Due: {new Date(project.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className={`${getProgressColor(progress)} h-2.5 rounded-full transition-all`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Team Avatars */}
                    <div className="flex items-center gap-1">
                      <Avatar className="h-8 w-8 border-2 border-white">
                        <AvatarFallback className="bg-gradient-to-br from-purple-400 to-purple-600 text-white text-xs">
                          {getUserInitials(ownerId)}
                        </AvatarFallback>
                      </Avatar>
                      <Avatar className="h-8 w-8 border-2 border-white -ml-2">
                        <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
                          {getUserInitials(ownerId)}
                        </AvatarFallback>
                      </Avatar>
                      <Avatar className="h-8 w-8 border-2 border-white -ml-2">
                        <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white text-xs">
                          {getUserInitials(ownerId)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="h-8 w-8 rounded-full bg-gray-200 border-2 border-white -ml-2 flex items-center justify-center">
                        <span className="text-xs font-medium text-gray-600">+2</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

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
