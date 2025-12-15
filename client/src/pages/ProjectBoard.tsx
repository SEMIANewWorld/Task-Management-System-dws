import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { Calendar, Filter, ArrowUpDown } from "lucide-react";
import { Link, useParams } from "wouter";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import TaskDetailModal from "@/components/TaskDetailModal";
import { idToString, idsEqual } from "@/lib/utils-db";

const statusColumns = [
  { id: "not_started", label: "Not Started", color: "bg-blue-100", count: 5 },
  { id: "in_progress", label: "In Progress", color: "bg-gray-100", count: 3 },
  { id: "blocked", label: "Blocked", color: "bg-gray-100", count: 2 },
  { id: "completed", label: "Completed", color: "bg-blue-100", count: 8 },
];

export default function ProjectBoard() {
  const { id } = useParams<{ id: string }>();
  const projectId = id || "";
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  const { data: projectData } = trpc.projects.getById.useQuery({ id: projectId });
  const { data: tasks } = trpc.tasks.listByProject.useQuery({ projectId });
  const { data: users } = trpc.users.list.useQuery();
  
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  
  const updateTaskMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.listByProject.invalidate({ projectId });
    },
  });

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDrop = (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    updateTaskMutation.mutate({
      id: taskId,
      status: newStatus as any,
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const getUserInitials = (userId?: string | null) => {
    if (!userId) return "??";
    const foundUser = users?.find(u => idsEqual(u._id, userId));
    return foundUser?.name?.substring(0, 2).toUpperCase() || "??";
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge className="bg-red-100 text-red-700 hover:bg-red-200 text-xs">High</Badge>;
      case "medium":
        return <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-200 text-xs">Medium</Badge>;
      case "low":
        return <Badge className="bg-green-100 text-green-700 hover:bg-green-200 text-xs">Low</Badge>;
      default:
        return null;
    }
  };

  return (
    <AppLayout>
      <div className="p-8">
        {/* Project Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white">
                  {projectData?.name.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{projectData?.name}</h1>
                <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                  <span>Owner: <span className="font-medium">Sarah Chen</span></span>
                  <span className="flex items-center gap-1">
                    Collaborators:
                    <div className="flex -space-x-1 ml-1">
                      <Avatar className="h-5 w-5 border border-white">
                        <AvatarFallback className="bg-gradient-to-br from-purple-400 to-purple-600 text-white text-[10px]">
                          JD
                        </AvatarFallback>
                      </Avatar>
                      <Avatar className="h-5 w-5 border border-white">
                        <AvatarFallback className="bg-gradient-to-br from-orange-400 to-orange-600 text-white text-[10px]">
                          MK
                        </AvatarFallback>
                      </Avatar>
                      <Avatar className="h-5 w-5 border border-white">
                        <AvatarFallback className="bg-gradient-to-br from-green-400 to-green-600 text-white text-[10px]">
                          TL
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="h-4 w-4" />
                Oct 1 - Dec 31
              </span>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                Filter
              </Button>
              <Button variant="outline" className="gap-2">
                <ArrowUpDown className="h-4 w-4" />
                Sort
              </Button>
            </div>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {statusColumns.map((column) => {
            const columnTasks = tasks?.filter(t => t.status === column.id) || [];
            return (
              <div
                key={column.id}
                className="flex flex-col"
                onDrop={(e) => handleDrop(e, column.id)}
                onDragOver={handleDragOver}
              >
                {/* Column Header */}
                <div className={`${column.color} rounded-t-xl px-4 py-3 border border-gray-200`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-900">{column.label}</h3>
                    <Badge variant="secondary" className="bg-white text-gray-700">
                      {columnTasks.length}
                    </Badge>
                  </div>
                </div>

                {/* Column Content */}
                <div className="flex-1 bg-gray-50 rounded-b-xl p-4 space-y-3 min-h-[600px] border-x border-b border-gray-200">
                  {columnTasks.map((task) => (
                    <Card
                      key={idToString(task._id)}
                      draggable
                      onDragStart={(e) => handleDragStart(e, idToString(task._id))}
                      onClick={() => setSelectedTaskId(idToString(task._id))}
                      className="bg-white hover:shadow-md cursor-move transition-all border border-gray-200"
                    >
                      <CardContent className="p-4">
                        <h4 className="text-sm font-medium text-gray-900 mb-3 line-clamp-2">
                          {task.title}
                        </h4>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Avatar className="h-7 w-7">
                              <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
                                {getUserInitials(task.assigneeId ? idToString(task.assigneeId) : null)}
                              </AvatarFallback>
                            </Avatar>
                            {task.priority === "high" && (
                              <span className="flex items-center gap-1 text-xs text-red-600">
                                <Calendar className="h-3 w-3" />
                                {new Date(task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            )}
                          </div>
                          {getPriorityBadge(task.priority)}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {columnTasks.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm">
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Task Detail Modal */}
      {selectedTaskId && (
        <TaskDetailModal
          taskId={selectedTaskId}
          onClose={() => setSelectedTaskId(null)}
        />
      )}
    </AppLayout>
  );
}
