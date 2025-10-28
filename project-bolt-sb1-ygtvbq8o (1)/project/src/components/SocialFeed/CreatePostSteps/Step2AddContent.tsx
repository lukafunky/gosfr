import React, { useState, useEffect } from 'react';
import { Hash, Type, Sparkles, X } from 'lucide-react';
import { PostData } from '../MultiStepCreatePost';

interface Step2Props {
  postData: PostData;
  updatePostData: (updates: Partial<PostData>) => void;
}

const SUGGESTED_HASHTAGS = [
  '#party', '#festival', '#concert', '#slovenija', '#dogodek',
  '#music', '#fun', '#night', '#summer', '#friends',
  '#live', '#event', '#zabava', '#koncert', '#glasba'
];

const Step2AddContent: React.FC<Step2Props> = ({ postData, updatePostData }) => {
  const [hashtagInput, setHashtagInput] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);

  const handleCaptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    updatePostData({ caption: text });

    const hashtags = text.match(/#[\w\u0080-\uFFFF]+/g) || [];
    const uniqueHashtags = Array.from(new Set(hashtags.map(tag => tag.toLowerCase())));
    updatePostData({ hashtags: uniqueHashtags });
  };

  const addHashtag = (hashtag: string) => {
    const tag = hashtag.startsWith('#') ? hashtag : `#${hashtag}`;

    if (postData.hashtags.includes(tag.toLowerCase())) {
      return;
    }

    const newCaption = postData.caption ? `${postData.caption} ${tag}` : tag;
    updatePostData({
      caption: newCaption,
      hashtags: [...postData.hashtags, tag.toLowerCase()]
    });
  };

  const removeHashtag = (hashtag: string) => {
    const newCaption = postData.caption.replace(new RegExp(hashtag, 'gi'), '').trim();
    const newHashtags = postData.hashtags.filter(tag => tag.toLowerCase() !== hashtag.toLowerCase());

    updatePostData({
      caption: newCaption,
      hashtags: newHashtags
    });
  };

  const quickAddHashtag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && hashtagInput.trim()) {
      e.preventDefault();
      addHashtag(hashtagInput.trim());
      setHashtagInput('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Dodaj vsebino</h3>
        <p className="text-gray-600">Opiši svojo izkušnjo in dodaj hashtage</p>
      </div>

      {/* Image Preview */}
      {postData.imagePreview && (
        <div className="rounded-2xl overflow-hidden shadow-lg">
          <img
            src={postData.imagePreview}
            alt="Predogled"
            className="w-full h-48 object-cover"
          />
        </div>
      )}

      {/* Caption Input */}
      <div className="space-y-2">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <Type className="w-4 h-4 mr-2 text-purple-600" />
          Opis objave
        </label>
        <textarea
          value={postData.caption}
          onChange={handleCaptionChange}
          placeholder="Deli svojo zgodbo... Uporabi # za dodajanje hashtagov"
          className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 resize-none bg-white transition-all text-base text-gray-900 placeholder-gray-400"
          rows={5}
          maxLength={500}
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>{postData.hashtags.length} hashtagov</span>
          <span>{postData.caption.length}/500 znakov</span>
        </div>
      </div>

      {/* Active Hashtags */}
      {postData.hashtags.length > 0 && (
        <div className="space-y-2">
          <label className="flex items-center text-sm font-semibold text-gray-700">
            <Hash className="w-4 h-4 mr-2 text-blue-600" />
            Dodani hashtagi
          </label>
          <div className="flex flex-wrap gap-2">
            {postData.hashtags.map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 rounded-full text-sm font-medium border border-purple-200"
              >
                {tag}
                <button
                  onClick={() => removeHashtag(tag)}
                  className="hover:bg-purple-200 rounded-full p-0.5 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Add Hashtag */}
      <div className="space-y-2">
        <label className="flex items-center text-sm font-semibold text-gray-700">
          <Sparkles className="w-4 h-4 mr-2 text-orange-600" />
          Hitro dodaj hashtag
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            value={hashtagInput}
            onChange={(e) => setHashtagInput(e.target.value)}
            onKeyDown={quickAddHashtag}
            placeholder="Vpiši hashtag..."
            className="flex-1 px-4 py-2.5 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white transition-all text-gray-900 placeholder-gray-400"
          />
          <button
            onClick={() => {
              if (hashtagInput.trim()) {
                addHashtag(hashtagInput.trim());
                setHashtagInput('');
              }
            }}
            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:shadow-lg transition-all font-semibold"
          >
            Dodaj
          </button>
        </div>
      </div>

      {/* Suggested Hashtags */}
      {showSuggestions && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="flex items-center text-sm font-semibold text-gray-700">
              <Hash className="w-4 h-4 mr-2 text-green-600" />
              Predlagani hashtagi
            </label>
            <button
              onClick={() => setShowSuggestions(false)}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Skrij
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_HASHTAGS
              .filter(tag => !postData.hashtags.includes(tag.toLowerCase()))
              .slice(0, 10)
              .map((tag, index) => (
                <button
                  key={index}
                  onClick={() => addHashtag(tag)}
                  className="px-3 py-1.5 bg-white border-2 border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-gray-700 hover:text-purple-700 rounded-full text-sm font-medium transition-all"
                >
                  {tag}
                </button>
              ))}
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
        <Sparkles className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-purple-900">
          <strong>Nasveti:</strong>
          <ul className="list-disc list-inside mt-1 space-y-1">
            <li>Uporabite relevantne hashtage za večjo vidnost</li>
            <li>Kombinacija splošnih in specifičnih hashtagov deluje najbolje</li>
            <li>Dodajte osebno noto v opis za večjo angažiranost</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Step2AddContent;
