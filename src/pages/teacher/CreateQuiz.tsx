import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, Save, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const API_BASE = `http://localhost:${localStorage.getItem('serverPort') || '3001'}/api`;

interface Question {
  id: string;
  type: 'mcq' | 'short-answer';
  question: string;
  options?: string[];
  correctAnswer?: number;
  altText?: string;
  audioDescription?: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
}

export const CreateQuiz: React.FC = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(30);
  const [courseId, setCourseId] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([
    {
      id: '1',
      type: 'mcq',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      altText: '',
      audioDescription: '',
    },
  ]);

  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_BASE}/auth/my-courses`, { headers });
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      toast.error('Failed to load courses');
    }
  };

  const addQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      type: 'mcq',
      question: '',
      options: ['', '', '', ''],
      altText: '',
      audioDescription: '',
    };
    setQuestions([...questions, newQuestion]);
  };

  const removeQuestion = (id: string) => {
    if (questions.length > 1) {
      setQuestions(questions.filter(q => q.id !== id));
    } else {
      toast.error('Quiz must have at least one question');
    }
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => (q.id === id ? { ...q, ...updates } : q)));
  };

  const updateOption = (questionId: string, optionIndex: number, value: string) => {
    setQuestions(
      questions.map(q =>
        q.id === questionId
          ? { ...q, options: q.options?.map((opt, i) => (i === optionIndex ? value : opt)) }
          : q
      )
    );
  };

  const handleSave = async () => {
    if (!title.trim()) {
      toast.error('Please enter a quiz title');
      return;
    }

    if (!description.trim()) {
      toast.error('Please enter a quiz description');
      return;
    }

    if (!courseId) {
      toast.error('Please select a course');
      return;
    }

    const hasEmptyQuestions = questions.some(q => !q.question.trim());
    if (hasEmptyQuestions) {
      toast.error('All questions must have text');
      return;
    }

    const hasEmptyOptions = questions.some(q => 
      q.type === 'mcq' && q.options?.some(opt => !opt.trim())
    );
    if (hasEmptyOptions) {
      toast.error('All answer options must have text');
      return;
    }

    const hasMissingCorrectAnswer = questions.some(q => 
      q.type === 'mcq' && (q.correctAnswer === undefined || q.correctAnswer === null)
    );
    if (hasMissingCorrectAnswer) {
      toast.error('Please select the correct answer for all questions');
      return;
    }

    setLoading(true);

    try {
      const quizData = {
        title,
        description,
        courseId,
        timeLimit: duration,
        questions: questions.map(q => ({
          question: q.question,
          type: q.type,
          options: q.options || [],
          correctAnswer: q.correctAnswer,
          points: 1
        }))
      };

      await axios.post(`${API_BASE}/quizzes`, quizData, { headers });
      
      toast.success('Quiz created successfully!');
      navigate('/teacher/dashboard');
    } catch (error: any) {
      console.error('Error creating quiz:', error);
      toast.error(error.response?.data?.error || 'Failed to create quiz');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/teacher/dashboard')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold mb-2">Create New Quiz</h1>
        </div>
      </div>
      <p className="text-muted-foreground mb-8">
        Build an accessible quiz with support for alternative text and audio descriptions
      </p>

      <div className="space-y-6">
        {/* Quiz Info */}
        <Card>
          <CardHeader>
            <CardTitle>Quiz Information</CardTitle>
            <CardDescription>Basic details about your quiz</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Quiz Title</Label>
              <Input
                id="title"
                placeholder="e.g., Introduction to Web Accessibility"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the quiz content"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="course">Course</Label>
              <Select value={courseId} onValueChange={setCourseId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map(course => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.name} ({course.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration (minutes)</Label>
              <Input
                id="duration"
                type="number"
                min="5"
                max="180"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Questions */}
        {questions.map((question, index) => (
          <Card key={question.id} className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeQuestion(question.id)}
                  disabled={questions.length === 1}
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Question Type</Label>
                <RadioGroup
                  value={question.type}
                  onValueChange={(value: 'mcq' | 'short-answer') =>
                    updateQuestion(question.id, { type: value })
                  }
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="mcq" id={`mcq-${question.id}`} />
                    <Label htmlFor={`mcq-${question.id}`}>Multiple Choice</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="short-answer" id={`short-${question.id}`} />
                    <Label htmlFor={`short-${question.id}`}>Short Answer</Label>
                  </div>
                </RadioGroup>
              </div>

              <div>
                <Label>Question Text</Label>
                <Textarea
                  placeholder="Enter your question..."
                  value={question.question}
                  onChange={(e) => updateQuestion(question.id, { question: e.target.value })}
                  rows={2}
                />
              </div>

              {question.type === 'mcq' && (
                <>
                  <div className="space-y-2">
                    <Label>Answer Options</Label>
                    {question.options?.map((option, optIndex) => (
                      <Input
                        key={optIndex}
                        placeholder={`Option ${optIndex + 1}`}
                        value={option}
                        onChange={(e) => updateOption(question.id, optIndex, e.target.value)}
                      />
                    ))}
                  </div>
                  
                  <div>
                    <Label>Correct Answer</Label>
                    <Select 
                      value={question.correctAnswer?.toString() || '0'} 
                      onValueChange={(value) => updateQuestion(question.id, { correctAnswer: parseInt(value) })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select correct answer" />
                      </SelectTrigger>
                      <SelectContent>
                        {question.options?.map((option, optIndex) => (
                          <SelectItem key={optIndex} value={optIndex.toString()}>
                            Option {optIndex + 1}: {option || '(empty)'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              <div className="grid md:grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <Label className="text-sm text-muted-foreground">
                    Alternative Text (for screen readers)
                  </Label>
                  <Input
                    placeholder="Describe any visual elements..."
                    value={question.altText || ''}
                    onChange={(e) => updateQuestion(question.id, { altText: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">
                    Audio Description
                  </Label>
                  <Input
                    placeholder="Additional audio context..."
                    value={question.audioDescription || ''}
                    onChange={(e) => updateQuestion(question.id, { audioDescription: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        <Button variant="outline" onClick={addQuestion} className="w-full">
          <PlusCircle className="h-4 w-4 mr-2" />
          Add Question
        </Button>

        {/* Actions */}
        <div className="flex gap-4 justify-end">
          <Button variant="outline" onClick={() => navigate('/teacher/dashboard')} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? 'Creating...' : 'Save Quiz'}
          </Button>
        </div>
      </div>
    </div>
  );
};
