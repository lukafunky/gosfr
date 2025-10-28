import React from 'react';
import { XCircle, ArrowLeft, RefreshCw, MessageCircle } from 'lucide-react';

interface CancelPageProps {
  onBackToHome: () => void;
  onRetryPayment: () => void;
}

const CancelPage: React.FC<CancelPageProps> = ({ onBackToHome, onRetryPayment }) => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Cancel Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 md:p-12 text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500"></div>
          
          {/* Floating elements */}
          <div className="absolute top-8 left-8 text-orange-400 animate-pulse">
            <XCircle className="w-6 h-6" />
          </div>
          <div className="absolute top-12 right-12 text-red-400 animate-pulse delay-300">
            <XCircle className="w-5 h-5" />
          </div>

          {/* Cancel Icon */}
          <div className="mb-8 flex justify-center">
            <div className="relative">
              <XCircle className="w-20 h-20 text-orange-500" />
              <div className="absolute -top-2 -right-2 animate-ping">
                <div className="w-6 h-6 bg-orange-400 rounded-full opacity-75"></div>
              </div>
            </div>
          </div>

          {/* Cancel Message */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 leading-tight">
            Plačilo preklicano 😔
          </h1>
          
          <h2 className="text-xl md:text-2xl text-gray-700 mb-6 font-semibold">
            Vaš nakup ni bil dokončan
          </h2>
          
          <p className="text-lg text-gray-600 mb-8 leading-relaxed max-w-lg mx-auto">
            Ni problema! Vaš nakup je bil preklican in vam ni bilo nič zaračunano. 
            Če ste si premislili, lahko poskusite znova kadarkoli.
          </p>

          {/* Reasons why they might want to continue */}
          <div className="bg-gradient-to-r from-orange-50 to-yellow-50 border border-orange-200 rounded-2xl p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Zakaj se splača nadaljevati?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mb-2">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <span className="font-medium text-gray-700">Ekskluzivne funkcije</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-cyan-500 rounded-full flex items-center justify-center mb-2">
                  <RefreshCw className="w-6 h-6 text-white" />
                </div>
                <span className="font-medium text-gray-700">Brez obveznosti</span>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <span className="font-medium text-gray-700">24/7 podpora</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={onRetryPayment}
              className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-4 rounded-xl hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg flex items-center justify-center"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Poskusi znova
            </button>
            
            <button
              onClick={onBackToHome}
              className="border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl hover:bg-gray-50 transition-all duration-300 font-bold text-lg flex items-center justify-center"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Nazaj na domačo stran
            </button>
          </div>

          {/* Support */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="text-gray-500 text-sm">
              Imate težave s plačilom? Kontaktirajte našo podporo na{' '}
              <a href="mailto:support@gos.si" className="text-orange-600 hover:text-orange-700 font-medium">
                support@gos.si
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CancelPage;