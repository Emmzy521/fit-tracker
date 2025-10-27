import React, { useState } from 'react';
import { User, Settings, Camera, Edit3, Save, X, MapPin, Calendar, Weight, Ruler, Target } from 'lucide-react';

interface ProfileProps {
  isDarkMode: boolean;
}

interface UserProfile {
  id: string;
  name: string;
  email: string;
  bio: string;
  location: string;
  joinDate: string;
  avatar: string;
  stats: {
    weight: number;
    height: number;
    goal: string;
    workoutsCompleted: number;
    totalMinutes: number;
    caloriesBurned: number;
  };
}

export const Profile: React.FC<ProfileProps> = ({ isDarkMode }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    id: '1',
    name: 'John Doe',
    email: 'john.doe@example.com',
    bio: 'Fitness enthusiast passionate about strength training and healthy living. Always looking for new challenges!',
    location: 'New York, NY',
    joinDate: 'January 2024',
    avatar: '',
    stats: {
      weight: 180,
      height: 72,
      goal: 'Build Muscle',
      workoutsCompleted: 45,
      totalMinutes: 2250,
      caloriesBurned: 12500,
    },
  });

  const [editData, setEditData] = useState(profile);

  const handleEdit = () => {
    setEditData(profile);
    setIsEditing(true);
  };

  const handleSave = () => {
    setProfile(editData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditData(profile);
    setIsEditing(false);
  };

  const handleInputChange = (field: string, value: string | number) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setEditData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value,
        },
      }));
    } else {
      setEditData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Profile
          </h1>
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Manage your personal information and fitness goals
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              {/* Avatar Section */}
              <div className="text-center mb-6">
                <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 ${
                  isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                }`}>
                  {profile.avatar ? (
                    <img 
                      src={profile.avatar} 
                      alt="Profile" 
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-gray-400" />
                  )}
                </div>
                <button className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}>
                  <Camera className="w-4 h-4 mr-2" />
                  Change Photo
                </button>
              </div>

              {/* Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Name
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } focus:ring-2 focus:ring-primary focus:border-transparent`}
                    />
                  ) : (
                    <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {profile.name}
                    </p>
                  )}
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Email
                  </label>
                  {isEditing ? (
                    <input
                      type="email"
                      value={editData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } focus:ring-2 focus:ring-primary focus:border-transparent`}
                    />
                  ) : (
                    <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {profile.email}
                    </p>
                  )}
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      value={editData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      rows={3}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } focus:ring-2 focus:ring-primary focus:border-transparent`}
                    />
                  ) : (
                    <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {profile.bio}
                    </p>
                  )}
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Location
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editData.location}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      } focus:ring-2 focus:ring-primary focus:border-transparent`}
                    />
                  ) : (
                    <div className={`flex items-center ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      <MapPin className="w-4 h-4 mr-2" />
                      {profile.location}
                    </div>
                  )}
                </div>

                <div>
                  <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    Member Since
                  </label>
                  <div className={`flex items-center ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    <Calendar className="w-4 h-4 mr-2" />
                    {profile.joinDate}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 flex space-x-3">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSave}
                      className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save
                    </button>
                    <button
                      onClick={handleCancel}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        isDarkMode 
                          ? 'bg-gray-700 hover:bg-gray-600 text-white' 
                          : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                      } flex items-center justify-center`}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    onClick={handleEdit}
                    className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center justify-center"
                  >
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Stats and Goals */}
          <div className="lg:col-span-2 space-y-6">
            {/* Fitness Stats */}
            <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Fitness Statistics
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Current Weight
                    </label>
                    {isEditing ? (
                      <div className="flex items-center">
                        <input
                          type="number"
                          value={editData.stats.weight}
                          onChange={(e) => handleInputChange('stats.weight', Number(e.target.value))}
                          className={`flex-1 px-3 py-2 rounded-lg border ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          } focus:ring-2 focus:ring-primary focus:border-transparent`}
                        />
                        <span className={`ml-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>lbs</span>
                      </div>
                    ) : (
                      <div className={`flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        <Weight className="w-5 h-5 mr-2 text-primary" />
                        <span className="text-lg font-semibold">{profile.stats.weight} lbs</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Height
                    </label>
                    {isEditing ? (
                      <div className="flex items-center">
                        <input
                          type="number"
                          value={editData.stats.height}
                          onChange={(e) => handleInputChange('stats.height', Number(e.target.value))}
                          className={`flex-1 px-3 py-2 rounded-lg border ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white' 
                              : 'bg-white border-gray-300 text-gray-900'
                          } focus:ring-2 focus:ring-primary focus:border-transparent`}
                        />
                        <span className={`ml-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>inches</span>
                      </div>
                    ) : (
                      <div className={`flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        <Ruler className="w-5 h-5 mr-2 text-primary" />
                        <span className="text-lg font-semibold">{profile.stats.height}"</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Fitness Goal
                    </label>
                    {isEditing ? (
                      <select
                        value={editData.stats.goal}
                        onChange={(e) => handleInputChange('stats.goal', e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg border ${
                          isDarkMode 
                            ? 'bg-gray-700 border-gray-600 text-white' 
                            : 'bg-white border-gray-300 text-gray-900'
                        } focus:ring-2 focus:ring-primary focus:border-transparent`}
                      >
                        <option value="Build Muscle">Build Muscle</option>
                        <option value="Lose Weight">Lose Weight</option>
                        <option value="Get Stronger">Get Stronger</option>
                        <option value="Improve Endurance">Improve Endurance</option>
                        <option value="General Fitness">General Fitness</option>
                      </select>
                    ) : (
                      <div className={`flex items-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        <Target className="w-5 h-5 mr-2 text-primary" />
                        <span className="text-lg font-semibold">{profile.stats.goal}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Workouts Completed
                    </h3>
                    <p className={`text-2xl font-bold text-primary`}>
                      {profile.stats.workoutsCompleted}
                    </p>
                  </div>

                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Total Minutes
                    </h3>
                    <p className={`text-2xl font-bold text-primary`}>
                      {profile.stats.totalMinutes.toLocaleString()}
                    </p>
                  </div>

                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                    <h3 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Calories Burned
                    </h3>
                    <p className={`text-2xl font-bold text-primary`}>
                      {profile.stats.caloriesBurned.toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Settings */}
            <div className={`rounded-xl shadow-lg p-6 ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <h2 className={`text-xl font-semibold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Account Settings
              </h2>
              
              <div className="space-y-4">
                <button className={`w-full text-left p-4 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                    : 'bg-white border-gray-300 hover:bg-gray-50'
                } transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Change Password
                      </h3>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Update your account password
                      </p>
                    </div>
                    <Settings className="w-5 h-5 text-gray-400" />
                  </div>
                </button>

                <button className={`w-full text-left p-4 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                    : 'bg-white border-gray-300 hover:bg-gray-50'
                } transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Privacy Settings
                      </h3>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Manage your privacy preferences
                      </p>
                    </div>
                    <Settings className="w-5 h-5 text-gray-400" />
                  </div>
                </button>

                <button className={`w-full text-left p-4 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                    : 'bg-white border-gray-300 hover:bg-gray-50'
                } transition-colors`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Export Data
                      </h3>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                        Download your fitness data
                      </p>
                    </div>
                    <Settings className="w-5 h-5 text-gray-400" />
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
