// src/app/dashboard/profile/page.tsx
'use client';

import { useAuth } from '@/contexts/auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Calendar, Settings, Shield, Bell, Lock } from 'lucide-react';
import { ThemeToggle } from '@/components/ThemeToggle';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50 dark:from-gray-900 dark:to-gray-800">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Render nothing while redirecting
  }

  return (
    <div className="min-h-screen bg-gradient-bg">
      {/* Header with theme toggle */}
      <header className="sticky top-0 z-10 bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="typography-display text-2xl">Profile</h1>
              <p className="typography-caption">Manage your account information</p>
            </div>
            <div className="flex items-center space-x-4">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="card p-8">
          <div className="flex items-center mb-8">
            <div className="bg-gradient-primary rounded-full p-3 mr-4">
              <User className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="typography-heading">Profile Information</h1>
              <p className="typography-body">Manage your account details and preferences</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            <div className="flex items-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/30 dark:to-gray-800/30 rounded-2xl">
              <div className="bg-gradient-primary rounded-xl p-3 mr-4">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="typography-caption">Full Name</p>
                <p className="typography-subheading">
                  {user?.first_name && user?.last_name
                    ? `${user.first_name} ${user.last_name}`
                    : 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/30 dark:to-gray-800/30 rounded-2xl">
              <div className="bg-gradient-primary rounded-xl p-3 mr-4">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="typography-caption">Email</p>
                <p className="typography-subheading">
                  {user?.email || user?.sub || 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/30 dark:to-gray-800/30 rounded-2xl">
              <div className="bg-gradient-primary rounded-xl p-3 mr-4">
                <Calendar className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="typography-caption">Member Since</p>
                <p className="typography-subheading">
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700/30 dark:to-gray-800/30 rounded-2xl">
              <div className="bg-gradient-primary rounded-xl p-3 mr-4">
                <Shield className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="typography-caption">Account Status</p>
                <p className="typography-subheading text-green-600 dark:text-green-400">Active</p>
              </div>
            </div>
          </div>

          <div className="mt-8">
            <h2 className="typography-heading mb-6">Account Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 transition-all duration-300 group">
                <div className="bg-gradient-primary/10 p-2 rounded-lg mr-4 group-hover:bg-gradient-primary/20 transition-colors">
                  <Lock className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 dark:text-white">Change Password</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Update your account password</p>
                </div>
              </button>

              <button className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 transition-all duration-300 group">
                <div className="bg-gradient-primary/10 p-2 rounded-lg mr-4 group-hover:bg-gradient-primary/20 transition-colors">
                  <Bell className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 dark:text-white">Notification Preferences</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Manage your notification settings</p>
                </div>
              </button>

              <button className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 transition-all duration-300 group">
                <div className="bg-gradient-primary/10 p-2 rounded-lg mr-4 group-hover:bg-gradient-primary/20 transition-colors">
                  <Settings className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 dark:text-white">Privacy Settings</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Control your privacy preferences</p>
                </div>
              </button>

              <button className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-500 transition-all duration-300 group">
                <div className="bg-gradient-primary/10 p-2 rounded-lg mr-4 group-hover:bg-gradient-primary/20 transition-colors">
                  <Shield className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-gray-900 dark:text-white">Security Settings</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Manage two-factor authentication</p>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}