import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, MessageCircleQuestion, Lightbulb, TrendingUp, Users, CheckCircle2, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import { useUser } from "@/contexts/UserContext";

const features = [
  {
    icon: <BookOpen className="w-10 h-10 text-primary" />,
    title: "Class Notes",
    description: "Access and share high-quality study materials with your peers. Never miss out on important lectures.",
    gradient: "from-primary/20 to-accent/10",
    link: "/dashboard?tab=notes"
  },
  {
    icon: <MessageCircleQuestion className="w-10 h-10 text-accent" />,
    title: "Academic Doubts",
    description: "Stuck on a problem? Ask your peers and get verified answers quickly. Help others to earn points.",
    gradient: "from-accent/20 to-primary/10",
    link: "/dashboard?tab=doubts"
  },
  {
    icon: <Lightbulb className="w-10 h-10 text-success" />,
    title: "Skill Exchange",
    description: "Teach what you know and learn what you don't. Book 1-on-1 sessions with skilled students.",
    gradient: "from-success/20 to-primary/10",
    link: "/dashboard?tab=skills"
  }
];

const stats = [
  { value: "10K+", label: "Active Students" },
  { value: "50K+", label: "Notes Shared" },
  { value: "99%", label: "Doubts Resolved" },
  { value: "5K+", label: "Skills Exchanged" }
];

