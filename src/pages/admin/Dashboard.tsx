import React, { useState, useEffect } from 'react';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner, LoadingSkeleton } from '@/components/ui/loading-spinner';
import { toast } from 'sonner';
import { Navigate } from 'react-router-dom';
import axios from 'axios';

const API_BASE = `http://localhost:${localStorage.getItem('serverPort') || '3001'}/api`;

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3 }
};

interface College {
  id: string;
  name: string;
  code: string;
  address: string;
  createdAt: string;
}

interface Course {
  id: string;
  name: string;
  code: string;
  collegeId: string;
  description: string;
  teacherIds: string[];
  studentIds: string[];
}

interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  collegeId?: string;
  courseIds?: string[];
  disabilityType?: string;
  verificationStatus?: string;
  accessibilityFeatures?: any;
}

interface AdminStats {
  totalColleges: number;
  totalCourses: number;
  totalUsers: number;
  totalTeachers: number;
  totalStudents: number;
  verifiedStudents: number;
  disabilityBreakdown: Record<string, number>;
}

export const AdminDashboard = () => {
  const { profile, isAuthenticated } = useAccessibility();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [colleges, setColleges] = useState<College[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedCollege, setSelectedCollege] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Dialogs state
  const [collegeDialog, setCollegeDialog] = useState(false);
  const [courseDialog, setCourseDialog] = useState(false);
  const [userDialog, setUserDialog] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form states
  const [collegeForm, setCollegeForm] = useState({ name: '', code: '', address: '' });
  const [courseForm, setCourseForm] = useState({ name: '', code: '', collegeId: '', description: '' });
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student' as 'student' | 'teacher',
    collegeId: '',
    courseIds: [] as string[],
    disabilityType: 'none',
    verificationStatus: 'none',
    accessibilityFeatures: {
      tts: false,
      stt: false,
      dyslexicFont: false,
      highContrast: false,
      extraTime: false,
      keyboardOnly: false
    }
  });

  // Check if user is admin
  if (!isAuthenticated || profile?.role !== 'admin') {
    return <Navigate to="/auth" replace />;
  }

  // Helper to get headers with current token
  const getHeaders = () => {
    const token = localStorage.getItem('token');
    return { Authorization: `Bearer ${token}` };
  };

  // Fetch data
  useEffect(() => {
    fetchStats();
    fetchColleges();
    fetchCourses(); // Fetch all courses initially
    fetchUsers();
  }, []);

  useEffect(() => {
    if (selectedCollege) {
      fetchCourses(selectedCollege);
    }
  }, [selectedCollege]);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_BASE}/admin/stats`, { headers: getHeaders() });
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch statistics');
    }
  };

  const fetchColleges = async () => {
    try {
      const response = await axios.get(`${API_BASE}/admin/colleges`, { headers: getHeaders() });
      setColleges(response.data);
    } catch (error) {
      toast.error('Failed to fetch colleges');
    }
  };

  const fetchCourses = async (collegeId?: string) => {
    try {
      const url = collegeId 
        ? `${API_BASE}/admin/courses?collegeId=${collegeId}`
        : `${API_BASE}/admin/courses`;
      const response = await axios.get(url, { headers: getHeaders() });
      setCourses(response.data);
    } catch (error) {
      toast.error('Failed to fetch courses');
    }
  };

  const fetchUsers = async (filters: any = {}) => {
    try {
      const params = new URLSearchParams(filters).toString();
      const response = await axios.get(`${API_BASE}/admin/users${params ? '?' + params : ''}`, { headers: getHeaders() });
      setUsers(response.data);
    } catch (error) {
      toast.error('Failed to fetch users');
    }
  };

  // Create College
  const handleCreateCollege = async () => {
    if (!collegeForm.name || !collegeForm.code) {
      toast.error('Name and code are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/admin/colleges`, collegeForm, { headers: getHeaders() });
      toast.success('College created successfully');
      setCollegeDialog(false);
      setCollegeForm({ name: '', code: '', address: '' });
      fetchColleges();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create college');
    } finally {
      setLoading(false);
    }
  };

  // Delete College
  const handleDeleteCollege = async (collegeId: string) => {
    if (!confirm('Are you sure you want to delete this college? This will also affect all associated courses and users.')) return;

    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/admin/colleges/${collegeId}`, { headers: getHeaders() });
      toast.success('College deleted successfully');
      fetchColleges();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete college');
    } finally {
      setLoading(false);
    }
  };

  // Create Course
  const handleCreateCourse = async () => {
    if (!courseForm.name || !courseForm.code || !courseForm.collegeId) {
      toast.error('Name, code, and college are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/admin/courses`, courseForm, { headers: getHeaders() });
      toast.success('Course created successfully');
      setCourseDialog(false);
      setCourseForm({ name: '', code: '', collegeId: '', description: '' });
      fetchCourses(courseForm.collegeId);
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  // Delete Course
  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? This will affect all associated teachers and students.')) return;

    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/admin/courses/${courseId}`, { headers: getHeaders() });
      toast.success('Course deleted successfully');
      fetchCourses(selectedCollege);
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete course');
    } finally {
      setLoading(false);
    }
  };

  // Create User
  const handleCreateUser = async () => {
    if (!userForm.name || !userForm.email || !userForm.password || !userForm.collegeId) {
      toast.error('Name, email, password, and college are required');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/admin/users`, userForm, { headers: getHeaders() });
      toast.success(`${userForm.role === 'teacher' ? 'Teacher' : 'Student'} created successfully`);
      setUserDialog(false);
      setUserForm({
        name: '',
        email: '',
        password: '',
        role: 'student',
        collegeId: '',
        courseIds: [],
        disabilityType: 'none',
        verificationStatus: 'none',
        accessibilityFeatures: {
          tts: false,
          stt: false,
          dyslexicFont: false,
          highContrast: false,
          extraTime: false,
          keyboardOnly: false
        }
      });
      fetchUsers();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to create user');
    } finally {
      setLoading(false);
    }
  };

  // Open edit dialog
  const handleEditUser = (user: User) => {
    fetchCourses(); // Fetch all courses when editing
    setEditUser(user);
    setIsEditMode(true);
    setUserForm({
      name: user.name,
      email: user.email,
      password: '', // Don't pre-fill password
      role: user.role as 'student' | 'teacher',
      collegeId: user.collegeId || '',
      courseIds: user.courseIds || [],
      disabilityType: user.disabilityType || 'none',
      verificationStatus: user.verificationStatus || 'none',
      accessibilityFeatures: user.accessibilityFeatures || {
        tts: false,
        stt: false,
        dyslexicFont: false,
        highContrast: false,
        extraTime: false,
        keyboardOnly: false
      }
    });
    setUserDialog(true);
  };

  // Update existing user
  const handleUpdateExistingUser = async () => {
    if (!editUser || !userForm.name || !userForm.email || !userForm.collegeId) {
      toast.error('Name, email, and college are required');
      return;
    }

    setLoading(true);
    try {
      const updateData: any = {
        name: userForm.name,
        email: userForm.email,
        collegeId: userForm.collegeId,
        courseIds: userForm.courseIds,
        disabilityType: userForm.disabilityType,
        verificationStatus: userForm.verificationStatus,
        verified: userForm.verificationStatus === 'verified',
        accessibilityFeatures: userForm.accessibilityFeatures
      };
      
      // Only include password if it's provided
      if (userForm.password) {
        updateData.password = userForm.password;
      }

      await axios.put(`${API_BASE}/admin/users/${editUser.id}`, updateData, { headers: getHeaders() });
      toast.success('User updated successfully');
      setUserDialog(false);
      setIsEditMode(false);
      setEditUser(null);
      setUserForm({
        name: '',
        email: '',
        password: '',
        role: 'student',
        collegeId: '',
        courseIds: [],
        disabilityType: 'none',
        verificationStatus: 'none',
        accessibilityFeatures: {
          tts: false,
          stt: false,
          dyslexicFont: false,
          highContrast: false,
          extraTime: false,
          keyboardOnly: false
        }
      });
      fetchUsers();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  // Handle save based on mode
  const handleSaveUser = () => {
    if (isEditMode) {
      handleUpdateExistingUser();
    } else {
      handleCreateUser();
    }
  };

  // Update user verification and features
  const handleUpdateUser = async (userId: string, updates: any) => {
    setLoading(true);
    try {
      await axios.put(`${API_BASE}/admin/users/${userId}`, updates, { headers: getHeaders() });
      toast.success('User updated successfully');
      fetchUsers();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to update user');
    } finally {
      setLoading(false);
    }
  };

  // Delete user
  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user?')) return;

    setLoading(true);
    try {
      await axios.delete(`${API_BASE}/admin/users/${userId}`, { headers: getHeaders() });
      toast.success('User deleted successfully');
      fetchUsers();
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to delete user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-3xl font-bold mb-6 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Admin Dashboard
        </h1>
      </motion.div>

      {/* Statistics */}
      {!stats ? (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <LoadingSkeleton className="h-4 w-24" />
              </CardHeader>
              <CardContent>
                <LoadingSkeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6"
          initial="initial"
          animate="animate"
          variants={{
            animate: {
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
        >
          {[
            { title: 'Total Colleges', value: stats.totalColleges },
            { title: 'Total Courses', value: stats.totalCourses },
            { title: 'Total Teachers', value: stats.totalTeachers },
            { title: 'Total Students', value: stats.totalStudents, subtitle: `${stats.verifiedStudents} verified` }
          ].map((stat, index) => (
            <motion.div key={index} variants={fadeInUp}>
              <Card className="hover:shadow-lg transition-all hover:-translate-y-1">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  {stat.subtitle && (
                    <p className="text-xs text-muted-foreground">{stat.subtitle}</p>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="colleges" className="space-y-4">
        <TabsList>
          <TabsTrigger value="colleges">Colleges</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="teachers">Teachers</TabsTrigger>
          <TabsTrigger value="students">Students</TabsTrigger>
        </TabsList>

        {/* Colleges Tab */}
        <TabsContent value="colleges" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Manage Colleges</CardTitle>
                <Dialog open={collegeDialog} onOpenChange={setCollegeDialog}>
                  <DialogTrigger asChild>
                    <Button>Add College</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New College</DialogTitle>
                      <DialogDescription>
                        Add a new college/institution to the system
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="college-name">College Name</Label>
                        <Input
                          id="college-name"
                          value={collegeForm.name}
                          onChange={(e) => setCollegeForm({ ...collegeForm, name: e.target.value })}
                          placeholder="Enter college name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="college-code">College Code</Label>
                        <Input
                          id="college-code"
                          value={collegeForm.code}
                          onChange={(e) => setCollegeForm({ ...collegeForm, code: e.target.value })}
                          placeholder="e.g., MIT, UCLA"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="college-address">Address</Label>
                        <Input
                          id="college-address"
                          value={collegeForm.address}
                          onChange={(e) => setCollegeForm({ ...collegeForm, address: e.target.value })}
                          placeholder="Enter address"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateCollege} disabled={loading}>
                        {loading ? 'Creating...' : 'Create College'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {colleges.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-muted-foreground">
                        No colleges found. Create one to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    colleges.map((college) => (
                      <TableRow key={college.id}>
                        <TableCell className="font-medium">{college.code}</TableCell>
                        <TableCell>{college.name}</TableCell>
                        <TableCell>{college.address}</TableCell>
                        <TableCell>{new Date(college.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteCollege(college.id)}
                            disabled={loading}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Courses Tab */}
        <TabsContent value="courses" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Manage Courses</CardTitle>
                  <CardDescription>
                    <Select value={selectedCollege || "all"} onValueChange={(value) => setSelectedCollege(value === "all" ? "" : value)}>
                      <SelectTrigger className="w-[200px] mt-2">
                        <SelectValue placeholder="Filter by college" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Colleges</SelectItem>
                        {colleges.map((college) => (
                          <SelectItem key={college.id} value={college.id}>
                            {college.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </CardDescription>
                </div>
                <Dialog open={courseDialog} onOpenChange={setCourseDialog}>
                  <DialogTrigger asChild>
                    <Button>Add Course</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Create New Course</DialogTitle>
                      <DialogDescription>
                        Add a new course/section to a college
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="course-college">College</Label>
                        <Select
                          value={courseForm.collegeId}
                          onValueChange={(value) => setCourseForm({ ...courseForm, collegeId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select college" />
                          </SelectTrigger>
                          <SelectContent>
                            {colleges.map((college) => (
                              <SelectItem key={college.id} value={college.id}>
                                {college.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="course-name">Course Name</Label>
                        <Input
                          id="course-name"
                          value={courseForm.name}
                          onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                          placeholder="e.g., Computer Science 101"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="course-code">Course Code</Label>
                        <Input
                          id="course-code"
                          value={courseForm.code}
                          onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                          placeholder="e.g., CS101"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="course-desc">Description</Label>
                        <Input
                          id="course-desc"
                          value={courseForm.description}
                          onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                          placeholder="Course description"
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateCourse} disabled={loading}>
                        {loading ? 'Creating...' : 'Create Course'}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Code</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Teachers</TableHead>
                    <TableHead>Students</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {courses.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        {selectedCollege ? 'No courses found for this college.' : 'Select a college or create a course.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    courses.map((course) => (
                      <TableRow key={course.id}>
                        <TableCell className="font-medium">{course.code}</TableCell>
                        <TableCell>{course.name}</TableCell>
                        <TableCell>{course.description}</TableCell>
                        <TableCell>{course.teacherIds?.length || 0}</TableCell>
                        <TableCell>{course.studentIds?.length || 0}</TableCell>
                        <TableCell>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteCourse(course.id)}
                            disabled={loading}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Teachers Tab */}
        <TabsContent value="teachers" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Manage Teachers</CardTitle>
                <Dialog open={userDialog && userForm.role === 'teacher'} onOpenChange={(open) => {
                  setUserDialog(open);
                  if (!open) {
                    setIsEditMode(false);
                    setEditUser(null);
                  }
                  if (open) {
                    fetchCourses(); // Fetch all courses when dialog opens
                    if (!isEditMode) setUserForm({ ...userForm, role: 'teacher' });
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button onClick={() => {
                      setIsEditMode(false);
                      fetchCourses(); // Fetch all courses
                      setUserForm({ ...userForm, role: 'teacher' });
                    }}>
                      Add Teacher
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{isEditMode ? 'Edit Teacher' : 'Create New Teacher'}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input
                            value={userForm.name}
                            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                            placeholder="Teacher name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            type="email"
                            value={userForm.email}
                            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                            placeholder="email@example.com"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Password {isEditMode && <span className="text-xs text-muted-foreground">(leave empty to keep current)</span>}</Label>
                        <Input
                          type="password"
                          value={userForm.password}
                          onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                          placeholder={isEditMode ? "Enter new password" : "Password"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>College</Label>
                        <Select
                          value={userForm.collegeId}
                          onValueChange={(value) => setUserForm({ ...userForm, collegeId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select college" />
                          </SelectTrigger>
                          <SelectContent>
                            {colleges.map((college) => (
                              <SelectItem key={college.id} value={college.id}>
                                {college.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Assign Courses</Label>
                        <div className="border rounded p-2 max-h-40 overflow-y-auto">
                          {courses.filter(c => c.collegeId === userForm.collegeId).length === 0 ? (
                            <p className="text-sm text-muted-foreground text-center py-2">
                              {userForm.collegeId ? 'No courses available for this college. Create courses first.' : 'Select a college first'}
                            </p>
                          ) : (
                            courses.filter(c => c.collegeId === userForm.collegeId).map((course) => (
                              <div key={course.id} className="flex items-center space-x-2 py-1">
                                <Checkbox
                                  checked={userForm.courseIds.includes(course.id)}
                                  onCheckedChange={(checked) => {
                                    if (checked) {
                                      setUserForm({
                                        ...userForm,
                                        courseIds: [...userForm.courseIds, course.id]
                                      });
                                    } else {
                                      setUserForm({
                                        ...userForm,
                                        courseIds: userForm.courseIds.filter(id => id !== course.id)
                                      });
                                    }
                                  }}
                                />
                                <Label className="cursor-pointer">{course.name} ({course.code})</Label>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleSaveUser} disabled={loading}>
                        {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Teacher' : 'Create Teacher')}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Courses</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => u.role === 'teacher').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">
                        No teachers found. Add one to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.filter(u => u.role === 'teacher').map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.courseIds?.length || 0} courses</TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditUser(user)}
                              disabled={loading}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={loading}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Students Tab */}
        <TabsContent value="students" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Manage Students</CardTitle>
                <Dialog open={userDialog && userForm.role === 'student'} onOpenChange={(open) => {
                  setUserDialog(open);
                  if (!open) {
                    setIsEditMode(false);
                    setEditUser(null);
                  }
                  if (open) {
                    fetchCourses(); // Fetch all courses when dialog opens
                    if (!isEditMode) setUserForm({ ...userForm, role: 'student' });
                  }
                }}>
                  <DialogTrigger asChild>
                    <Button onClick={() => {
                      setIsEditMode(false);
                      fetchCourses(); // Fetch all courses
                      setUserForm({ ...userForm, role: 'student' });
                    }}>
                      Add Student
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>{isEditMode ? 'Edit Student' : 'Create New Student'}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input
                            value={userForm.name}
                            onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
                            placeholder="Student name"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Email</Label>
                          <Input
                            type="email"
                            value={userForm.email}
                            onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                            placeholder="email@example.com"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Password {isEditMode && <span className="text-xs text-muted-foreground">(leave empty to keep current)</span>}</Label>
                        <Input
                          type="password"
                          value={userForm.password}
                          onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                          placeholder={isEditMode ? "Enter new password" : "Password"}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>College</Label>
                        <Select
                          value={userForm.collegeId}
                          onValueChange={(value) => setUserForm({ ...userForm, collegeId: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select college" />
                          </SelectTrigger>
                          <SelectContent>
                            {colleges.map((college) => (
                              <SelectItem key={college.id} value={college.id}>
                                {college.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Assign Courses</Label>
                        <div className="border rounded p-2 max-h-40 overflow-y-auto">
                          {courses.filter(c => c.collegeId === userForm.collegeId).map((course) => (
                            <div key={course.id} className="flex items-center space-x-2 py-1">
                              <Checkbox
                                checked={userForm.courseIds.includes(course.id)}
                                onCheckedChange={(checked) => {
                                  if (checked) {
                                    setUserForm({
                                      ...userForm,
                                      courseIds: [...userForm.courseIds, course.id]
                                    });
                                  } else {
                                    setUserForm({
                                      ...userForm,
                                      courseIds: userForm.courseIds.filter(id => id !== course.id)
                                    });
                                  }
                                }}
                              />
                              <Label className="cursor-pointer">{course.name} ({course.code})</Label>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Disability and Verification */}
                      <div className="border-t pt-4">
                        <h3 className="font-semibold mb-3">Accessibility Configuration</h3>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Disability Type</Label>
                            <Select
                              value={userForm.disabilityType || "none"}
                              onValueChange={(value) => setUserForm({ ...userForm, disabilityType: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select disability type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">None</SelectItem>
                                <SelectItem value="dyslexia">Dyslexia</SelectItem>
                                <SelectItem value="low-vision">Low Vision</SelectItem>
                                <SelectItem value="hearing">Hearing Impairment</SelectItem>
                                <SelectItem value="motor">Motor Disability</SelectItem>
                                <SelectItem value="adhd">ADHD</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Verification Status</Label>
                            <Select
                              value={userForm.verificationStatus || "none"}
                              onValueChange={(value) => setUserForm({ ...userForm, verificationStatus: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select verification status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">None</SelectItem>
                                <SelectItem value="verified">Verified</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        
                        {/* Accessibility Features */}
                        {userForm.verificationStatus === 'verified' && (
                          <div className="mt-4 space-y-3">
                            <Label className="text-base font-semibold">Enable Accessibility Features</Label>
                            <p className="text-sm text-muted-foreground">Select features to enable for this verified student</p>
                            
                            {/* Core Features */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-muted-foreground">Core Features</Label>
                              <div className="grid grid-cols-2 gap-2">
                                {[
                                  { key: 'tts', label: 'Text-to-Speech', description: 'Read questions aloud' },
                                  { key: 'stt', label: 'Speech-to-Text', description: 'Voice input for answers' },
                                  { key: 'extraTime', label: 'Extra Time (50%)', description: 'Extended exam duration' },
                                  { key: 'keyboardOnly', label: 'Keyboard Navigation', description: 'Full keyboard support' },
                                ].map(({ key, label, description }) => (
                                  <div key={key} className="flex items-start space-x-2 p-2 rounded border">
                                    <Checkbox
                                      checked={userForm.accessibilityFeatures[key as keyof typeof userForm.accessibilityFeatures]}
                                      onCheckedChange={(checked) => {
                                        setUserForm({
                                          ...userForm,
                                          accessibilityFeatures: {
                                            ...userForm.accessibilityFeatures,
                                            [key]: checked
                                          }
                                        });
                                      }}
                                    />
                                    <div className="flex-1">
                                      <Label className="cursor-pointer text-sm font-medium">{label}</Label>
                                      <p className="text-xs text-muted-foreground">{description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Visual Features */}
                            <div className="space-y-2">
                              <Label className="text-sm font-medium text-muted-foreground">Visual Enhancements</Label>
                              <div className="grid grid-cols-2 gap-2">
                                {[
                                  { key: 'dyslexicFont', label: 'Dyslexic Font', description: 'OpenDyslexic typeface' },
                                  { key: 'highContrast', label: 'High Contrast', description: 'Enhanced text visibility' },
                                  { key: 'darkMode', label: 'Dark Mode', description: 'Reduced eye strain' },
                                  { key: 'lineFocusMode', label: 'Line Focus Mode', description: 'Highlight current line' },
                                  { key: 'screenMagnifier', label: 'Screen Magnifier', description: 'Zoom functionality' },
                                ].map(({ key, label, description }) => (
                                  <div key={key} className="flex items-start space-x-2 p-2 rounded border">
                                    <Checkbox
                                      checked={userForm.accessibilityFeatures[key as keyof typeof userForm.accessibilityFeatures]}
                                      onCheckedChange={(checked) => {
                                        setUserForm({
                                          ...userForm,
                                          accessibilityFeatures: {
                                            ...userForm.accessibilityFeatures,
                                            [key]: checked
                                          }
                                        });
                                      }}
                                    />
                                    <div className="flex-1">
                                      <Label className="cursor-pointer text-sm font-medium">{label}</Label>
                                      <p className="text-xs text-muted-foreground">{description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleSaveUser} disabled={loading}>
                        {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Student' : 'Create Student')}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Courses</TableHead>
                    <TableHead>Disability</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => u.role === 'student').length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground">
                        No students found. Add one to get started.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.filter(u => u.role === 'student').map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>{user.name}</TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>{user.courseIds?.length || 0} courses</TableCell>
                        <TableCell>
                          {user.disabilityType && user.disabilityType !== 'none' ? (
                            <Badge variant="secondary">{user.disabilityType}</Badge>
                          ) : (
                            <span className="text-muted-foreground">None</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {user.verificationStatus === 'verified' ? (
                            <Badge variant="default">Verified</Badge>
                          ) : user.verificationStatus === 'pending' ? (
                            <Badge variant="secondary">Pending</Badge>
                          ) : (
                            <span className="text-muted-foreground">Not Verified</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditUser(user)}
                              disabled={loading}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteUser(user.id)}
                              disabled={loading}
                            >
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
