import React, { useState } from 'react';
import { Calendar, MapPin, Tag, Clock, Euro, Image, FileText, Users, Upload, X } from 'lucide-react';
import { eventHelpers, supabase } from '../lib/supabase';
import PricingModal from './PricingModal';

interface CreateEventFormProps {
  onEventCreated: () => void;
  onCancel: () => void;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({ onEventCreated, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    oznaka: '',
    opis: '',
    datum: '',
    kraj: '',
    regija: '',
    cas: '20:00',
    cena: '',
    slika_url: '',
    imageFile: null as File | null
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [showPricing, setShowPricing] = useState(false);

  const categories = [
    { value: '', label: 'Izberi kategorijo' },
    { value: 'festival', label: 'Festival' },
    { value: 'concert', label: 'Koncert' },
    { value: 'party', label: 'Zabava' },
    { value: 'culture', label: 'Kultura' },
    { value: 'sport', label: 'Šport' }
  ];

  const regions = [
    { value: '', label: 'Izberi regijo' },
    { value: 'pomurska', label: 'Pomurska' },
    { value: 'podravska', label: 'Podravska' },
    { value: 'koroska', label: 'Koroška' },
    { value: 'savinjska', label: 'Savinjska' },
    { value: 'zasavska', label: 'Zasavska' },
    { value: 'posavska', label: 'Posavska' },
    { value: 'jugovzhodna-slovenija', label: 'Jugovzhodna Slovenija' },
    { value: 'osrednjeslovenska', label: 'Osrednjeslovenska' },
    { value: 'gorenjska', label: 'Gorenjska' },
    { value: 'primorsko-notranjska', label: 'Primorsko-notranjska' },
    { value: 'goriska', label: 'Goriška' },
    { value: 'obalno-kraska', label: 'Obalno-kraška' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value, imageFile: name === 'slika_url' ? null : prev.imageFile }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    // Clear success message when user starts typing
    if (successMessage) {
      setSuccessMessage('');
    }
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, imageFile: 'Prosimo, izberite veljavno sliko' }));
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, imageFile: 'Slika je prevelika. Maksimalna velikost je 5MB' }));
        return;
      }

      setFormData(prev => ({ ...prev, imageFile: file, slika_url: '' }));
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);

      // Clear any previous errors
      if (errors.imageFile) {
        setErrors(prev => ({ ...prev, imageFile: '' }));
      }
    }
  };

  const removeImage = () => {
    setFormData(prev => ({ ...prev, imageFile: null, slika_url: '' }));
    setImagePreview(null);
    // Reset file input
    const fileInput = document.getElementById('imageFile') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const uploadImageToSupabase = async (file: File): Promise<string | null> => {
    try {
      setUploadingImage(true);
      
      // Get the current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        console.error('User not authenticated');
        return null;
      }
      
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { data, error } = await eventHelpers.uploadImage(filePath, file);
      
      if (error) {
        console.error('Error uploading image:', error);
        return null;
      }

      if (data) {
        const { data: { publicUrl } } = eventHelpers.getImageUrl(filePath);
        return publicUrl;
      }
      
      return null;
    } catch (error) {
      console.error('Unexpected error uploading image:', error);
      return null;
    } finally {
      setUploadingImage(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Ime dogodka je obvezno';
    } else if (formData.name.trim().length < 3) {
      newErrors.name = 'Ime dogodka mora imeti vsaj 3 znake';
    }

    if (!formData.oznaka) {
      newErrors.oznaka = 'Kategorija je obvezna';
    }

    if (!formData.opis.trim()) {
      newErrors.opis = 'Opis dogodka je obvezen';
    } else if (formData.opis.trim().length < 10) {
      newErrors.opis = 'Opis mora imeti vsaj 10 znakov';
    }

    if (!formData.datum) {
      newErrors.datum = 'Datum dogodka je obvezen';
    } else {
      const selectedDate = new Date(formData.datum);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.datum = 'Datum ne more biti v preteklosti';
      }
    }

    if (!formData.kraj.trim()) {
      newErrors.kraj = 'Lokacija je obvezna';
    }

    if (!formData.regija) {
      newErrors.regija = 'Regija je obvezna';
    }

    if (!formData.cas) {
      newErrors.cas = 'Čas dogodka je obvezen';
    }

    if (!formData.cena.trim()) {
      newErrors.cena = 'Informacija o ceni je obvezna';
    }

    if (formData.slika_url && !isValidUrl(formData.slika_url)) {
      newErrors.slika_url = 'URL slike ni veljaven';
    }

    if (formData.imageFile && !formData.imageFile.type.startsWith('image/')) {
      newErrors.imageFile = 'Prosimo, izberite veljavno sliko';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidUrl = (string: string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setSuccessMessage('');
    
    if (validateForm()) {
      await createEvent();
    }
  };

  const createEvent = async () => {
    setIsLoading(true);
    setErrors({});
    setSuccessMessage('');
    
    let imageUrl = formData.slika_url;

    // Upload image file if provided
    if (formData.imageFile) {
      imageUrl = await uploadImageToSupabase(formData.imageFile);
      if (!imageUrl) {
        setErrors({ general: 'Napaka pri nalaganju slike. Poskusite znova.' });
        setIsLoading(false);
        return;
      }
    }

    try {
      const { data, error } = await eventHelpers.createEvent({
        name: formData.name.trim(),
        oznaka: formData.oznaka,
        opis: formData.opis.trim(),
        datum: formData.datum,
        kraj: formData.kraj.trim(),
        regija: formData.regija,
        cas: formData.cas,
        cena: formData.cena.trim(),
        slika_url: imageUrl || null
      });

      if (error) {
        if (error.message.includes('duplicate key')) {
          setErrors({ general: 'Dogodek s tem imenom že obstaja' });
        } else if (error.message.includes('permission denied')) {
          setErrors({ general: 'Nimate dovoljenja za ustvarjanje dogodkov' });
        } else {
          setErrors({ general: 'Prišlo je do napake pri ustvarjanju dogodka. Poskusite znova.' });
          console.error('Supabase create event error:', error);
        }
        return;
      }

      if (data) {
        setSuccessMessage('Dogodek je bil uspešno ustvarjen! 🎉');
        
        // Clear form
        setFormData({
          name: '',
          oznaka: '',
          opis: '',
          datum: '',
          kraj: '',
          regija: '',
          cas: '20:00',
          cena: '',
          slika_url: '',
          imageFile: null
        });
        setImagePreview(null);
        
        // Notify parent component
        setTimeout(() => {
          onEventCreated();
        }, 2000);
      }
    } catch (error) {
      console.error('Create event error:', error);
      setErrors({ general: 'Prišlo je do napake. Poskusite znova.' });
    } finally {
      setIsLoading(false);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      festival: 'purple-500',
      concert: 'cyan-500',
      party: 'pink-500',
      culture: 'emerald-500',
      sport: 'orange-500',
    };
    return colors[category as keyof typeof colors] || 'purple-500';
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-cyan-600 px-8 py-6">
        <h2 className="text-3xl font-bold text-white mb-2">Ustvari nov dogodek</h2>
        <p className="text-purple-100">Delite svoj dogodek s skupnostjo GOS</p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="p-8 space-y-6">
        {/* Success message */}
        {successMessage && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg text-sm">
            {successMessage}
          </div>
        )}

        {/* General error message */}
        {errors.general && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
            {errors.general}
          </div>
        )}

        {/* Event Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Ime dogodka *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            disabled={isLoading}
            required
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
              errors.name ? 'border-red-500' : 'border-gray-300'
            } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            placeholder="npr. Electronic Music Festival"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        {/* Category and Region Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Tag className="w-4 h-4 inline mr-2" />
              Kategorija *
            </label>
            <select
              name="oznaka"
              value={formData.oznaka}
              onChange={handleInputChange}
              disabled={isLoading}
              required
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors bg-white ${
                errors.oznaka ? 'border-red-500' : 'border-gray-300'
              } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            >
              {categories.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            {errors.oznaka && <p className="text-red-500 text-sm mt-1">{errors.oznaka}</p>}
          </div>

          {/* Region */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-2" />
              Regija *
            </label>
            <select
              name="regija"
              value={formData.regija}
              onChange={handleInputChange}
              disabled={isLoading}
              required
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors bg-white ${
                errors.regija ? 'border-red-500' : 'border-gray-300'
              } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            >
              {regions.map((region) => (
                <option key={region.value} value={region.value}>
                  {region.label}
                </option>
              ))}
            </select>
            {errors.regija && <p className="text-red-500 text-sm mt-1">{errors.regija}</p>}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <FileText className="w-4 h-4 inline mr-2" />
            Opis dogodka *
          </label>
          <textarea
            name="opis"
            value={formData.opis}
            onChange={handleInputChange}
            disabled={isLoading}
            required
            rows={4}
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors resize-none ${
              errors.opis ? 'border-red-500' : 'border-gray-300'
            } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            placeholder="Opišite svoj dogodek... Kaj lahko obiskovalci pričakujejo?"
          />
          {errors.opis && <p className="text-red-500 text-sm mt-1">{errors.opis}</p>}
        </div>

        {/* Date, Time, Location Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Calendar className="w-4 h-4 inline mr-2" />
              Datum *
            </label>
            <input
              type="date"
              name="datum"
              value={formData.datum}
              onChange={handleInputChange}
              disabled={isLoading}
              required
              min={new Date().toISOString().split('T')[0]}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                errors.datum ? 'border-red-500' : 'border-gray-300'
              } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            />
            {errors.datum && <p className="text-red-500 text-sm mt-1">{errors.datum}</p>}
          </div>

          {/* Time */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Clock className="w-4 h-4 inline mr-2" />
              Čas *
            </label>
            <input
              type="time"
              name="cas"
              value={formData.cas}
              onChange={handleInputChange}
              disabled={isLoading}
              required
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                errors.cas ? 'border-red-500' : 'border-gray-300'
              } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            />
            {errors.cas && <p className="text-red-500 text-sm mt-1">{errors.cas}</p>}
          </div>

          {/* Price */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Euro className="w-4 h-4 inline mr-2" />
              Cena *
            </label>
            <input
              type="text"
              name="cena"
              value={formData.cena}
              onChange={handleInputChange}
              disabled={isLoading}
              required
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                errors.cena ? 'border-red-500' : 'border-gray-300'
              } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
              placeholder="npr. 25€ - 45€ ali Brezplačno"
            />
            {errors.cena && <p className="text-red-500 text-sm mt-1">{errors.cena}</p>}
          </div>
        </div>

        {/* Location */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="w-4 h-4 inline mr-2" />
            Lokacija *
          </label>
          <input
            type="text"
            name="kraj"
            value={formData.kraj}
            onChange={handleInputChange}
            disabled={isLoading}
            required
            className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
              errors.kraj ? 'border-red-500' : 'border-gray-300'
            } ${isLoading ? 'bg-gray-50 cursor-not-allowed' : ''}`}
            placeholder="npr. Cvetličarna Ljubljana, Mestni park Celje"
          />
          {errors.kraj && <p className="text-red-500 text-sm mt-1">{errors.kraj}</p>}
        </div>

        {/* Image URL */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <Image className="w-4 h-4 inline mr-2" />
            Slika dogodka (neobvezno)
          </label>
          
          {/* Image Upload Options */}
          <div className="space-y-4">
            {/* File Upload */}
            <div>
              <div className="flex items-center justify-center w-full">
                <label
                  htmlFor="imageFile"
                  className={`flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors ${
                    isLoading || uploadingImage ? 'cursor-not-allowed opacity-50' : ''
                  }`}
                >
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-8 h-8 mb-4 text-gray-500" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Kliknite za nalaganje</span> ali povlecite sliko
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF do 5MB</p>
                  </div>
                  <input
                    id="imageFile"
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    disabled={isLoading || uploadingImage}
                    className="hidden"
                  />
                </label>
              </div>
              {errors.imageFile && <p className="text-red-500 text-sm mt-1">{errors.imageFile}</p>}
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-48 object-cover rounded-lg border border-gray-200"
                />
                <button
                  type="button"
                  onClick={removeImage}
                  disabled={isLoading || uploadingImage}
                  className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* OR Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ALI</span>
              </div>
            </div>

            {/* URL Input */}
            <div>
              <input
                type="url"
                name="slika_url"
                value={formData.slika_url}
                onChange={handleInputChange}
                disabled={isLoading || uploadingImage || !!formData.imageFile}
                className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors ${
                  errors.slika_url ? 'border-red-500' : 'border-gray-300'
                } ${isLoading || uploadingImage || !!formData.imageFile ? 'bg-gray-50 cursor-not-allowed' : ''}`}
                placeholder="https://example.com/slika.jpg"
              />
              {errors.slika_url && <p className="text-red-500 text-sm mt-1">{errors.slika_url}</p>}
            </div>
          </div>
          
          <p className="text-xs text-gray-500 mt-2">Naložite sliko ali vnesite URL za boljši prikaz dogodka</p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={() => setShowPricing(true)}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-6 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg flex items-center justify-center"
          >
            <Users className="w-5 h-5 mr-2" />
            Premium objava
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className={`flex-1 bg-gradient-to-r from-blue-500 to-cyan-500 text-white py-4 px-6 rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-300 transform hover:scale-105 font-bold text-lg shadow-lg ${
              isLoading || uploadingImage ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {uploadingImage ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Nalagam sliko...
              </div>
            ) : isLoading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Ustvarjam dogodek...
              </div>
            ) : (
              <div className="flex items-center justify-center">
                <Users className="w-5 h-5 mr-2" />
                Ustvari dogodek
              </div>
            )}
          </button>
          
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading || uploadingImage}
            className="flex-1 sm:flex-none sm:px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-semibold"
          >
            Prekliči
          </button>
        </div>
      </form>
      
      {showPricing && (
        <PricingModal 
          onClose={() => setShowPricing(false)}
          selectedProductId="prod_Suh1vit7olPKsE"
        />
      )}
    </div>
  );
};

export default CreateEventForm;