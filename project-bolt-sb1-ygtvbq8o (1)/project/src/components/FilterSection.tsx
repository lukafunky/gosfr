import React, { useState } from 'react';
import { Filter, Calendar, Music, MapPin } from 'lucide-react';
import { regions } from '../data/mockData';

interface FilterSectionProps {
  onFilterChange: (filters: { date: string; category: string; region: string }) => void;
}

const FilterSection: React.FC<FilterSectionProps> = ({ onFilterChange }) => {
  const [filters, setFilters] = useState({
    date: '',
    category: '',
    region: ''
  });

  const categories = [
    { value: '', label: 'Vse kategorije' },
    { value: 'festival', label: 'Festival' },
    { value: 'concert', label: 'Koncert' },
    { value: 'party', label: 'Zabava' },
    { value: 'culture', label: 'Kultura' },
    { value: 'sport', label: 'Šport' }
  ];

  const regionOptions = [
    { value: '', label: 'Vsi dogodki v Sloveniji' },
    ...regions.map(region => ({
      value: region.id,
      label: region.displayName
    }))
  ];
  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 xl:sticky xl:top-24">
      {/* Header */}
      <div className="flex items-center mb-6">
        <Filter className="w-5 h-5 text-purple-600 mr-2" />
        <h3 className="text-lg font-bold text-gray-900">Filtriraj dogodke</h3>
      </div>

      {/* Date filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Calendar className="w-4 h-4 inline mr-1" />
          Datum
        </label>
        <input
          type="date"
          value={filters.date}
          onChange={(e) => handleFilterChange('date', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
        />
      </div>

      {/* Region filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <MapPin className="w-4 h-4 inline mr-1" />
          Regija
        </label>
        <select
          value={filters.region}
          onChange={(e) => handleFilterChange('region', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors bg-white"
        >
          {regionOptions.map((region) => (
            <option key={region.value} value={region.value}>
              {region.label}
            </option>
          ))}
        </select>
      </div>
      {/* Category filter */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <Music className="w-4 h-4 inline mr-1" />
          Vrsta dogodka
        </label>
        <select
          value={filters.category}
          onChange={(e) => handleFilterChange('category', e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors bg-white"
        >
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {/* Clear filters */}
      <button
        onClick={() => {
          setFilters({ date: '', category: '', region: '' });
          onFilterChange({ date: '', category: '', region: '' });
        }}
        className="w-full py-3 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
      >
        Počisti filtre
      </button>
    </div>
  );
};

export default FilterSection;