import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { MessageCircleQuestion, MessageSquare, CheckCircle } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Badge } from "./ui/badge";

interface Doubt {
  id: string;
  title: string;
  description: string;
  subject: string;
  is_resolved: boolean;
  asker_id: string;
  created_at: string;
  profiles: {
    full_name: string;
  };
  doubt_responses: Array<{
    id: string;
    response: string;
    is_verified: boolean;
    responder_id: string;
    profiles: {
      full_name: string;
    };
  }>;
}

const DoubtsSection = () => {
  const [doubts, setDoubts] = useState<Doubt[]>([]);
  const [loading, setLoading] = useState(true);
  const [askDialogOpen, setAskDialogOpen] = useState(false);
  const [answerDialogOpen, setAnswerDialogOpen] = useState(false);
  const [selectedDoubt, setSelectedDoubt] = useState<Doubt | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDoubts();
  }, []);

  const fetchDoubts = async () => {
    try {
      const data = await apiClient.getDoubts();
      setDoubts(data || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load doubts",
      });
    }
    setLoading(false);
  };

  const handleAskDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      // Assuming user ID is stored in token or context, here simplified
      const userId = "current-user-id"; // TODO: Replace with actual user ID from auth context or token

      if (!userId) throw new Error("Not authenticated");

      await apiClient.createDoubt({
        asker_id: userId,
        title,
        description,
        subject,
      });

      toast({
        title: "Doubt posted!",
        description: "Wait for peers to help you",
      });

      setAskDialogOpen(false);
      setTitle("");
      setDescription("");
      setSubject("");
      fetchDoubts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to post",
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAnswerDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoubt) return;

    setSubmitting(true);

    try {
      // Assuming user ID is stored in token or context, here simplified
      const userId = "current-user-id"; // TODO: Replace with actual user ID from auth context or token

      if (!userId) throw new Error("Not authenticated");

      await apiClient.createDoubtResponse({
        doubt_id: selectedDoubt.id,
        responder_id: userId,
        response: answer,
      });

      toast({
        title: "Answer posted!",
        description: "Once verified, you'll earn +7 points",
      });

      setAnswerDialogOpen(false);
      setAnswer("");
      setSelectedDoubt(null);
      fetchDoubts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Failed to post answer",
        description: error.message,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyAnswer = async (responseId: string, doubtId: string, responderId: string) => {
    try {
      // Assuming user ID is stored in token or context, here simplified
      const userId = "current-user-id"; // TODO: Replace with actual user ID from auth context or token

      if (!userId) throw new Error("Not authenticated");

      await apiClient.updateDoubtResponse(responseId, { is_verified: true });

      await apiClient.updateDoubt(doubtId, { is_resolved: true });

      await apiClient.createPointsLog({
        user_id: responderId,
        points: 7,
        action: "helped_with_doubt",
      });

      toast({
        title: "Answer verified! 🎉",
        description: "Helper earned +7 points",
      });

      fetchDoubts();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Verification failed",
        description: error.message,
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading doubts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold">Academic Doubts</h2>
          <p className="text-muted-foreground">Ask questions and help your peers</p>
        </div>
        <Dialog open={askDialogOpen} onOpenChange={setAskDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center space-x-2">
              <MessageCircleQuestion className="h-4 w-4" />
              <span>Ask Doubt</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ask a Doubt</DialogTitle>
              <DialogDescription>Get help from your peers</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAskDoubt} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="doubt-title">Question Title</Label>
                <Input
                  id="doubt-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., How does indexing work in databases?"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doubt-subject">Subject</Label>
                <Input
                  id="doubt-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Database Management"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="doubt-description">Detailed Description</Label>
                <Textarea
                  id="doubt-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain your doubt in detail..."
                  rows={5}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? "Posting..." : "Post Doubt"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {doubts.map((doubt) => (
          <Card key={doubt.id} className="hover:shadow-card transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <CardTitle className="text-xl">{doubt.title}</CardTitle>
                    {doubt.is_resolved && (
                      <Badge className="bg-success text-success-foreground">
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Resolved
                      </Badge>
                    )}
                  </div>
                  <CardDescription>{doubt.subject}</CardDescription>
                </div>
                {!doubt.is_resolved && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedDoubt(doubt);
                      setAnswerDialogOpen(true);
                    }}
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Answer
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm">{doubt.description}</p>
              <div className="text-xs text-muted-foreground">
                Asked by {doubt.profiles?.full_name || "Unknown"}
              </div>

              {doubt.doubt_responses && doubt.doubt_responses.length > 0 && (
                <div className="space-y-3 pt-4 border-t">
                  <h4 className="font-semibold text-sm">Answers:</h4>
                  {doubt.doubt_responses.map((resp) => (
                    <div key={resp.id} className="bg-secondary/30 rounded-lg p-3 space-y-2">
                      <p className="text-sm">{resp.response}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          By {resp.profiles?.full_name || "Unknown"}
                        </span>
                        {resp.is_verified ? (
                          <Badge variant="outline" className="text-success border-success">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Verified
                          </Badge>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleVerifyAnswer(resp.id, doubt.id, resp.responder_id)}
                          >
                            Mark as Helpful
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {doubts.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <MessageCircleQuestion className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">No doubts yet. Ask a question to get started!</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={answerDialogOpen} onOpenChange={setAnswerDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Answer Doubt</DialogTitle>
            <DialogDescription>Help your peer and earn +7 points when verified</DialogDescription>
          </DialogHeader>
          {selectedDoubt && (
            <div className="space-y-4">
              <div className="bg-secondary/30 rounded-lg p-4">
                <h4 className="font-semibold mb-2">{selectedDoubt.title}</h4>
                <p className="text-sm text-muted-foreground">{selectedDoubt.description}</p>
              </div>
              <form onSubmit={handleAnswerDoubt} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="answer">Your Answer</Label>
                  <Textarea
                    id="answer"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Provide a detailed explanation..."
                    rows={6}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Posting..." : "Post Answer"}
                </Button>
              </form>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DoubtsSection;
