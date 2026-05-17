import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingUp, Award } from "lucide-react";
import Navigation from "@/components/Navigation";

interface Badge {
  name: string;
  description: string;
  icon: string;
  points_required: number;
}

interface PointsLog {
  id: string;
  points: number;
  action: string;
  created_at: string;
}

const Profile = () => {
  const { user, loading: userLoading, refetchProfile } = useUser();
  const [badges, setBadges] = useState<Badge[]>([]);
  const [pointsLog, setPointsLog] = useState<PointsLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    const token = apiClient.getToken();
    if (!token) return;

    try {
      const userId = apiClient.getCurrentUserId();
      if (!userId) return;

      const [badgesRes, pointsRes] = await Promise.all([
        apiClient.getBadges(),
        apiClient.getPointsLog(userId),
      ]);

      setBadges(badgesRes);
      setPointsLog(pointsRes);
    } catch (error) {
      console.error("Failed to fetch profile data", error);
    }

    setLoading(false);
  };

  const getEarnedBadges = () => {
    if (!user) return [];
    return badges.filter((badge) => user.total_points >= badge.points_required);
  };

  const getNextBadge = () => {
    if (!user) return null;
    return badges.find((badge) => user.total_points < badge.points_required);
  };

  const earnedBadges = getEarnedBadges();
  const nextBadge = getNextBadge();
  const initials = user?.full_name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase() || "??";

  if (loading || userLoading) {
    return <div className="text-center py-8">Loading profile...</div>;
  }

  return (
    <div 
      className="min-h-screen bg-background relative"
      style={{
        backgroundImage: "url('/campus-collab-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="absolute inset-0 bg-background/40 dark:bg-background/60 z-[-1] pointer-events-none"></div>
      <Navigation />
      
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <Card className="lg:col-span-1">
            <CardHeader className="text-center">
              <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-primary">
                <AvatarFallback className="text-2xl bg-gradient-to-br from-primary to-accent text-white">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="text-2xl">{user?.full_name}</CardTitle>
              <CardDescription>Campus Collaborator</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center p-6 bg-gradient-to-br from-accent/10 to-success/10 rounded-lg border border-accent/20">
                <Trophy className="h-12 w-12 mx-auto mb-2 text-accent" />
                <div className="text-4xl font-bold text-foreground">{user?.total_points}</div>
                <div className="text-sm text-muted-foreground">Total Points</div>
              </div>
            </CardContent>
          </Card>

          {/* Badges & Progress */}
          <div className="lg:col-span-2 space-y-6">
            {/* Earned Badges */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Award className="h-5 w-5" />
                  <span>Your Badges</span>
                </CardTitle>
                <CardDescription>Achievements unlocked through participation</CardDescription>
              </CardHeader>
              <CardContent>
                {earnedBadges.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {earnedBadges.map((badge) => (
                      <div
                        key={badge.name}
                        className="p-4 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg border border-primary/20 text-center"
                      >
                        <div className="text-4xl mb-2">{badge.icon}</div>
                        <div className="font-semibold">{badge.name}</div>
                        <div className="text-xs text-muted-foreground mt-1">{badge.description}</div>
                        <Badge variant="secondary" className="mt-2">
                          {badge.points_required} pts
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>No badges earned yet. Keep participating!</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Next Badge */}
            {nextBadge && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Next Milestone</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-4 p-4 bg-secondary/30 rounded-lg">
                    <div className="text-5xl">{nextBadge.icon}</div>
                    <div className="flex-1">
                      <div className="font-semibold text-lg">{nextBadge.name}</div>
                      <div className="text-sm text-muted-foreground mb-2">{nextBadge.description}</div>
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 bg-secondary rounded-full h-2">
                          <div
                            className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all"
                            style={{
                              width: `${((user?.total_points || 0) / nextBadge.points_required) * 100}%`,
                            }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {user?.total_points} / {nextBadge.points_required}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Your latest contributions</CardDescription>
              </CardHeader>
              <CardContent>
                {pointsLog.length > 0 ? (
                  <div className="space-y-3">
                    {pointsLog.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                        <div className="flex-1">
                          <div className="text-sm font-medium">
                            {log.action.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {new Date(log.created_at).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge className="bg-success text-success-foreground">+{log.points} pts</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground">
                    No activity yet. Start contributing!
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
