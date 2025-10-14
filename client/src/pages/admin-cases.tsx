import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";

interface Case {
  id: string;
  title: string;
  department: string;
  industry: string;
  difficulty: string;
  description: string;
  context: string;
  objectives: string[];
  keyQuestions: string[];
  frameworks: string[];
  estimatedTime: number;
  thumbnailCategory: string;
}

export default function AdminCases() {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    department: "Finance",
    industry: "",
    difficulty: "Medium",
    description: "",
    context: "",
    objectives: "",
    keyQuestions: "",
    frameworks: "",
    estimatedTime: 30,
    thumbnailCategory: "finance",
  });

  // Fetch all cases
  const { data: cases = [], isLoading } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  // Create case mutation
  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/cases", {
        ...data,
        objectives: data.objectives.split("\n").filter((s: string) => s.trim()),
        keyQuestions: data.keyQuestions.split("\n").filter((s: string) => s.trim()),
        frameworks: data.frameworks.split("\n").filter((s: string) => s.trim()),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({ title: "Case created successfully!" });
      resetForm();
      setIsFormOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to create case", variant: "destructive" });
    },
  });

  // Update case mutation
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      return await apiRequest("PUT", `/api/cases/${id}`, {
        ...data,
        objectives: data.objectives.split("\n").filter((s: string) => s.trim()),
        keyQuestions: data.keyQuestions.split("\n").filter((s: string) => s.trim()),
        frameworks: data.frameworks.split("\n").filter((s: string) => s.trim()),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({ title: "Case updated successfully!" });
      resetForm();
      setIsFormOpen(false);
    },
    onError: () => {
      toast({ title: "Failed to update case", variant: "destructive" });
    },
  });

  // Delete case mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/cases/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({ title: "Case deleted successfully!" });
      setDeleteDialogOpen(false);
      setCaseToDelete(null);
    },
    onError: () => {
      toast({ title: "Failed to delete case", variant: "destructive" });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      department: "Finance",
      industry: "",
      difficulty: "Medium",
      description: "",
      context: "",
      objectives: "",
      keyQuestions: "",
      frameworks: "",
      estimatedTime: 30,
      thumbnailCategory: "finance",
    });
    setEditingCase(null);
  };

  const handleOpenForm = (caseData?: Case) => {
    if (caseData) {
      setEditingCase(caseData);
      setFormData({
        title: caseData.title,
        department: caseData.department,
        industry: caseData.industry,
        difficulty: caseData.difficulty,
        description: caseData.description,
        context: caseData.context,
        objectives: caseData.objectives.join("\n"),
        keyQuestions: caseData.keyQuestions.join("\n"),
        frameworks: caseData.frameworks.join("\n"),
        estimatedTime: caseData.estimatedTime,
        thumbnailCategory: caseData.thumbnailCategory,
      });
    } else {
      resetForm();
    }
    setIsFormOpen(true);
  };

  const handleSubmit = () => {
    if (editingCase) {
      updateMutation.mutate({ id: editingCase.id, data: formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: string) => {
    setCaseToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (caseToDelete) {
      deleteMutation.mutate(caseToDelete);
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy":
        return "bg-green-500/10 text-green-700 dark:text-green-400";
      case "Medium":
        return "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400";
      case "Hard":
        return "bg-red-500/10 text-red-700 dark:text-red-400";
      default:
        return "";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Case Management</h1>
          <p className="text-muted-foreground">Manage your case study library</p>
        </div>
        <Button onClick={() => handleOpenForm()} data-testid="button-add-case">
          <Plus className="h-4 w-4 mr-2" />
          Add Case
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Industry</TableHead>
              <TableHead>Difficulty</TableHead>
              <TableHead>Time</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cases.map((caseItem) => (
              <TableRow key={caseItem.id} data-testid={`row-case-${caseItem.id}`}>
                <TableCell className="font-medium">{caseItem.title}</TableCell>
                <TableCell>{caseItem.department}</TableCell>
                <TableCell>{caseItem.industry}</TableCell>
                <TableCell>
                  <Badge className={getDifficultyColor(caseItem.difficulty)}>
                    {caseItem.difficulty}
                  </Badge>
                </TableCell>
                <TableCell>{caseItem.estimatedTime} min</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenForm(caseItem)}
                    data-testid={`button-edit-${caseItem.id}`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(caseItem.id)}
                    data-testid={`button-delete-${caseItem.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCase ? "Edit Case" : "Add New Case"}</DialogTitle>
            <DialogDescription>
              {editingCase ? "Update the case details" : "Create a new case study"}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Case title"
                data-testid="input-title"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => setFormData({ ...formData, department: value })}
                >
                  <SelectTrigger data-testid="select-department">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="Marketing">Marketing</SelectItem>
                    <SelectItem value="Operations">Operations</SelectItem>
                    <SelectItem value="Strategy">Strategy</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="industry">Industry</Label>
                <Input
                  id="industry"
                  value={formData.industry}
                  onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                  placeholder="e.g., Technology"
                  data-testid="input-industry"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select
                  value={formData.difficulty}
                  onValueChange={(value) => setFormData({ ...formData, difficulty: value })}
                >
                  <SelectTrigger data-testid="select-difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="estimatedTime">Estimated Time (minutes)</Label>
                <Input
                  id="estimatedTime"
                  type="number"
                  value={formData.estimatedTime}
                  onChange={(e) =>
                    setFormData({ ...formData, estimatedTime: parseInt(e.target.value) || 30 })
                  }
                  data-testid="input-time"
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief description of the case"
                rows={2}
                data-testid="input-description"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="context">Context</Label>
              <Textarea
                id="context"
                value={formData.context}
                onChange={(e) => setFormData({ ...formData, context: e.target.value })}
                placeholder="Full case context and scenario"
                rows={4}
                data-testid="input-context"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="objectives">Objectives (one per line)</Label>
              <Textarea
                id="objectives"
                value={formData.objectives}
                onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                placeholder="Objective 1&#10;Objective 2&#10;Objective 3"
                rows={3}
                data-testid="input-objectives"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="keyQuestions">Key Questions (one per line)</Label>
              <Textarea
                id="keyQuestions"
                value={formData.keyQuestions}
                onChange={(e) => setFormData({ ...formData, keyQuestions: e.target.value })}
                placeholder="Question 1?&#10;Question 2?&#10;Question 3?"
                rows={3}
                data-testid="input-questions"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="frameworks">Recommended Frameworks (one per line)</Label>
              <Textarea
                id="frameworks"
                value={formData.frameworks}
                onChange={(e) => setFormData({ ...formData, frameworks: e.target.value })}
                placeholder="MECE&#10;Profitability Tree&#10;Porter's Five Forces&#10;4Ps Marketing"
                rows={3}
                data-testid="input-frameworks"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="thumbnailCategory">Thumbnail Category</Label>
              <Select
                value={formData.thumbnailCategory}
                onValueChange={(value) => setFormData({ ...formData, thumbnailCategory: value })}
              >
                <SelectTrigger data-testid="select-thumbnail">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="finance">Finance</SelectItem>
                  <SelectItem value="marketing">Marketing</SelectItem>
                  <SelectItem value="operations">Operations</SelectItem>
                  <SelectItem value="strategy">Strategy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsFormOpen(false)} data-testid="button-cancel">
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createMutation.isPending || updateMutation.isPending}
              data-testid={editingCase ? "button-update-case" : "button-create-case"}
            >
              {(createMutation.isPending || updateMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              {editingCase ? "Update Case" : "Create Case"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this case. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
