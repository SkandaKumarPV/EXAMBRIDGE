import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, CheckCircle2, XCircle, Clock, User, Mail, Award, Calendar } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';
import { format } from 'date-fns';

const API_BASE = `http://localhost:${localStorage.getItem('serverPort') || '3001'}/api`;

interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  type: 'mcq';
}

interface AttemptAnswer {
  questionId: string;
  selectedAnswer: number;
}

interface AttemptDetail {
  id: string;
  quizId: string;
  userId: string;
  score: number;
  totalQuestions: number;
  answers: AttemptAnswer[];
  timeSpent: number;
  status: 'completed' | 'in-progress';
  createdAt: string;
  completedAt: string;
  userName: string;
  userEmail: string;
}

interface Quiz {
  id: string;
  title: string;
  description: string;
  questions: Question[];
}

export const AttemptDetail: React.FC = () => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState<AttemptDetail | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchAttemptDetail();
  }, [attemptId]);

  const fetchAttemptDetail = async () => {
    try {
      setLoading(true);
      
      // First fetch the attempt
      const attemptRes = await axios.get(`${API_BASE}/quizzes/attempt/${attemptId}`, { headers });
      const attemptData = attemptRes.data;
      setAttempt(attemptData);
      
      // Then fetch the quiz using the quizId from the attempt
      const quizRes = await axios.get(`${API_BASE}/quizzes/${attemptData.quizId}`, { headers });
      setQuiz(quizRes.data);
    } catch (error) {
      console.error('Error fetching attempt detail:', error);
      toast.error('Failed to load attempt details');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container max-w-4xl py-8">
        <p className="text-center text-muted-foreground">Loading attempt details...</p>
      </div>
    );
  }

  if (!attempt || !quiz) {
    return (
      <div className="container max-w-4xl py-8">
        <Alert variant="destructive">
          <AlertDescription>Attempt not found</AlertDescription>
        </Alert>
      </div>
    );
  }

  const percentage = Math.round((attempt.score / attempt.totalQuestions) * 100);
  const isPassed = percentage >= 50;
  const correctAnswers = attempt.score;
  const incorrectAnswers = attempt.totalQuestions - attempt.score;

  return (
    <div className="container max-w-4xl py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Attempt Details</h1>
          <p className="text-muted-foreground">{quiz.title}</p>
        </div>
      </div>

      {/* Student Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Student Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Name</p>
                <p className="font-medium">{attempt.userName}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{attempt.userEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <Calendar className="h-5 w-5 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Submitted</p>
                <p className="font-medium">
                  {format(new Date(attempt.completedAt), 'MMM dd, yyyy HH:mm')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-secondary/10">
                <Clock className="h-5 w-5 text-secondary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time Spent</p>
                <p className="font-medium">{Math.round(attempt.timeSpent / 60)} minutes</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Score Summary */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Score Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between mb-4">
            <div className="text-center flex-1">
              <p className="text-4xl font-bold text-primary">{percentage}%</p>
              <p className="text-sm text-muted-foreground mt-1">Final Score</p>
            </div>
            <Separator orientation="vertical" className="h-16" />
            <div className="text-center flex-1">
              <p className="text-2xl font-bold">{correctAnswers}/{attempt.totalQuestions}</p>
              <p className="text-sm text-muted-foreground mt-1">Correct Answers</p>
            </div>
            <Separator orientation="vertical" className="h-16" />
            <div className="text-center flex-1">
              <Badge variant={isPassed ? 'default' : 'destructive'} className="text-lg px-4 py-1">
                {isPassed ? 'PASSED' : 'FAILED'}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/20">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">
                  {correctAnswers} Correct
                </p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  {Math.round((correctAnswers / attempt.totalQuestions) * 100)}%
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20">
              <XCircle className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900 dark:text-red-100">
                  {incorrectAnswers} Incorrect
                </p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  {Math.round((incorrectAnswers / attempt.totalQuestions) * 100)}%
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Question-by-Question Review */}
      <Card>
        <CardHeader>
          <CardTitle>Answer Review</CardTitle>
          <CardDescription>Detailed question-by-question analysis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {quiz.questions.map((question, index) => {
            const studentAnswer = attempt.answers.find(a => a.questionId === question.id);
            const isCorrect = studentAnswer?.selectedAnswer === question.correctAnswer;

            return (
              <div key={question.id} className="p-4 rounded-lg border">
                <div className="flex items-start gap-3 mb-3">
                  <Badge variant={isCorrect ? 'default' : 'destructive'}>
                    {isCorrect ? (
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                    ) : (
                      <XCircle className="h-3 w-3 mr-1" />
                    )}
                    {isCorrect ? 'Correct' : 'Incorrect'}
                  </Badge>
                  <div className="flex-1">
                    <p className="font-medium mb-2">
                      Question {index + 1}: {question.question}
                    </p>
                  </div>
                </div>

                <div className="space-y-2 ml-6">
                  {question.options.map((option, optIndex) => {
                    const isStudentAnswer = studentAnswer?.selectedAnswer === optIndex;
                    const isCorrectAnswer = question.correctAnswer === optIndex;

                    return (
                      <div
                        key={optIndex}
                        className={`p-3 rounded border ${
                          isCorrectAnswer
                            ? 'bg-green-50 dark:bg-green-950/20 border-green-300'
                            : isStudentAnswer
                            ? 'bg-red-50 dark:bg-red-950/20 border-red-300'
                            : 'bg-muted/20'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {isCorrectAnswer && (
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                          )}
                          {isStudentAnswer && !isCorrectAnswer && (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                          <span className="font-medium">{String.fromCharCode(65 + optIndex)}.</span>
                          <span>{option}</span>
                          {isCorrectAnswer && (
                            <Badge variant="outline" className="ml-auto text-xs">
                              Correct Answer
                            </Badge>
                          )}
                          {isStudentAnswer && (
                            <Badge variant="secondary" className="ml-auto text-xs">
                              Student's Answer
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
};
