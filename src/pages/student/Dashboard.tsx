import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { BookOpen, Clock, CheckCircle2, AlertCircle, PlayCircle } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API_BASE = `http://localhost:${localStorage.getItem('serverPort') || '3001'}/api`;

interface Quiz {
  id: string;
  title: string;
  description: string;
  timeLimit: number;
  questions: any[];
  courseId: string;
  teacherId: string;
  createdAt: string;
}

interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  totalQuestions: number;
  status: 'completed' | 'in-progress';
  completedAt?: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
}

interface College {
  id: string;
  name: string;
  code: string;
}

export const StudentDashboard: React.FC = () => {
  const { profile } = useAccessibility();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [college, setCollege] = useState<College | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchQuizzesAndAttempts();
    fetchStudentDetails();
  }, []);

  // Refetch data when component becomes visible (user returns to dashboard)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchQuizzesAndAttempts();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const fetchQuizzesAndAttempts = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const quizzesResponse = await axios.get(`${API_BASE}/quizzes`, { headers });
      setQuizzes(quizzesResponse.data);

      try {
        const attemptsResponse = await axios.get(`${API_BASE}/quizzes/my/attempts`, { headers });
        setAttempts(attemptsResponse.data);
      } catch (attemptError: any) {
        console.error('Error fetching attempts:', attemptError);
        console.error('Attempt error details:', attemptError.response?.data);
        // Don't fail the whole page if attempts can't be loaded
        setAttempts([]);
        // Only show warning if it's not a 404 or empty response
        if (attemptError.response?.status !== 404) {
          toast.warning('Could not load quiz history');
        }
      }
      
      toast.success('Quizzes loaded successfully');
    } catch (error: any) {
      console.error('Error fetching data:', error);
      console.error('Error details:', error.response?.data);
      toast.error(error.response?.data?.error || 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const fetchStudentDetails = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch student's courses using the new auth endpoint
      const coursesResponse = await axios.get(`${API_BASE}/auth/my-courses`, { headers });
      if (coursesResponse.data && coursesResponse.data.length > 0) {
        setCourses(coursesResponse.data);
      }

      // Fetch college info using the new auth endpoint
      const collegeResponse = await axios.get(`${API_BASE}/auth/my-college`, { headers });
      if (collegeResponse.data) {
        setCollege(collegeResponse.data);
      }
    } catch (error) {
      console.error('Error fetching student details:', error);
      // Don't show error toast as this is not critical
    }
  };

  const getQuizStatus = (quizId: string) => {
    const quizAttempts = attempts.filter(a => a.quizId === quizId);
    
    if (quizAttempts.length === 0) {
      return { status: 'not-started' as const, score: undefined };
    }
    
    const inProgress = quizAttempts.find(a => a.status === 'in-progress');
    if (inProgress) {
      return { status: 'in-progress' as const, score: undefined };
    }
    
    const completed = quizAttempts.filter(a => a.status === 'completed');
    if (completed.length > 0) {
      const latestAttempt = completed.sort((a, b) => 
        new Date(b.completedAt || '').getTime() - new Date(a.completedAt || '').getTime()
      )[0];
      return { 
        status: 'completed' as const, 
        score: Math.round(latestAttempt.score), // Score is already a percentage
        attempts: completed.length
      };
    }
    
    return { status: 'not-started' as const, score: undefined };
  };

  const getStatusBadge = (status: 'not-started' | 'in-progress' | 'completed', score?: number) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-success text-success-foreground"><CheckCircle2 className="h-3 w-3 mr-1" />Completed {score !== undefined && `(${score}%)`}</Badge>;
      case 'in-progress':
        return <Badge className="bg-warning text-warning-foreground"><Clock className="h-3 w-3 mr-1" />In Progress</Badge>;
      default:
        return <Badge variant="outline"><AlertCircle className="h-3 w-3 mr-1" />Not Started</Badge>;
    }
  };

  // Count unique quizzes completed, not total attempts
  const completedQuizIds = new Set(attempts.filter(a => a.status === 'completed').map(a => a.quizId));
  const completedCount = completedQuizIds.size;
  
  const inProgressQuizIds = new Set(attempts.filter(a => a.status === 'in-progress').map(a => a.quizId));
  const inProgressCount = inProgressQuizIds.size;

  return (
    <div className="container max-w-6xl py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Student Dashboard</h1>
          <p className="text-muted-foreground">Welcome back, {profile?.name}!</p>
          {college && <p className="text-sm text-muted-foreground">{college.name} ({college.code})</p>}
        </div>

        {profile?.verificationStatus === 'verified' && (
          <Card className="bg-success/10 border-success/20">
            <CardContent className="pt-4 pb-4">
              <div className="flex items-center gap-2 text-success-foreground">
                <CheckCircle2 className="h-5 w-5" />
                <div>
                  <p className="font-semibold text-sm">Accessibility Verified</p>
                  <p className="text-xs capitalize">{profile.disabilityType?.replace('-', ' ') || 'None'}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Student Profile Info */}
      {courses.length > 0 && (
        <Card className="mb-6 border-primary/20">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              My Enrolled Courses
            </CardTitle>
            <CardDescription>You are enrolled in {courses.length} course{courses.length !== 1 ? 's' : ''}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {courses.map((course) => (
                <div key={course.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                  <div className="p-2 rounded-md bg-primary/10">
                    <BookOpen className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{course.name}</p>
                    <p className="text-xs text-muted-foreground">{course.code}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-primary/10">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{quizzes.length}</p>
                <p className="text-sm text-muted-foreground">Assigned Quizzes</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-success/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-success/10">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{completedCount}</p>
                <p className="text-sm text-muted-foreground">Completed</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-warning/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-lg bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{inProgressCount}</p>
                <p className="text-sm text-muted-foreground">In Progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Available Quizzes</h2>
        
        {loading ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <p className="text-muted-foreground">Loading quizzes...</p>
            </CardContent>
          </Card>
        ) : quizzes.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-2">No quizzes available yet</p>
              <p className="text-sm text-muted-foreground">Quizzes assigned by your teachers will appear here</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {quizzes.map((quiz) => {
              const { status, score, attempts: attemptCount } = getQuizStatus(quiz.id);
              return (
                <Card key={quiz.id} className="hover:shadow-lg transition-smooth">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CardTitle>{quiz.title}</CardTitle>
                          {getStatusBadge(status, score)}
                        </div>
                        <CardDescription>{quiz.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-6 text-sm text-muted-foreground">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{quiz.timeLimit} min</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BookOpen className="h-4 w-4" />
                          <span>{quiz.questions?.length || 0} questions</span>
                        </div>
                        {attemptCount && attemptCount > 0 && (
                          <div className="flex items-center gap-2">
                            <PlayCircle className="h-4 w-4" />
                            <span>{attemptCount} {attemptCount === 1 ? 'attempt' : 'attempts'}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {status === 'completed' && (
                          <Link to={`/student/results/${quiz.id}`}>
                            <Button variant="outline" size="sm">View Results</Button>
                          </Link>
                        )}
                        <Link to={`/student/exam/${quiz.id}`}>
                          <Button size="sm">
                            <PlayCircle className="h-4 w-4 mr-2" />
                            {status === 'in-progress' ? 'Continue' : status === 'completed' ? 'Retake' : 'Start Quiz'}
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
