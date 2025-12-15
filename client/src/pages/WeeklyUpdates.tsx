import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { MessageCircle } from "lucide-react";
import { useState } from "react";
import { useParams } from "wouter";
import AppLayout from "@/components/AppLayout";
import { toast } from "sonner";
import { idToString, idsEqual } from "@/lib/utils-db";

export default function WeeklyUpdates() {
  const { id } = useParams<{ id: string }>();
  const projectId = id || "";
  const { user } = useAuth();
  const utils = trpc.useUtils();

  const { data: updates, isLoading } = trpc.weeklyUpdates.listByProject.useQuery({ projectId });
  const { data: users } = trpc.users.list.useQuery();

  const [achievements, setAchievements] = useState("");
  const [goals, setGoals] = useState("");

  const createUpdateMutation = trpc.weeklyUpdates.create.useMutation({
    onSuccess: () => {
      utils.weeklyUpdates.listByProject.invalidate({ projectId });
      setAchievements("");
      setGoals("");
      toast.success("Weekly update posted");
    },
  });

  const handleSubmit = () => {
    if (!achievements.trim() || !goals.trim()) {
      toast.error("Please fill in both achievements and goals");
      return;
    }
    const now = new Date();
    const weekNumber = Math.ceil(
      (now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / (7 * 24 * 60 * 60 * 1000)
    );
    createUpdateMutation.mutate({
      projectId,
      weekNumber,
      year: now.getFullYear(),
      achievements,
      goals,
    });
  };

  const getUserName = (userId: string) => {
    return users?.find(u => idsEqual(u._id, userId))?.name || "Unknown";
  };

  const getUserInitials = (userId: string) => {
    const name = getUserName(userId);
    return name.substring(0, 2).toUpperCase();
  };

  const getWeekLabel = (weekNumber: number, year: number) => {
    return `Week ${weekNumber}, Oct 16-22`;
  };

  return (
    <AppLayout>
      <div className="p-8 max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Weekly Updates</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* New Update Form */}
            <Card className="border-2 border-blue-500">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4">Post This Week's Update</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Achievements This Week
                    </label>
                    <Textarea
                      value={achievements}
                      onChange={(e) => setAchievements(e.target.value)}
                      placeholder="• Completed digital assets&#10;• Launched campaign&#10;• Progress on tasks"
                      className="min-h-[100px]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Goals for Next Week
                    </label>
                    <Textarea
                      value={goals}
                      onChange={(e) => setGoals(e.target.value)}
                      placeholder="• Develop features&#10;• Complete testing&#10;• Launch beta"
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      onClick={handleSubmit}
                      disabled={createUpdateMutation.isPending}
                      className="bg-blue-500 hover:bg-blue-600 text-white"
                    >
                      {createUpdateMutation.isPending ? "Posting..." : "Post Update"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Updates Timeline */}
            <div className="relative">
              {/* Vertical Line */}
              <div className="absolute left-3 top-0 bottom-0 w-0.5 bg-blue-300"></div>

              <div className="space-y-8">
                {updates?.map((update) => (
                  <div key={idToString(update._id)} className="relative pl-12">
                    {/* Timeline Dot */}
                    <div className="absolute left-0 top-0 w-6 h-6 bg-blue-500 rounded-full border-4 border-white"></div>

                    {/* Update Card */}
                    <Card className="border border-gray-200">
                      <CardContent className="p-6">
                        <h3 className="font-semibold text-lg mb-4">
                          {getWeekLabel(update.weekNumber, update.year)}
                        </h3>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                          <div>
                            <h4 className="text-sm font-semibold text-blue-600 mb-2">
                              Achievements This Week
                            </h4>
                            <ul className="text-sm text-gray-700 space-y-1">
                              {update.achievements.split('\n').filter(Boolean).map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="text-sm font-semibold text-blue-600 mb-2">
                              Goals for Next Week
                            </h4>
                            <ul className="text-sm text-gray-700 space-y-1">
                              {update.goals.split('\n').filter(Boolean).map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className="bg-gradient-to-br from-blue-400 to-blue-600 text-white text-xs">
                                {getUserInitials(idToString(update.userId))}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-sm font-medium">{getUserName(idToString(update.userId))}</p>
                              <p className="text-xs text-gray-500">
                                Today, 10:30 AM
                              </p>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" className="text-blue-600">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            View Comments (3)
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>

            {updates?.length === 0 && !isLoading && (
              <div className="text-center py-12 text-gray-500">
                <p className="text-lg mb-2">No weekly updates yet</p>
                <p className="text-sm">Be the first to post an update</p>
              </div>
            )}
          </div>

          {/* AI Summary Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8 border border-gray-200 bg-gradient-to-br from-blue-50 to-purple-50">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <div className="h-8 w-8 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                    <span className="text-white text-sm font-bold">AI</span>
                  </div>
                  <h3 className="font-semibold text-gray-900">
                    AI-Generated Weekly Summary & Insights
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-white rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-700">Overall progress steady, focus shifted to user testing.</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-700">Usual progress steady development and to revents to taraen:ap user testing.</p>
                  </div>
                  <div className="p-4 bg-white rounded-lg border border-blue-200">
                    <p className="text-sm text-gray-700">AI-Generated weekly progress and analys ic uner potien formi entures the ummxilut erand-org development.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
