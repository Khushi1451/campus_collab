import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiClient } from "@/lib/api";
import Navigation from "@/components/Navigation";
import NotesSection from "@/components/NotesSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DoubtsSection from "@/components/DoubtsSection";
import SkillsSection from "@/components/SkillsSection";
import { BookOpen, MessageCircleQuestion, Lightbulb } from "lucide-react";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = apiClient.getToken();

    if (!token) {
      navigate("/auth");
      return;
    }

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-2xl font-bold mb-2">Loading...</div>
          <div className="text-muted-foreground">Preparing your dashboard</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Welcome to Campus Collab
          </h1>
          <p className="text-lg text-muted-foreground">
            Share knowledge, help peers, and earn recognition
          </p>
        </div>

        <Tabs defaultValue="notes" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="notes" className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Notes</span>
            </TabsTrigger>
            <TabsTrigger value="doubts" className="flex items-center space-x-2">
              <MessageCircleQuestion className="h-4 w-4" />
              <span className="hidden sm:inline">Doubts</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center space-x-2">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline">Skills</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notes" className="mt-6">
            <NotesSection />
          </TabsContent>

          <TabsContent value="doubts" className="mt-6">
            <DoubtsSection />
          </TabsContent>

          <TabsContent value="skills" className="mt-6">
            <SkillsSection />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
