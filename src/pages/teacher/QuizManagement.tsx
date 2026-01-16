import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Download, Eye, BarChart3, Users, Clock, CheckCircle2, XCircle, Settings, ArrowLeft, FileSpreadsheet } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';

const API_BASE = `http://localhost:${localStorage.getItem('serverPort') || '3001'}/api`;

interface Quiz {
  id: string;
  title: string;
  description: string;
  timeLimit: number;
  questions: any[];
  courseId: string;
  settings?: {
    startDate?: string;
    endDate?: string;
    maxAttempts?: number;
    showResults?: boolean;
    shuffleQuestions?: boolean;
    allowReview?: boolean;
  };
}

interface Attempt {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  score: number;
  totalQuestions: number;
  status: 'completed' | 'in-progress';
  startedAt: string;
  completedAt?: string;
  timeTaken?: number;
  answers: any[];
}

interface QuizStats {
  totalAttempts: number;
  completedAttempts: number;
  inProgressAttempts: number;
  averageScore: number;
  highestScore: number;
  lowestScore: number;
  averageTime: number;
}

export const QuizManagement: React.FC = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [stats, setStats] = useState<QuizStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [settingsDialog, setSettingsDialog] = useState(false);
  const [quizSettings, setQuizSettings] = useState({
    startDate: '',
    endDate: '',
    maxAttempts: 3,
    showResults: true,
    shuffleQuestions: false,
    allowReview: true
  });

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchQuizData();
  }, [quizId]);

  const fetchQuizData = async () => {
    try {
      setLoading(true);
      
      // Fetch quiz details
      const quizResponse = await axios.get(`${API_BASE}/quizzes/${quizId}`, { headers });
      setQuiz(quizResponse.data);
      
      if (quizResponse.data.settings) {
        setQuizSettings(quizResponse.data.settings);
      }

      // Fetch attempts
      const attemptsResponse = await axios.get(`${API_BASE}/quizzes/${quizId}/attempts`, { headers });
      const attemptsData = attemptsResponse.data;
      setAttempts(attemptsData);

      // Calculate stats
      const completed = attemptsData.filter((a: Attempt) => a.status === 'completed');
      if (completed.length > 0) {
        const scores = completed.map((a: Attempt) => (a.score / a.totalQuestions) * 100);
        const times = completed.filter((a: Attempt) => a.timeTaken).map((a: Attempt) => a.timeTaken!);
        
        setStats({
          totalAttempts: attemptsData.length,
          completedAttempts: completed.length,
          inProgressAttempts: attemptsData.filter((a: Attempt) => a.status === 'in-progress').length,
          averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
          highestScore: Math.max(...scores),
          lowestScore: Math.min(...scores),
          averageTime: times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0
        });
      } else {
        setStats({
          totalAttempts: attemptsData.length,
          completedAttempts: 0,
          inProgressAttempts: attemptsData.filter((a: Attempt) => a.status === 'in-progress').length,
          averageScore: 0,
          highestScore: 0,
          lowestScore: 0,
          averageTime: 0
        });
      }
    } catch (error) {
      console.error('Error fetching quiz data:', error);
      toast.error('Failed to load quiz data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    try {
      await axios.put(`${API_BASE}/quizzes/${quizId}/settings`, { settings: quizSettings }, { headers });
      toast.success('Quiz settings updated successfully');
      setSettingsDialog(false);
      fetchQuizData();
    } catch (error) {
      toast.error('Failed to update settings');
    }
  };

  const handleExportCSV = () => {
    if (!attempts || attempts.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Student Name', 'Email', 'Score (%)', 'Status', 'Started At', 'Completed At', 'Time Taken (min)'];
    const rows = attempts.map(attempt => [
      attempt.userName,
      attempt.userEmail,
      attempt.status === 'completed' ? `${Math.round((attempt.score / attempt.totalQuestions) * 100)}%` : 'N/A',
      attempt.status,
      format(new Date(attempt.startedAt), 'MMM dd, yyyy HH:mm'),
      attempt.completedAt ? format(new Date(attempt.completedAt), 'MMM dd, yyyy HH:mm') : 'N/A',
      attempt.timeTaken ? Math.round(attempt.timeTaken / 60) : 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quiz?.title.replace(/[^a-z0-9]/gi, '_')}_results.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Results exported successfully');
  };

  const handleExportDetailedReport = () => {
    if (!attempts || attempts.length === 0 || !quiz) {
      toast.error('No data to export');
      return;
    }

    const headers = ['Student Name', 'Email', 'Score', 'Status', 'Started', 'Completed', 'Time (min)', ...quiz.questions.map((_, i) => `Q${i + 1}`)];
    const rows = attempts.map(attempt => {
      const questionResults = quiz.questions.map((q, i) => {
        const answer = attempt.answers?.find((a: any) => a.questionId === q.id);
        return answer?.isCorrect ? '✓' : '✗';
      });
      
      return [
        attempt.userName,
        attempt.userEmail,
        attempt.status === 'completed' ? `${attempt.score}/${attempt.totalQuestions}` : 'N/A',
        attempt.status,
        format(new Date(attempt.startedAt), 'MMM dd, yyyy HH:mm'),
        attempt.completedAt ? format(new Date(attempt.completedAt), 'MMM dd, yyyy HH:mm') : 'N/A',
        attempt.timeTaken ? Math.round(attempt.timeTaken / 60) : 'N/A',
        ...questionResults
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${quiz.title.replace(/[^a-z0-9]/gi, '_')}_detailed_report.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Detailed report exported successfully');
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <p className="text-center text-muted-foreground">Loading quiz data...</p>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">Quiz not found</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <Button variant="ghost" onClick={() => navigate('/teacher/dashboard')} className="mb-2">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <h1 className="text-3xl font-bold">{quiz.title}</h1>
          <p className="text-muted-foreground">{quiz.description}</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={settingsDialog} onOpenChange={setSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Quiz Settings</DialogTitle>
                <DialogDescription>
                  Configure exam availability and student permissions
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input
                      type="datetime-local"
                      value={quizSettings.startDate}
                      onChange={(e) => setQuizSettings({ ...quizSettings, startDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input
                      type="datetime-local"
                      value={quizSettings.endDate}
                      onChange={(e) => setQuizSettings({ ...quizSettings, endDate: e.target.value })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Maximum Attempts</Label>
                  <Select
                    value={quizSettings.maxAttempts.toString()}
                    onValueChange={(value) => setQuizSettings({ ...quizSettings, maxAttempts: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">1 Attempt</SelectItem>
                      <SelectItem value="2">2 Attempts</SelectItem>
                      <SelectItem value="3">3 Attempts</SelectItem>
                      <SelectItem value="5">5 Attempts</SelectItem>
                      <SelectItem value="999">Unlimited</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="show-results">Show Results to Students</Label>
                  <Switch
                    id="show-results"
                    checked={quizSettings.showResults}
                    onCheckedChange={(checked) => setQuizSettings({ ...quizSettings, showResults: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="shuffle">Shuffle Questions</Label>
                  <Switch
                    id="shuffle"
                    checked={quizSettings.shuffleQuestions}
                    onCheckedChange={(checked) => setQuizSettings({ ...quizSettings, shuffleQuestions: checked })}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="review">Allow Review After Submission</Label>
                  <Switch
                    id="review"
                    checked={quizSettings.allowReview}
                    onCheckedChange={(checked) => setQuizSettings({ ...quizSettings, allowReview: checked })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={handleUpdateSettings}>Save Settings</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline" onClick={handleExportCSV}>
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button variant="outline" onClick={handleExportDetailedReport}>
            <FileSpreadsheet className="h-4 w-4 mr-2" />
            Detailed Report
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Attempts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalAttempts}</div>
              <p className="text-xs text-muted-foreground">
                {stats.completedAttempts} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Average Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.averageScore > 0 ? `${Math.round(stats.averageScore)}%` : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                Range: {Math.round(stats.lowestScore)}% - {Math.round(stats.highestScore)}%
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Avg. Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.averageTime > 0 ? `${Math.round(stats.averageTime / 60)}m` : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                Time limit: {quiz.timeLimit}m
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4" />
                Pass Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.completedAttempts > 0
                  ? `${Math.round((attempts.filter(a => a.status === 'completed' && (a.score / a.totalQuestions) >= 0.6).length / stats.completedAttempts) * 100)}%`
                  : 'N/A'}
              </div>
              <p className="text-xs text-muted-foreground">
                Based on 60% threshold
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Student Attempts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Student Attempts</CardTitle>
          <CardDescription>
            View all student submissions and their results
          </CardDescription>
        </CardHeader>
        <CardContent>
          {attempts.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No attempts yet</p>
              <p className="text-sm text-muted-foreground mt-2">
                Student submissions will appear here once they start taking the quiz
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {attempts.map((attempt) => (
                  <TableRow key={attempt.id}>
                    <TableCell className="font-medium">{attempt.userName}</TableCell>
                    <TableCell>{attempt.userEmail}</TableCell>
                    <TableCell>
                      {attempt.status === 'completed' ? (
                        <Badge
                          variant={
                            (attempt.score / attempt.totalQuestions) >= 0.6
                              ? 'default'
                              : 'destructive'
                          }
                        >
                          {attempt.score}/{attempt.totalQuestions} ({Math.round((attempt.score / attempt.totalQuestions) * 100)}%)
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {attempt.status === 'completed' ? (
                        <Badge variant="outline" className="bg-success/10 text-success border-success/20">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">
                          <Clock className="h-3 w-3 mr-1" />
                          In Progress
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {format(new Date(attempt.startedAt), 'MMM dd, HH:mm')}
                    </TableCell>
                    <TableCell className="text-sm">
                      {attempt.completedAt
                        ? format(new Date(attempt.completedAt), 'MMM dd, HH:mm')
                        : '-'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {attempt.timeTaken ? `${Math.round(attempt.timeTaken / 60)}m` : '-'}
                    </TableCell>
                    <TableCell>
                      {attempt.status === 'completed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/teacher/quiz/${quizId}/attempt/${attempt.id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
