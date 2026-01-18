// src/components/OnboardingModal.tsx
'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';

interface Step {
  title: string;
  description: string;
  image?: string;
}

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function OnboardingModal({ isOpen, onClose }: OnboardingModalProps) {
  const [currentStep, setCurrentStep] = useState(0);
  
  const steps: Step[] = [
    {
      title: "Welcome to TaskFlow",
      description: "Your ultimate task management solution. Let's get you started!"
    },
    {
      title: "Create Your First Task",
      description: "Click the 'Add Task' button to create a new task. Add title, description, and set priority."
    },
    {
      title: "Organize with Categories",
      description: "Assign categories to your tasks for better organization. You can create custom categories too."
    },
    {
      title: "Set Due Dates",
      description: "Never miss a deadline by setting due dates for your tasks."
    },
    {
      title: "Track Your Progress",
      description: "Monitor your productivity with our analytics dashboard."
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(0);
    }
  }, [isOpen]);

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      finishOnboarding();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const finishOnboarding = () => {
    onClose();
    // Optionally save to localStorage that user completed onboarding
    localStorage.setItem('onboardingComplete', 'true');
  };

  const handleSkip = () => {
    finishOnboarding();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl max-w-md w-full overflow-hidden"
        >
          <div className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{steps[currentStep].title}</h2>
              <button 
                onClick={handleSkip}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {steps[currentStep].description}
            </p>
            
            <div className="flex justify-between items-center mt-8">
              <div className="flex space-x-1">
                {steps.map((_, index) => (
                  <div 
                    key={index} 
                    className={`h-1.5 rounded-full ${
                      index === currentStep 
                        ? 'bg-blue-600 dark:bg-blue-500 w-6' 
                        : 'bg-gray-300 dark:bg-gray-600 w-2'
                    }`}
                  />
                ))}
              </div>
              
              <div className="flex space-x-2">
                {currentStep > 0 && (
                  <button
                    onClick={prevStep}
                    className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    Back
                  </button>
                )}
                
                <button
                  onClick={nextStep}
                  className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {currentStep === steps.length - 1 ? (
                    <>
                      <Check className="h-4 w-4 mr-1" /> Finish
                    </>
                  ) : (
                    <>
                      {currentStep === 0 ? 'Start' : 'Next'} <ArrowRight className="h-4 w-4 ml-1" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}