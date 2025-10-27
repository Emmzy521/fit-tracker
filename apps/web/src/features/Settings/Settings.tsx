import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Activity, 
  Target, 
  Save,
  Edit3,
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Weight,
  Ruler,
  Heart,
  Zap,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Smartphone,
  Laptop,
  Monitor,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Settings as SettingsIcon
} from 'lucide-react';

interface SettingsProps {
  isDarkMode: boolean;
  toggleTheme: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ isDarkMode, toggleTheme }) => {
  const [activeTab, setActiveTab] = useState('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [settings, setSettings] = useState({
    // Profile Settings
    profile: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john.doe@example.com',
      phone: '+1 (555) 123-4567',
      dateOfBirth: '1990-01-15',
      location: 'New York, NY',
      bio: 'Fitness enthusiast passionate about strength training and healthy living.',
      profilePicture: null,
    },
    // Fitness Goals
    fitness: {
      weight: 75,
      height: 180,
      targetWeight: 70,
      activityLevel: 'moderate',
      primaryGoal: 'weight_loss',
      weeklyGoal: 3,
      experienceLevel: 'intermediate',
    },
    // App Preferences
    preferences: {
      theme: isDarkMode ? 'dark' : 'light',
      language: 'en',
      units: 'metric',
      notifications: {
        workoutReminders: true,
        achievementAlerts: true,
        weeklyReports: true,
        socialUpdates: false,
        marketingEmails: false,
      },
      privacy: {
        profileVisibility: 'public',
        workoutSharing: 'friends',
        progressSharing: 'private',
        dataExport: true,
      },
    },
    // Notification Settings
    notifications: {
      email: {
        workoutReminders: true,
        achievementAlerts: true,
        weeklyReports: true,
        socialUpdates: false,
        marketingEmails: false,
      },
      push: {
        workoutReminders: true,
        achievementAlerts: true,
        socialUpdates: true,
        marketingEmails: false,
      },
      sms: {
        workoutReminders: false,
        achievementAlerts: false,
        emergencyAlerts: true,
      },
    },
  });

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'fitness', label: 'Fitness Goals', icon: Target },
    { id: 'preferences', label: 'Preferences', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy', icon: Shield },
    { id: 'account', label: 'Account', icon: SettingsIcon },
  ];

  const activityLevels = [
    { value: 'sedentary', label: 'Sedentary (little to no exercise)' },
    { value: 'light', label: 'Light (light exercise 1-3 days/week)' },
    { value: 'moderate', label: 'Moderate (moderate exercise 3-5 days/week)' },
    { value: 'active', label: 'Active (hard exercise 6-7 days/week)' },
    { value: 'very_active', label: 'Very Active (very hard exercise, physical job)' },
  ];

  const primaryGoals = [
    { value: 'weight_loss', label: 'Weight Loss' },
    { value: 'muscle_gain', label: 'Muscle Gain' },
    { value: 'maintenance', label: 'Maintenance' },
    { value: 'endurance', label: 'Endurance' },
    { value: 'strength', label: 'Strength' },
  ];

  const experienceLevels = [
    { value: 'beginner', label: 'Beginner (0-6 months)' },
    { value: 'intermediate', label: 'Intermediate (6 months - 2 years)' },
    { value: 'advanced', label: 'Advanced (2+ years)' },
  ];

  const handleInputChange = (section: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [field]: value,
      },
    }));
  };

  const handleNestedInputChange = (section: string, subsection: string, field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev],
        [subsection]: {
          ...(prev[section as keyof typeof prev] as any)[subsection],
          [field]: value,
        },
      },
    }));
  };

  const handleSave = () => {
    // In a real app, this would save to a database
    console.log('Settings saved:', settings);
    setIsEditing(false);
    // Show success message
  };

  const handleExportData = () => {
    // In a real app, this would export user data
    console.log('Exporting user data...');
  };

  const handleDeleteAccount = () => {
    // In a real app, this would show a confirmation dialog
    console.log('Account deletion requested...');
  };

  const renderProfileSettings = () => (
    <div className="space-y-6">
      {/* Profile Picture */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Camera className="w-5 h-5 mr-2" />
            Profile Picture
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-10 h-10 text-gray-400" />
            </div>
            <div className="space-y-2">
              <Button variant="outline" size="sm">
                <Camera className="w-4 h-4 mr-2" />
                Change Photo
              </Button>
              <p className="text-sm text-muted-foreground">
                JPG, PNG or GIF. Max size 2MB.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="w-5 h-5 mr-2" />
            Personal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={settings.profile.firstName}
                onChange={(e) => handleInputChange('profile', 'firstName', e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={settings.profile.lastName}
                onChange={(e) => handleInputChange('profile', 'lastName', e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={settings.profile.email}
                onChange={(e) => handleInputChange('profile', 'email', e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={settings.profile.phone}
                onChange={(e) => handleInputChange('profile', 'phone', e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                value={settings.profile.dateOfBirth}
                onChange={(e) => handleInputChange('profile', 'dateOfBirth', e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={settings.profile.location}
                onChange={(e) => handleInputChange('profile', 'location', e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="bio">Bio</Label>
            <textarea
              id="bio"
              className="w-full p-3 border border-input rounded-md resize-none"
              rows={3}
              value={settings.profile.bio}
              onChange={(e) => handleInputChange('profile', 'bio', e.target.value)}
              disabled={!isEditing}
              placeholder="Tell us about yourself..."
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderFitnessSettings = () => (
    <div className="space-y-6">
      {/* Physical Stats */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Weight className="w-5 h-5 mr-2" />
            Physical Stats
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="weight">Current Weight (kg)</Label>
              <Input
                id="weight"
                type="number"
                value={settings.fitness.weight}
                onChange={(e) => handleInputChange('fitness', 'weight', parseFloat(e.target.value))}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="height">Height (cm)</Label>
              <Input
                id="height"
                type="number"
                value={settings.fitness.height}
                onChange={(e) => handleInputChange('fitness', 'height', parseFloat(e.target.value))}
                disabled={!isEditing}
              />
            </div>
            <div>
              <Label htmlFor="targetWeight">Target Weight (kg)</Label>
              <Input
                id="targetWeight"
                type="number"
                value={settings.fitness.targetWeight}
                onChange={(e) => handleInputChange('fitness', 'targetWeight', parseFloat(e.target.value))}
                disabled={!isEditing}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fitness Goals */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Target className="w-5 h-5 mr-2" />
            Fitness Goals
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="primaryGoal">Primary Goal</Label>
            <select
              id="primaryGoal"
              className="w-full p-3 border border-input rounded-md"
              value={settings.fitness.primaryGoal}
              onChange={(e) => handleInputChange('fitness', 'primaryGoal', e.target.value)}
              disabled={!isEditing}
            >
              {primaryGoals.map((goal) => (
                <option key={goal.value} value={goal.value}>
                  {goal.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="activityLevel">Activity Level</Label>
            <select
              id="activityLevel"
              className="w-full p-3 border border-input rounded-md"
              value={settings.fitness.activityLevel}
              onChange={(e) => handleInputChange('fitness', 'activityLevel', e.target.value)}
              disabled={!isEditing}
            >
              {activityLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="experienceLevel">Experience Level</Label>
            <select
              id="experienceLevel"
              className="w-full p-3 border border-input rounded-md"
              value={settings.fitness.experienceLevel}
              onChange={(e) => handleInputChange('fitness', 'experienceLevel', e.target.value)}
              disabled={!isEditing}
            >
              {experienceLevels.map((level) => (
                <option key={level.value} value={level.value}>
                  {level.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="weeklyGoal">Weekly Workout Goal</Label>
            <Input
              id="weeklyGoal"
              type="number"
              value={settings.fitness.weeklyGoal}
              onChange={(e) => handleInputChange('fitness', 'weeklyGoal', parseInt(e.target.value))}
              disabled={!isEditing}
              placeholder="Number of workouts per week"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderPreferences = () => (
    <div className="space-y-6">
      {/* Theme Settings */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Palette className="w-5 h-5 mr-2" />
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Theme</Label>
              <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
            </div>
            <Button
              variant="outline"
              onClick={toggleTheme}
              className="flex items-center"
            >
              {isDarkMode ? <Sun className="w-4 h-4 mr-2" /> : <Moon className="w-4 h-4 mr-2" />}
              {isDarkMode ? 'Light Mode' : 'Dark Mode'}
            </Button>
          </div>

          <div>
            <Label htmlFor="language">Language</Label>
            <select
              id="language"
              className="w-full p-3 border border-input rounded-md"
              value={settings.preferences.language}
              onChange={(e) => handleInputChange('preferences', 'language', e.target.value)}
              disabled={!isEditing}
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
            </select>
          </div>

          <div>
            <Label htmlFor="units">Units</Label>
            <select
              id="units"
              className="w-full p-3 border border-input rounded-md"
              value={settings.preferences.units}
              onChange={(e) => handleInputChange('preferences', 'units', e.target.value)}
              disabled={!isEditing}
            >
              <option value="metric">Metric (kg, cm)</option>
              <option value="imperial">Imperial (lbs, ft)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Settings */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Shield className="w-5 h-5 mr-2" />
            Privacy
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="profileVisibility">Profile Visibility</Label>
            <select
              id="profileVisibility"
              className="w-full p-3 border border-input rounded-md"
              value={settings.preferences.privacy.profileVisibility}
              onChange={(e) => handleNestedInputChange('preferences', 'privacy', 'profileVisibility', e.target.value)}
              disabled={!isEditing}
            >
              <option value="public">Public</option>
              <option value="friends">Friends Only</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div>
            <Label htmlFor="workoutSharing">Workout Sharing</Label>
            <select
              id="workoutSharing"
              className="w-full p-3 border border-input rounded-md"
              value={settings.preferences.privacy.workoutSharing}
              onChange={(e) => handleNestedInputChange('preferences', 'privacy', 'workoutSharing', e.target.value)}
              disabled={!isEditing}
            >
              <option value="public">Public</option>
              <option value="friends">Friends Only</option>
              <option value="private">Private</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Data Export</Label>
              <p className="text-sm text-muted-foreground">Allow data export</p>
            </div>
            <Button
              variant="outline"
              onClick={handleExportData}
              className="flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderNotifications = () => (
    <div className="space-y-6">
      {/* Email Notifications */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Email Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(settings.notifications.email).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <Label className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                <p className="text-sm text-muted-foreground">
                  {key === 'workoutReminders' && 'Get reminded about your scheduled workouts'}
                  {key === 'achievementAlerts' && 'Be notified when you unlock achievements'}
                  {key === 'weeklyReports' && 'Receive weekly progress reports'}
                  {key === 'socialUpdates' && 'Get updates from your fitness community'}
                  {key === 'marketingEmails' && 'Receive promotional content and tips'}
                </p>
              </div>
              <Button
                variant={value ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleNestedInputChange('notifications', 'email', key, !value)}
                disabled={!isEditing}
              >
                {value ? 'On' : 'Off'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Push Notifications */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Smartphone className="w-5 h-5 mr-2" />
            Push Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(settings.notifications.push).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div>
                <Label className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</Label>
                <p className="text-sm text-muted-foreground">
                  {key === 'workoutReminders' && 'Push notifications for workout reminders'}
                  {key === 'achievementAlerts' && 'Push notifications for achievements'}
                  {key === 'socialUpdates' && 'Push notifications for social activity'}
                  {key === 'marketingEmails' && 'Push notifications for promotions'}
                </p>
              </div>
              <Button
                variant={value ? 'default' : 'outline'}
                size="sm"
                onClick={() => handleNestedInputChange('notifications', 'push', key, !value)}
                disabled={!isEditing}
              >
                {value ? 'On' : 'Off'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );

  const renderAccountSettings = () => (
    <div className="space-y-6">
      {/* Account Actions */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="flex items-center">
            <SettingsIcon className="w-5 h-5 mr-2" />
            Account Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Change Password</Label>
              <p className="text-sm text-muted-foreground">Update your account password</p>
            </div>
            <Button variant="outline">
              Change Password
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">Add an extra layer of security</p>
            </div>
            <Button variant="outline">
              Enable 2FA
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Export Data</Label>
              <p className="text-sm text-muted-foreground">Download all your data</p>
            </div>
            <Button variant="outline" onClick={handleExportData}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="card-hover border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center text-red-600">
            <AlertTriangle className="w-5 h-5 mr-2" />
            Danger Zone
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-red-600">Delete Account</Label>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all data. This action cannot be undone.
              </p>
            </div>
            <Button 
              variant="destructive" 
              onClick={handleDeleteAccount}
              className="flex items-center"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'profile':
        return renderProfileSettings();
      case 'fitness':
        return renderFitnessSettings();
      case 'preferences':
        return renderPreferences();
      case 'notifications':
        return renderNotifications();
      case 'account':
        return renderAccountSettings();
      default:
        return renderProfileSettings();
    }
  };

  return (
    <div className={`space-y-6 ${isDarkMode ? 'dark' : ''}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          <p className="text-muted-foreground">Manage your account and app preferences</p>
        </div>
        <div className="flex gap-2">
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)} className="flex items-center">
              <Edit3 className="w-4 h-4 mr-2" />
              Edit Settings
            </Button>
          ) : (
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} className="flex items-center">
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="card-hover">
            <CardContent className="p-0">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-4 py-3 text-left text-sm font-medium rounded-none transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    }`}
                  >
                    <tab.icon className="w-4 h-4 mr-3" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {renderActiveTab()}
        </div>
      </div>
    </div>
  );
};
