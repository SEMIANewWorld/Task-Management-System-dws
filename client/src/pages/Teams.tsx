import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { trpc } from "@/lib/trpc";
import { Search, Mail, Calendar, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function Teams() {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  
  const { data: users, isLoading } = trpc.users.list.useQuery();
  const { data: projects } = trpc.projects.list.useQuery();
  const { data: tasks } = trpc.tasks.listAll.useQuery();

  const filteredUsers = users?.filter(u =>
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getUserInitials = (name: string | null, email: string | null) => {
    if (name) return name.substring(0, 2).toUpperCase();
    if (email) return email.substring(0, 2).toUpperCase();
    return "??";
  };

  const getUserProjects = (userId: string) => {
    return projects?.filter(p => idsEqual(p.ownerId, userId)) || [];
  };

  const getUserTasks = (userId: string) => {
    return tasks?.filter(t => idsEqual(t.assigneeId, userId)) || [];
  };

  const getCompletedTasks = (userId: string) => {
    return tasks?.filter(t => idsEqual(t.assigneeId, userId) && t.status === "completed").length || 0;
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "admin":
        return <Badge className="bg-purple-500 text-white">Admin</Badge>;
      case "manager":
        return <Badge className="bg-blue-500 text-white">Manager</Badge>;
      default:
        return <Badge className="bg-gray-500 text-white">Team Member</Badge>;
    }
  };

  const getAvatarColor = (index: number) => {
    const colors = [
      "from-purple-400 to-purple-600",
      "from-blue-400 to-blue-600",
      "from-green-400 to-green-600",
      "from-orange-400 to-orange-600",
      "from-pink-400 to-pink-600",
      "from-indigo-400 to-indigo-600",
    ];
    return colors[index % colors.length];
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-lg text-gray-600">Loading team members...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Team Members</h1>
          <p className="text-gray-600">View and manage your team</p>
        </div>

        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              placeholder="Search team members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base border-gray-300 rounded-lg"
            />
          </div>
        </div>

        {/* Team Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-blue-600 mb-2">{users?.length || 0}</div>
              <div className="text-sm text-gray-600">Total Members</div>
            </CardContent>
          </Card>
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-purple-600 mb-2">
                {users?.filter(u => u.role === "admin").length || 0}
              </div>
              <div className="text-sm text-gray-600">Admins</div>
            </CardContent>
          </Card>
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-green-600 mb-2">
                {users?.filter(u => u.role === "manager").length || 0}
              </div>
              <div className="text-sm text-gray-600">Managers</div>
            </CardContent>
          </Card>
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {projects?.length || 0}
              </div>
              <div className="text-sm text-gray-600">Active Projects</div>
            </CardContent>
          </Card>
        </div>

        {/* Team Members Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredUsers?.map((member, index) => {
            const memberId = idToString(member._id);
            const userProjects = getUserProjects(memberId);
            const userTasks = getUserTasks(memberId);
            const completedTasks = getCompletedTasks(memberId);

            return (
              <Card key={memberId} className="hover:shadow-lg transition-shadow border border-gray-200">
                <CardHeader className="pb-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarFallback className={`bg-gradient-to-br ${getAvatarColor(index)} text-white text-xl font-semibold`}>
                        {getUserInitials(member.name, member.email)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{member.name || "Unknown"}</CardTitle>
                      {getRoleBadge(member.role)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    <span className="truncate">{member.email || "No email"}</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>Joined {new Date(member.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="pt-4 border-t border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Projects Owned</span>
                      <span className="text-sm font-semibold text-gray-900">{userProjects.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Tasks Assigned</span>
                      <span className="text-sm font-semibold text-gray-900">{userTasks.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        Completed
                      </span>
                      <span className="text-sm font-semibold text-green-600">{completedTasks}</span>
                    </div>
                  </div>

                  {userTasks.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <div className="text-xs text-gray-500 mb-2">Completion Rate</div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-500 h-2 rounded-full transition-all"
                          style={{ width: `${(completedTasks / userTasks.length) * 100}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-600 mt-1 text-right">
                        {Math.round((completedTasks / userTasks.length) * 100)}%
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredUsers?.length === 0 && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg">No team members found</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