const steps = [
  {
    title: "Share & Ask",
    description: "Upload your notes or ask a burning question in the doubts section.",
    icon: <MessageCircleQuestion className="w-6 h-6" />
  },
  {
    title: "Help & Connect",
    description: "Answer questions or offer a 1-on-1 skill session to peers who need it.",
    icon: <Users className="w-6 h-6" />
  },
  {
    title: "Earn Points",
    description: "Get verified answers and earn points to boost your campus ranking.",
    icon: <TrendingUp className="w-6 h-6" />
  }
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const Index = () => {
  const { user } = useUser();

  return (
    <div 
      className="min-h-screen bg-background font-sans overflow-x-hidden selection:bg-primary/30 relative"
      style={{
        backgroundImage: "url('/bg.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed"
      }}
    >
      <div className="absolute inset-0 bg-background/40 dark:bg-background/60 z-[-1] pointer-events-none"></div>
      <Navigation />
      
      {/* Premium Hero Section (2-Column) */}
      <section className="relative pt-20 pb-20 lg:pt-32 lg:pb-32 overflow-hidden">
        {/* Background Blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-6xl h-full -z-10 opacity-30 dark:opacity-20 pointer-events-none">
          <div className="absolute top-0 -left-48 w-96 h-96 bg-primary rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-accent rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-40 w-96 h-96 bg-success/80 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>
        </div>

        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center">
            
            {/* Left Column: Text & CTAs */}
            <div className="text-left z-10">
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="inline-flex items-center space-x-2 bg-white/50 dark:bg-black/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 dark:border-white/10 mb-6 shadow-sm"
              >
                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
                <span className="text-sm font-medium">Platform 2.0 Now Live</span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1]"
              >
                Supercharge your <br />
                <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent bg-300% animate-gradient">
                  Academic Life
                </span>
              </motion.h1>

              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-lg lg:text-xl text-muted-foreground mb-8 max-w-xl font-medium"
              >
                The all-in-one hub for students. Share notes, resolve complex doubts, and exchange valuable skills with a community that wants to see you win.
              </motion.p>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4"
              >
                <Link to="/dashboard">
                  <Button size="lg" className="h-14 px-8 text-lg rounded-xl shadow-elevated hover:scale-105 transition-transform duration-300">
                    Explore Dashboard <ArrowRight className="ml-2 w-5 h-5" />
                  </Button>
                </Link>
                {!user && (
                  <Link to="/auth">
                    <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-xl bg-white/50 dark:bg-black/50 backdrop-blur-md border-white/20 hover:scale-105 transition-transform duration-300">
                      Get Started Free
                    </Button>
                  </Link>
                )}
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.6 }}
                className="mt-8 flex items-center space-x-4 text-sm text-muted-foreground font-medium"
              >
                <div className="flex items-center"><CheckCircle2 className="w-4 h-4 text-success mr-1"/> Free forever</div>
                <div className="flex items-center"><ShieldCheck className="w-4 h-4 text-primary mr-1"/> Verified peers</div>
              </motion.div>
            </div>

            {/* Right Column: Floating App Preview */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, rotateY: 15 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 1, type: "spring" }}
              className="relative hidden lg:block perspective-1000"
            >
              <div className="relative w-full aspect-square max-w-lg mx-auto">
                {/* Main Glass Card */}
                <motion.div 
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 bg-white/40 dark:bg-white/5 backdrop-blur-2xl rounded-[2rem] border border-white/40 dark:border-white/10 shadow-[0_20px_70px_-10px_rgba(0,0,0,0.2)] p-6 flex flex-col justify-between overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/40 to-transparent dark:from-white/5 pointer-events-none"></div>
                  
                  {/* Mock UI Elements */}
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <div className="h-4 w-24 bg-primary/20 rounded-full"></div>
                      <div className="h-8 w-8 rounded-full bg-accent/20 flex items-center justify-center text-xs">⭐</div>
                    </div>
                    
                    <div className="p-4 rounded-xl bg-white/60 dark:bg-black/40 border border-white/20 shadow-sm backdrop-blur-md">
                      <div className="flex items-center space-x-3 mb-2">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center"><BookOpen className="w-4 h-4 text-primary"/></div>
                        <div>
                          <div className="h-3 w-32 bg-foreground/20 rounded-full mb-1"></div>
                          <div className="h-2 w-20 bg-muted-foreground/30 rounded-full"></div>
                        </div>
                      </div>
                      <div className="h-2 w-full bg-muted-foreground/20 rounded-full mt-4"></div>
                      <div className="h-2 w-4/5 bg-muted-foreground/20 rounded-full mt-2"></div>
                    </div>

                    <div className="p-4 rounded-xl bg-gradient-to-r from-success/10 to-primary/10 border border-success/20 shadow-sm backdrop-blur-md flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <CheckCircle2 className="w-5 h-5 text-success" />
                        <span className="text-sm font-bold">Answer Verified!</span>
                      </div>
                      <span className="text-success font-extrabold">+7 pts</span>
                    </div>
                  </div>

                  {/* Decorative Graph */}
                  <div className="relative h-32 mt-6 flex items-end justify-between px-2">
                    {[40, 70, 45, 90, 65, 100, 80].map((h, i) => (
                      <motion.div 
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${h}%` }}
                        transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                        className="w-8 bg-gradient-to-t from-primary/40 to-primary/80 rounded-t-md"
                      ></motion.div>
                    ))}
                  </div>
                </motion.div>
                
                {/* Floating Element 1 */}
                <motion.div 
                  animate={{ y: [0, 15, 0], x: [0, -10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute -left-12 top-20 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl flex items-center space-x-3 z-20"
                >
                  <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center"><Star className="w-5 h-5 text-accent fill-accent"/></div>
                  <div>
                    <p className="text-xs font-bold">Top Contributor</p>
                    <p className="text-[10px] text-muted-foreground">Level 5 Reached</p>
                  </div>
                </motion.div>

                {/* Floating Element 2 */}
                <motion.div 
                  animate={{ y: [0, -20, 0], x: [0, 15, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                  className="absolute -right-8 bottom-32 p-4 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl rounded-2xl border border-white/20 shadow-xl flex flex-col space-y-2 z-20"
                >
                  <p className="text-xs font-bold flex items-center"><Users className="w-3 h-3 mr-1 text-primary"/> Skill Session</p>
                  <div className="flex -space-x-2">
                    <div className="w-6 h-6 rounded-full bg-primary border-2 border-background"></div>
                    <div className="w-6 h-6 rounded-full bg-accent border-2 border-background"></div>
                    <div className="w-6 h-6 rounded-full bg-success border-2 border-background"></div>
                  </div>
                  <p className="text-[10px] text-muted-foreground">3 students joined</p>
                </motion.div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-10 border-y border-border/50 bg-secondary/20 dark:bg-secondary/10">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="space-y-1"
              >
                <h4 className="text-4xl font-extrabold bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">{stat.value}</h4>
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl lg:text-5xl font-bold mb-4"
            >
              Everything you need to succeed
            </motion.h2>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground text-lg max-w-2xl mx-auto"
            >
              Our platform provides all the tools necessary for a collaborative and effective learning experience.
            </motion.p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto"
          >
            {features.map((feature, idx) => (
              <motion.div key={idx} variants={itemVariants}>
                <Link to={feature.link} className="block relative group h-full cursor-pointer">
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} rounded-3xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>
                  <div className="relative h-full bg-white/80 dark:bg-card/80 backdrop-blur-xl border border-white/20 dark:border-white/10 p-8 rounded-3xl shadow-card hover:-translate-y-2 hover:shadow-elevated transition-all duration-300 z-10 flex flex-col items-start">
                    <div className="p-4 bg-background rounded-2xl shadow-sm mb-6 inline-block transform group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works Section */}
      <section className="py-24 bg-secondary/30 dark:bg-black/20 overflow-hidden relative">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-16">
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl lg:text-5xl font-bold mb-4"
            >
              How it works
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connecting Line */}
            <div className="hidden md:block absolute top-1/4 left-[10%] right-[10%] h-0.5 bg-gradient-to-r from-primary/50 via-accent/50 to-success/50 z-0"></div>

            {steps.map((step, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.2 }}
                className="relative z-10 flex flex-col items-center text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-background border-4 border-primary/20 flex items-center justify-center text-primary shadow-lg">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="text-muted-foreground text-sm">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      {!user && (
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-hero opacity-10 dark:opacity-5"></div>
          <div className="container mx-auto px-4 text-center relative z-10">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ready to boost your grades?</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Stop struggling alone. Join the vibrant community of students who are learning and growing together.
            </p>
            <Link to="/auth">
              <Button size="lg" className="h-14 px-10 text-lg rounded-xl shadow-elevated hover:scale-105 transition-transform duration-300 group">
                Sign Up Now 
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4 text-center">
          <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent mb-4 inline-block">
            Campus Collab
          </div>
          <p className="text-muted-foreground">
            © {new Date().getFullYear()} Campus Collab. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
