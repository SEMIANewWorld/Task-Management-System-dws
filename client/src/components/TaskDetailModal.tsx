import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { Calendar, X, Plus, ArrowUp, Edit } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { idToString } from "@/lib/utils-db";

interface TaskDetailModalProps {
  taskId: string;
  onClose: () => void;
}

export default function TaskDetailModal({ taskId, onClose }: TaskDetailModalProps) {
  const utils = trpc.useUtils();
  const { data: taskData } = trpc.tasks.getById.useQuery({ id: taskId });
  const { data: users } = trpc.users.list.useQuery();
  const { data: comments } = trpc.comments.listByTask.useQuery({ taskId });

  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assigneeId, setAssigneeId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState("");
  const [newComment, setNewComment] = useState("");

  useEffect(() => {
    if (taskData) {
      setTitle(taskData.task.title);
      setDescription(taskData.task.description || "");
      setStatus(taskData.task.status);
      setPriority(taskData.task.priority);
      setAssigneeId(taskData.task.assigneeId ? idToString(taskData.task.assigneeId) : null);
      setDueDate(new Date(taskData.task.dueDate).toISOString().split('T')[0]);
    }
  }, [taskData]);

  const updateTaskMutation = trpc.tasks.update.useMutation({
    onSuccess: () => {
      utils.tasks.getById.invalidate({ id: taskId });
      toast.success("Task updated successfully");
      setIsEditing(false);
    },
  });

  const addCommentMutation = trpc.comments.create.useMutation({
    onSuccess: () => {
      utils.comments.listByTask.invalidate({ taskId });
      setNewComment("");
      toast.success("Comment added");
    },
  });

  const handleSave = () => {
    updateTaskMutation.mutate({
      id: taskId,
      title,
      description,
      status: status as any,
      priority: priority as any,
      assigneeId: assigneeId ?? undefined,
      dueDate: new Date(dueDate),
    });
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    addCommentMutation.mutate({
      taskId,
      content: newComment,
    });
  };

  const getUserName = (userId?: string | null) => {
    if (!userId) return "Unassigned";
    const foundUser = users?.find(u => idToString(u._id) === userId);
    return foundUser?.name || "Unknown";
  };

  const getUserInitials = (userId?: string | null) => {
    if (!userId) return "??";
    const name = getUserName(userId);
    return name.substring(0, 2).toUpperCase();
  };

  if (!taskData) return null;

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            {isEditing ? (
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="text-xl font-semibold"
              />
            ) : (
              <DialogTitle className="text-2xl">{taskData.task.title}</DialogTitle>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsEditing(!isEditing)}
              className="text-blue-600"
            >
              <Edit className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Status and Priority */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus} disabled={!isEditing}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="not_started">Not Started</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="blocked">Blocked</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Priority</Label>
              <Select value={priority} onValueChange={setPriority} disabled={!isEditing}>
                <SelectTrigger className="mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">
                    <div className="flex items-center gap-2">
                      <ArrowUp className="h-4 w-4 text-red-600" />
                      High
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div>
            <Label>Description</Label>
            {isEditing ? (
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-2 min-h-[120px]"
                placeholder="Comprehensive task description goes here..."
              />
            ) : (
              <div className="mt-2 p-4 bg-gray-50 rounded-lg text-sm text-gray-700">
                {description || "No description provided"}
              </div>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Assigned Date</Label>
              <div className="mt-2 flex items-center gap-2 p-3 border rounded-lg bg-gray-50">
                <Calendar className="h-4 w-4 text-gray-500" />
                <span className="text-sm">{new Date(taskData.task.assignDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
            <div>
              <Label>Due Date</Label>
              {isEditing ? (
                <Input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-2"
                />
              ) : (
                <div className="mt-2 flex items-center gap-2 p-3 border rounded-lg bg-gray-50">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{new Date(taskData.task.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                </div>
              )}
            </div>
          </div>

          {/* Task Owner */}
          <div>
            <Label>Task Owner</Label>
            <div className="mt-2 flex items-center gap-3 p-3 border rounded-lg bg-gray-50">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white">
                  {getUserInitials(idToString(taskData.task.ownerId))}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">{getUserName(idToString(taskData.task.ownerId))}</p>
                <p className="text-xs text-gray-500">Project Lead</p>
              </div>
            </div>
          </div>

          {/* Assignee */}
          <div>
            <Label>Assignee</Label>
            {isEditing ? (
              <Select value={assigneeId || ""} onValueChange={(v) => setAssigneeId(v)}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Search team members..." />
                </SelectTrigger>
                <SelectContent>
                  {users?.map(user => (
                    <SelectItem key={idToString(user._id)} value={idToString(user._id)}>
                      {user.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="mt-2 flex items-center gap-3 p-3 border rounded-lg bg-blue-50">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-gradient-to-br from-purple-400 to-purple-600 text-white">
                    {getUserInitials(assigneeId)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex items-center justify-between flex-1">
                  <p className="font-medium text-sm">{getUserName(assigneeId)}</p>
                  {isEditing && <X className="h-4 w-4 text-gray-400 cursor-pointer" />}
                </div>
              </div>
            )}
          </div>

          {/* Collaborators */}
          <div>
            <Label>Collaborators</Label>
            <div className="mt-2 flex items-center gap-2 flex-wrap">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={`bg-gradient-to-br ${
                      i % 3 === 0 ? 'from-purple-400 to-purple-600' :
                      i % 3 === 1 ? 'from-orange-400 to-orange-600' :
                      'from-green-400 to-green-600'
                    } text-white`}>
                      U{i}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -top-1 -right-1 h-5 w-5 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-[10px]">✓</span>
                  </div>
                </div>
              ))}
              <Button variant="outline" size="icon" className="h-10 w-10 rounded-full">
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Tabs for Comments, Attachments, Activity */}
          <Tabs defaultValue="comments" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="comments">Comments</TabsTrigger>
              <TabsTrigger value="attachments">Attachments</TabsTrigger>
              <TabsTrigger value="activity">Activity Log</TabsTrigger>
            </TabsList>
            <TabsContent value="comments" className="space-y-4">
              {/* Comments List */}
              <div className="space-y-3 max-h-60 overflow-y-auto">
                {comments?.map((comment) => (
                  <div key={idToString(comment._id)} className="flex gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
                        {getUserInitials(idToString(comment.userId))}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{getUserName(idToString(comment.userId))}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(comment.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mt-1">{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              {/* Add Comment */}
              <div className="flex gap-2">
                <Input
                  placeholder="Add a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                />
                <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                  Send
                </Button>
              </div>
            </TabsContent>
            <TabsContent value="attachments">
              <div className="text-center py-8 text-gray-500">
                No attachments yet
              </div>
            </TabsContent>
            <TabsContent value="activity">
              <div className="text-center py-8 text-gray-500">
                Activity log coming soon
              </div>
            </TabsContent>
          </Tabs>

          {/* Action Buttons */}
          {isEditing && (
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
                Save Changes
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
