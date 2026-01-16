import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useAccessibility } from '@/contexts/AccessibilityContext';
import { CheckCircle2, PlayCircle, Info, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const StudentProfile: React.FC = () => {
  const { profile, features } = useAccessibility();
  const navigate = useNavigate();

  const getStatusDisplay = () => {
    if (!profile) return null;

    if (profile.verificationStatus === 'verified') {
      return (
        <Badge className="bg-verified text-verified-foreground">
          <CheckCircle2 className="h-3 w-3 mr-1" />
          Verified
        </Badge>
      );
    }

    // Don't show "not verified" or any other status
    return null;
  };

  const getEnabledFeatures = () => {
    if (!features) return [];
    return Object.entries(features)
      .filter(([_, value]) => value === true)
      .map(([key]) => key);
  };

  return (
    <div className="container max-w-4xl py-8 animate-fade-in">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/student/dashboard')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold mb-2">Student Profile</h1>
        </div>
      </div>
      <p className="text-muted-foreground mb-8">
        View your profile information and accessibility settings
      </p>

      <div className="grid gap-6">
        {/* Profile Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Profile Information</CardTitle>
              {getStatusDisplay()}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-sm text-muted-foreground">Name</Label>
                <p className="font-medium">{profile?.name}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Email</Label>
                <p className="font-medium">{profile?.email}</p>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Role</Label>
                <p className="font-medium capitalize">{profile?.role}</p>
              </div>
              {profile?.verificationStatus === 'verified' && profile?.disabilityType !== 'none' && (
                <div>
                  <Label className="text-sm text-muted-foreground">Disability Type</Label>
                  <p className="font-medium capitalize">
                    {profile?.disabilityType.replace('-', ' ')}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Accessibility Features Card (only show if verified) */}
        {profile?.verificationStatus === 'verified' && (
          <>
            <Card>
              <CardHeader>
                <CardTitle>Active Accessibility Features</CardTitle>
                <CardDescription>
                  Features enabled for your account by the administrator
                </CardDescription>
              </CardHeader>
              <CardContent>
                {getEnabledFeatures().length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {getEnabledFeatures().map((feature) => (
                      <Badge key={feature} variant="secondary">
                        {feature.replace(/([A-Z])/g, ' $1').trim()}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    No special accessibility features are currently enabled.
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="bg-primary/5 border-primary/20">
              <CardHeader>
                <CardTitle>Try Your Accessibility Settings</CardTitle>
                <CardDescription>
                  Launch a practice quiz to test your accessibility features
                </CardDescription>
              </CardHeader>
              <CardContent className="flex items-center justify-between gap-4 flex-wrap">
                <p className="text-sm text-muted-foreground">
                  Practice without affecting your real exam scores.
                </p>
                <Button onClick={() => navigate('/student/exam/practice')}>
                  <PlayCircle className="h-4 w-4 mr-2" /> Start Practice Quiz
                </Button>
              </CardContent>
            </Card>
          </>
        )}

        {/* Info Card for non-verified students */}
        {profile?.verificationStatus !== 'verified' && (
          <Card className="border-blue-200 bg-blue-50/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-600" />
                <CardTitle>Accessibility Features</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                If you require accessibility accommodations, please contact your institution administrator 
                to verify your eligibility and enable appropriate features.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};