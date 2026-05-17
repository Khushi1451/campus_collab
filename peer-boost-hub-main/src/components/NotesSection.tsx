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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

import { FileText, Upload, Download, Edit, Trash2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface Note {
  id: string;
  title: string;
  description: string | null;
  subject: string;
  branch: string | null;
  file_url: string;
  uploader_id: string;
  created_at: string;
  profiles: {
    full_name: string;
  };
}

const NotesSection = () => {
  const { refetchProfile, user } = useUser();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subject, setSubject] = useState("");
  const [branch, setBranch] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editSubject, setEditSubject] = useState("");
  const [editBranch, setEditBranch] = useState("");
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>("all");
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleOpenUploadDialog = () => {
    if (!user) {
      toast({ title: "Authentication required", description: "Please login to upload notes" });
      navigate("/auth");
      return;
    }
    setDialogOpen(true);
  };

  const fetchNotes = async () => {
    try {
      const data = await apiClient.getNotes();
      setNotes(data);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load notes",
      });
    }
    setLoading(false);
  };

  const uniqueBranches = Array.from(new Set(notes.map(note => note.branch).filter(Boolean)));
  const filteredNotes = selectedBranch === "all" ? notes : notes.filter(note => note.branch === selectedBranch);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    try {
      await apiClient.createNote({
        title,
        description: description || undefined,
        subject,
        branch: branch || undefined,
        file,
      });
      toast({
        title: "Success",
        description: "Notes uploaded successfully",
      });
      fetchNotes();
      refetchProfile();
      setTitle("");
      setDescription("");
      setSubject("");
      setBranch("");
      setFile(null);
      setDialogOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleEdit = (note: Note) => {
    setEditingNote(note);
    setEditTitle(note.title);
    setEditDescription(note.description || "");
    setEditSubject(note.subject);
    setEditBranch(note.branch || "");
    setEditDialogOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNote) return;

    try {
      await apiClient.updateNote(editingNote.id, {
        title: editTitle,
        description: editDescription || undefined,
        subject: editSubject,
        branch: editBranch || undefined,
      });
      toast({
        title: "Success",
        description: "Note updated successfully",
      });
      fetchNotes();
      setEditDialogOpen(false);
      setEditingNote(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.message,
      });
    }
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm("Are you sure you want to delete this note?")) return;

    try {
      await apiClient.deleteNote(noteId);
      toast({
        title: "Success",
        description: "Note deleted successfully",
      });
      fetchNotes();
      refetchProfile();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: error.message,
      });
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading notes...</div>;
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
          <h2 className="text-3xl font-bold">Class Notes</h2>
          <p className="text-muted-foreground">Share and discover study materials</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={selectedBranch} onValueChange={setSelectedBranch}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by branch" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Branches</SelectItem>
              {uniqueBranches.map(branch => (
                <SelectItem key={branch} value={branch}>{branch}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button className="flex items-center space-x-2" onClick={handleOpenUploadDialog}>
          <Upload className="h-4 w-4" />
          <span>Upload Notes</span>
        </Button>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload Class Notes</DialogTitle>
              <DialogDescription>Share your notes and earn +5 points</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpload} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., DBMS Lecture 5 Notes"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="subject">Subject</Label>
                <Input
                  id="subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Database Management"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="branch">Branch (optional)</Label>
                <Input
                  id="branch"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief description of the content"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="file">File</Label>
                <Input
                  id="file"
                  type="file"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  accept=".pdf,.doc,.docx,.jpg,.png"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={uploading}>
                {uploading ? "Uploading..." : "Upload & Earn +5 Points"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Note</DialogTitle>
              <DialogDescription>Update your note details</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  placeholder="e.g., DBMS Lecture 5 Notes"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-subject">Subject</Label>
                <Input
                  id="edit-subject"
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  placeholder="e.g., Database Management"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-branch">Branch (optional)</Label>
                <Input
                  id="edit-branch"
                  value={editBranch}
                  onChange={(e) => setEditBranch(e.target.value)}
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-description">Description (optional)</Label>
                <Textarea
                  id="edit-description"
                  value={editDescription}
                  placeholder="Brief description of the content"
                />
              </div>
              <Button type="submit" className="w-full">
                Update Note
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
        {filteredNotes.map((note) => {
          const isOwner = user?.id === note.uploader_id;
          return (
            <motion.div key={note.id} variants={itemVariants}>
            <Card className="hover:shadow-elevated transition-all duration-300 h-full flex flex-col border-white/40 dark:border-white/10 bg-white/60 dark:bg-black/40 backdrop-blur-md">
              <CardHeader>
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg">{note.title}</CardTitle>
                    <CardDescription className="text-sm">{note.subject}{note.branch && ` - ${note.branch}`}</CardDescription>
                  </div>
                  {isOwner && (
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(note)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(note.id)} className="text-destructive hover:bg-destructive hover:text-destructive-foreground">
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {note.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{note.description}</p>
                )}
                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs text-muted-foreground">
                    By {note.profiles?.full_name || "Unknown"}
                  </span>
                  <a href={note.file_url} download>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </a>
                </div>
              </CardContent>
            </Card>
            </motion.div>
          );
        })}
      </motion.div>

      {filteredNotes.length === 0 && (
        <Card className="text-center py-12">
          <CardContent>
            <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">
              {selectedBranch === "all" ? "No notes uploaded yet. Be the first to share!" : `No notes found for ${selectedBranch} branch.`}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default NotesSection;
