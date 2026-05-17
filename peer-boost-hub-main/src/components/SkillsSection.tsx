import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api";
import { useUser } from "@/contexts/UserContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Lightbulb, Users, Calendar } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "./ui/badge";
import { motion } from "framer-motion";

interface Skill {
  id: string;
  title: string;
  description: string;
  category: string;
  session_date: string | null;
  max_attendees: number;
  teacher_id: string;
  created_at: string;
  profiles: {
    full_name: string;
  };
  skill_bookings: Array<{
    id: string;
    learner_id: string;
    is_confirmed: boolean;
    profiles: {
      full_name: string;
    };
  }>;
}

const SkillsSection = () => {
  const { user, refetchProfile } = useUser();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [offerDialogOpen, setOfferDialogOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [sessionDate, setSessionDate] = useState("");
  const [maxAttendees, setMaxAttendees] = useState(20);
  const [submitting, setSubmitting] = useState(false);
  const [bookingSkillId, setBookingSkillId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleOpenOfferDialog = () => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please login to offer a skill" });
      navigate("/auth");
      return;
    }
    setOfferDialogOpen(true);
  };

  const fetchSkills = async () => {
    try {
      const data = await apiClient.getSkills();
      setSkills(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load skills",
      });
    }
    setLoading(false);
  };

  const handleOfferSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await apiClient.createSkill({
        title,
        description,
        category,
        max_attendees: maxAttendees,
        session_date: sessionDate || undefined,
      });
      toast({
        title: "Success",
        description: "Skill session created successfully",
      });
      fetchSkills();
      refetchProfile();
      setTitle("");
      setDescription("");
      setCategory("");
      setSessionDate("");
      setMaxAttendees(20);
      setOfferDialogOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to create session",
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookSkill = async (skillId: string) => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please login to book a session" });
      navigate("/auth");
      return;
    }
    try {
      await apiClient.bookSkill(skillId);
      toast({
        title: "Success",
        description: "Skill session booked successfully",
      });
      fetchSkills();
      refetchProfile();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Booking failed",
        description: error.message,
      });
    }
  };

  const handleConfirmAttendance = async (skillId: string, bookingId: string, isConfirmed: boolean) => {
    try {
      await apiClient.confirmBooking(skillId, bookingId, isConfirmed);
      toast({
        title: "Success",
        description: isConfirmed ? "Attendance confirmed" : "Confirmation removed",
      });
      fetchSkills();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Confirmation failed",
        description: error.message,
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading skills...</div>;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Skill Exchange</h2>
          <p className="text-muted-foreground">Teach what you know, learn what you don't</p>
        </div>
        <Button className="flex items-center space-x-2" onClick={handleOpenOfferDialog}>
          <Lightbulb className="h-4 w-4" />
          <span>Offer a Skill</span>
        </Button>
        <Dialog open={offerDialogOpen} onOpenChange={setOfferDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Offer a Skill Session</DialogTitle>
              <DialogDescription>Teach something and earn +15 points</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleOfferSkill} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="skill-title">Session Title</Label>
                <Input
                  id="skill-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Python for Beginners"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="skill-category">Category</Label>
                <Input
                  id="skill-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Programming, Music, Design"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="skill-description">Description</Label>
                <Textarea
                  id="skill-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will you teach?"
                  rows={4}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="session-date">Session Date (optional)</Label>
                <Input
                  id="session-date"
                  type="datetime-local"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-attendees">Max Attendees</Label>
                <Input
                  id="max-attendees"
                  type="number"
                  value={maxAttendees}
                  onChange={(e) => setMaxAttendees(parseInt(e.target.value))}
                  min={1}
                  max={100}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Creating..." : "Create Session & Earn +15 Points"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {skills.map((skill) => {
          const attendeeCount = skill.skill_bookings?.length || 0;
          const spotsLeft = skill.max_attendees - attendeeCount;

          return (
            <motion.div key={skill.id} variants={itemVariants}>
            <Card className="hover:shadow-elevated transition-all duration-300 h-full flex flex-col border-white/40 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-md">
              <CardHeader>
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Lightbulb className="h-6 w-6 text-accent" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{skill.title}</CardTitle>
                    <CardDescription className="text-sm">{skill.category}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground line-clamp-3">{skill.description}</p>

                <div className="space-y-2 text-xs text-muted-foreground">
                  {skill.session_date && (
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(skill.session_date).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center space-x-2">
                    <Users className="h-3 w-3" />
                    <span>
                      {attendeeCount} / {skill.max_attendees} booked
                    </span>
                  </div>
                  <div>Teacher: {skill.profiles?.full_name || "Unknown"}</div>
                </div>

                {skill.teacher_id !== user?.id ? (
                  <div className="pt-2">
                    {spotsLeft > 0 ? (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => handleBookSkill(skill.id)}
                      >
                        Book Session (+5 pts after attending)
                      </Button>
                    ) : (
                      <Badge variant="secondary" className="w-full justify-center">
                        Fully Booked
                      </Badge>
                    )}
                  </div>
                ) : (
                  <div className="pt-2">
                    <Badge variant="outline" className="w-full justify-center bg-accent/5">
                      Your Session
                    </Badge>
                  </div>
                )}

                {skill.teacher_id === user?.id && skill.skill_bookings.length > 0 && (
                  <div className="pt-2 border-t">
                    <h4 className="text-sm font-medium mb-2">Attendees:</h4>
                    <ul className="space-y-1">
                      {skill.skill_bookings.map((booking) => (
                        <li key={booking.id} className="text-xs text-muted-foreground flex items-center justify-between">
                          <span>{booking.profiles?.full_name || 'Unknown'}</span>
                          <div className="flex items-center space-x-2">
                            {booking.is_confirmed ? (
                              <Badge variant="default" className="text-xs">Confirmed</Badge>
                            ) : (
                              <>
                                <Badge variant="secondary" className="text-xs">Pending</Badge>
                                <Button size="sm" variant="outline" onClick={() => handleConfirmAttendance(skill.id, booking.id, true)}>
                                  Confirm
                                </Button>
                              </>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {skills.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <Lightbulb className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No skill sessions yet. Offer your skills!</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SkillsSection;
