import React, { useState, useRef, useEffect } from 'react';
import { X, Camera, Image as ImageIcon, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { socialHelpers, Post } from '../../lib/social';
import Step1CaptureImage from './CreatePostSteps/Step1CaptureImage';
import Step2AddContent from './CreatePostSteps/Step2AddContent';
import Step3TagUsers from './CreatePostSteps/Step3TagUsers';
import Step4Settings from './CreatePostSteps/Step4Settings';
import Step5Review from './CreatePostSteps/Step5Review';

interface MultiStepCreatePostProps {
  onClose: () => void;
  onPostCreated: (post: Post) => void;
}

export interface PostData {
  imageFile: File | null;
  imagePreview: string | null;
  caption: string;
  hashtags: string[];
  taggedUsers: Array<{ id: string; name: string; position?: { x: number; y: number } }>;
  region: string;
  eventId: string;
  locationName: string;
  privacy: 'public' | 'friends' | 'private';
}

const STEPS = [
  { number: 1, title: 'Slika', icon: Camera },
  { number: 2, title: 'Vsebina', icon: ImageIcon },
  { number: 3, title: 'Oznake', icon: ImageIcon },
  { number: 4, title: 'Nastavitve', icon: ImageIcon },
  { number: 5, title: 'Pregled', icon: Check }
];

const MultiStepCreatePost: React.FC<MultiStepCreatePostProps> = ({ onClose, onPostCreated }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [postData, setPostData] = useState<PostData>({
    imageFile: null,
    imagePreview: null,
    caption: '',
    hashtags: [],
    taggedUsers: [],
    region: '',
    eventId: '',
    locationName: '',
    privacy: 'public'
  });

  const updatePostData = (updates: Partial<PostData>) => {
    setPostData(prev => ({ ...prev, ...updates }));
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return postData.imageFile !== null;
      case 2:
        return true;
      case 3:
        return true;
      case 4:
        return postData.region !== '';
      case 5:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 5 && canProceed()) {
      setCurrentStep(prev => prev + 1);
      setError(null);
    } else if (!canProceed()) {
      if (currentStep === 1) {
        setError('Prosimo, izberite ali posnemite sliko');
      } else if (currentStep === 4) {
        setError('Prosimo, izberite regijo');
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    if (!postData.imageFile || !postData.region) {
      setError('Prosimo, izpolnite vsa zahtevana polja');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { data, error } = await socialHelpers.createPost({
        event_id: postData.eventId || undefined,
        region: postData.region,
        image_file: postData.imageFile,
        caption: postData.caption.trim()
      });

      if (error) {
        setError(error.message || 'Napaka pri ustvarjanju objave');
        return;
      }

      if (data) {
        onPostCreated(data);
        onClose();
      }
    } catch (err) {
      console.error('Error creating post:', err);
      setError('Prišlo je do nepričakovane napake');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1CaptureImage postData={postData} updatePostData={updatePostData} />;
      case 2:
        return <Step2AddContent postData={postData} updatePostData={updatePostData} />;
      case 3:
        return <Step3TagUsers postData={postData} updatePostData={updatePostData} />;
      case 4:
        return <Step4Settings postData={postData} updatePostData={updatePostData} />;
      case 5:
        return <Step5Review postData={postData} onSubmit={handleSubmit} isSubmitting={isSubmitting} />;
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 backdrop-blur-sm">
      <div
        className="bg-gradient-to-br from-gray-50 to-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col"
        style={{ animation: 'slideUpFade 0.3s ease-out' }}
      >
        {/* Header with Progress */}
        <div className="bg-white border-b border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Nova objava</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>

          {/* Step Progress */}
          <div className="flex items-center justify-between">
            {STEPS.map((step, index) => (
              <div key={step.number} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                      currentStep === step.number
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-110 shadow-lg'
                        : currentStep > step.number
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {currentStep > step.number ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      step.number
                    )}
                  </div>
                  <span className={`text-xs mt-1 font-medium ${currentStep === step.number ? 'text-purple-600' : 'text-gray-500'}`}>
                    {step.title}
                  </span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-1 mx-2 rounded-full transition-all ${
                      currentStep > step.number ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm mb-4 animate-shake">
              {error}
            </div>
          )}

          <div
            key={currentStep}
            style={{ animation: 'fadeSlide 0.3s ease-out' }}
          >
            {renderStep()}
          </div>
        </div>

        {/* Footer Navigation */}
        <div className="bg-white border-t border-gray-100 p-5 flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className="flex items-center gap-2 px-5 py-2.5 border-2 border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
          >
            <ChevronLeft className="w-5 h-5" />
            Nazaj
          </button>

          <div className="text-sm text-gray-500 font-medium">
            Korak {currentStep} od {STEPS.length}
          </div>

          {currentStep < 5 ? (
            <button
              onClick={handleNext}
              disabled={!canProceed()}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 font-semibold"
            >
              Naprej
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !canProceed()}
              className="flex items-center gap-2 px-8 py-2.5 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-xl hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Objavljam...
                </>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  Objavi
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideUpFade {
          from {
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes fadeSlide {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default MultiStepCreatePost;
