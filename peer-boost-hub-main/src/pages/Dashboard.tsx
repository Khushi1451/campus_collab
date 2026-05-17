import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { apiClient } from "@/lib/api";
import Navigation from "@/components/Navigation";
import NotesSection from "@/components/NotesSection";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DoubtsSection from "@/components/DoubtsSection";
import SkillsSection from "@/components/SkillsSection";
import { BookOpen, MessageCircleQuestion, Lightbulb } from "lucide-react";
import { motion } from "framer-motion";

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const currentTab = searchParams.get("tab") || "notes";

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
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
    <div 
      className="min-h-screen bg-background relative"
      style={{
        backgroundImage: "url('/dashboard-bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="absolute inset-0 bg-background/20 dark:bg-background/40 z-[0] pointer-events-none"></div>
      
      <div className="relative z-10">
        <Navigation />
        
        <div className="container mx-auto px-4 py-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <h1 className="text-5xl font-extrabold mb-3 tracking-tight bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Campus Collab
          </h1>
          <p className="text-xl text-muted-foreground font-medium max-w-2xl mx-auto">
            Share knowledge, help peers, and earn recognition
          </p>
        </motion.div>

        <Tabs 
          value={currentTab} 
          onValueChange={(value) => setSearchParams({ tab: value })}
          className="w-full max-w-6xl mx-auto"
        >
          <TabsList className="grid w-full max-w-lg mx-auto grid-cols-3 mb-8 p-1 bg-secondary/50 backdrop-blur-md rounded-xl">
            <TabsTrigger value="notes" className="flex items-center space-x-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-black data-[state=active]:shadow-sm">
              <BookOpen className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Notes</span>
            </TabsTrigger>
            <TabsTrigger value="doubts" className="flex items-center space-x-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-black data-[state=active]:shadow-sm">
              <MessageCircleQuestion className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Doubts</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center space-x-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-black data-[state=active]:shadow-sm">
              <Lightbulb className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Skills</span>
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
    </div>
  );
};

export default Dashboard;
