import React, { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, Filter, ExternalLink, Loader, AlertCircle, Users, Calendar, DollarSign } from 'lucide-react';
import './App.css'

// API Configuration
const API_CONFIG = {
  baseURL: 'https://api.data.gov.in/resource',
  apiKey: '579b464db66ec23bdd0000018c9c315a5287474f5d46cb94082403c9',
  // Sample resource IDs - you can add more based on available datasets
  resourceIds: [
    '536f5da8-a505-455a-aa64-95a2fe862f8e', // Central Government Schemes
    // Add more resource IDs as needed
  ]
};

// Sample states for filter dropdown
const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Puducherry', 'Chandigarh',
  'Andaman and Nicobar Islands', 'Dadra and Nagar Haveli', 'Daman and Diu', 'Lakshadweep'
];

// Sample sectors for filter dropdown
const SECTORS = [
  'Agriculture', 'Education', 'Healthcare', 'Employment', 'Housing',
  'Social Welfare', 'Rural Development', 'Urban Development', 'Environment',
  'Women Empowerment', 'Youth Development', 'Senior Citizens', 'Skill Development'
];

// API Service
const apiService = {
  async fetchSchemes(resourceId, state = null, sector = null, limit = 50, offset = 0) {
    try {
      let url = `${API_CONFIG.baseURL}/${resourceId}?api-key=${API_CONFIG.apiKey}&format=json&limit=${limit}&offset=${offset}`;
      
      if (state) {
        url += `&filters[state]=${encodeURIComponent(state)}`;
      }
      
      if (sector) {
        url += `&filters[sector]=${encodeURIComponent(sector)}`;
      }
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('API Response:', data); // Debug log
      return data.records || [];
    } catch (error) {
      console.error('Failed to fetch schemes:', error);
      throw error;
    }
  }
};

// Helper function to safely get scheme field values
const getSchemeField = (scheme, fieldNames) => {
  for (const fieldName of fieldNames) {
    if (scheme[fieldName]) {
      return scheme[fieldName];
    }
  }
  return '';
};

// Helper function to format scheme data for display
const formatSchemeData = (scheme) => {
  return {
    scheme_name: getSchemeField(scheme, [
      'scheme_name', 'title', 'name', 'name_of_the_experience', 'destination'
    ]) || 'Government Scheme',
    description: getSchemeField(scheme, [
      'description', 'details', 'summary', 'name_of_the_experience'
    ]) || 'Government scheme details available',
    state: getSchemeField(scheme, [
      'state', 'state_name', 'location'
    ]) || 'All States',
    sector: getSchemeField(scheme, [
      'sector', 'category', 'department', 'ministry'
    ]) || 'General',
    beneficiaries: getSchemeField(scheme, [
      'beneficiaries', 'target_group', 'eligible_group'
    ]) || 'Citizens',
    budget: getSchemeField(scheme, [
      'budget', 'sanctioned_cost__rs__in_crore', 'allocation'
    ]) || null,
    launch_date: getSchemeField(scheme, [
      'launch_date', 'date_of_sanction_1', 'start_date'
    ]) || null,
    ministry: getSchemeField(scheme, [
      'ministry', 'department', 'implementing_agency'
    ]) || 'Government of India',
    eligibility: getSchemeField(scheme, [
      'eligibility', 'eligible_criteria', 'target_group'
    ]) || null,
    benefits: getSchemeField(scheme, [
      'benefits', 'financial_assistance', 'support'
    ]) || null,
    website: getSchemeField(scheme, [
      'website', 'official_website', 'portal'
    ]) || null,
    // Keep original data for debugging
    _original: scheme
  };
};

// Mock data for demonstration (in case API fails)
const MOCK_SCHEMES = [
  {
    scheme_name: 'Pradhan Mantri Awas Yojana',
    description: 'Housing for All scheme providing financial assistance for construction/purchase of houses',
    state: 'All States',
    sector: 'Housing',
    beneficiaries: '1.2 Crore families',
    budget: '₹1,30,075 Crores',
    launch_date: '2015-06-25',
    ministry: 'Ministry of Housing and Urban Affairs',
    eligibility: 'EWS/LIG/MIG families without pucca house',
    benefits: 'Financial assistance up to ₹2.67 lakh',
    website: 'https://pmaymis.gov.in'
  },
  {
    scheme_name: 'PM Kisan Samman Nidhi',
    description: 'Direct income support to farmers providing ₹6000 per year',
    state: 'All States',
    sector: 'Agriculture',
    beneficiaries: '12 Crore farmers',
    budget: '₹75,000 Crores',
    launch_date: '2019-02-24',
    ministry: 'Ministry of Agriculture',
    eligibility: 'Small and marginal farmers with cultivable land',
    benefits: '₹2000 every 4 months (₹6000 per year)',
    website: 'https://pmkisan.gov.in'
  },
  {
    scheme_name: 'Ayushman Bharat',
    description: 'Health insurance scheme providing coverage up to ₹5 lakh per family',
    state: 'All States',
    sector: 'Healthcare',
    beneficiaries: '10.74 Crore families',
    budget: '₹6,400 Crores',
    launch_date: '2018-09-23',
    ministry: 'Ministry of Health and Family Welfare',
    eligibility: 'Families listed in SECC-2011 and RSBY database',
    benefits: 'Health coverage up to ₹5 lakh per family per year',
    website: 'https://pmjay.gov.in'
  }
];

// Scheme Card Component
const SchemeCard = ({ scheme }) => {
  // Debug: Log the scheme data to see what we're working with
  console.log('Rendering scheme:', scheme);
  
  return (
    <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 overflow-hidden">
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-2">
            {scheme.scheme_name || 'Government Scheme'}
          </h3>
          <div className="flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
            <MapPin className="h-4 w-4 mr-1" />
            {scheme.state || 'All States'}
          </div>
        </div>
        
        {/* Description */}
        <p className="text-gray-600 text-sm mb-4 line-clamp-3">
          {scheme.description || 'Government scheme providing benefits to eligible citizens.'}
        </p>
        
        {/* Key Details */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex items-center text-sm text-gray-500">
            <Briefcase className="h-4 w-4 mr-2 text-green-500" />
            <span className="font-medium">Sector:</span>
            <span className="ml-1">{scheme.sector || 'General'}</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-500">
            <Users className="h-4 w-4 mr-2 text-purple-500" />
            <span className="font-medium">Beneficiaries:</span>
            <span className="ml-1">{scheme.beneficiaries || 'Citizens'}</span>
          </div>
          
          {scheme.budget && (
            <div className="flex items-center text-sm text-gray-500">
              <DollarSign className="h-4 w-4 mr-2 text-orange-500" />
              <span className="font-medium">Budget:</span>
              <span className="ml-1">
                {scheme.budget.includes('crore') ? `₹${scheme.budget}` : scheme.budget}
              </span>
            </div>
          )}
          
          {scheme.launch_date && (
            <div className="flex items-center text-sm text-gray-500">
              <Calendar className="h-4 w-4 mr-2 text-blue-500" />
              <span className="font-medium">Date:</span>
              <span className="ml-1">
                {new Date(scheme.launch_date).toLocaleDateString() || scheme.launch_date}
              </span>
            </div>
          )}
        </div>
        
        {/* Benefits */}
        {scheme.benefits && (
          <div className="mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-sm text-green-800">
              <span className="font-semibold">Benefits: </span>
              {scheme.benefits}
            </p>
          </div>
        )}
        
        {/* Eligibility */}
        {scheme.eligibility && (
          <div className="mb-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
            <p className="text-sm text-amber-800">
              <span className="font-semibold">Eligibility: </span>
              {scheme.eligibility}
            </p>
          </div>
        )}
        
        {/* Footer */}
        <div className="flex justify-between items-center pt-4 border-t border-gray-100">
          <div className="text-xs text-gray-500">
            {scheme.ministry || 'Government of India'}
          </div>
          {scheme.website && (
            <a 
              href={scheme.website} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
            >
              More Info <ExternalLink className="h-4 w-4 ml-1" />
            </a>
          )}
        </div>
        
        {/* Debug Info (can be enabled for debugging) */}
        {scheme._original && false && (
          <details className="mt-4 text-xs">
            <summary className="cursor-pointer text-gray-400">Debug: Raw Data</summary>
            <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto max-h-32">
              {JSON.stringify(scheme._original, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
};

// Loading Component
const LoadingSpinner = () => (
  <div className="flex flex-col items-center justify-center py-12">
    <Loader className="h-8 w-8 text-blue-600 animate-spin mb-4" />
    <p className="text-gray-600">Loading government schemes...</p>
  </div>
);

// Error Component
const ErrorMessage = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center py-12 bg-red-50 rounded-lg border border-red-200 mx-4">
    <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
    <h3 className="text-lg font-semibold text-red-800 mb-2">Unable to Load Schemes</h3>
    <p className="text-red-600 text-center mb-4 max-w-md">
      {message || 'There was an error fetching the government schemes. Please try again.'}
    </p>
    <button 
      onClick={onRetry}
      className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 transition-colors"
    >
      Try Again
    </button>
  </div>
);

// Main App Component
const GovernmentSchemesApp = () => {
  const [schemes, setSchemes] = useState([]);
  const [filteredSchemes, setFilteredSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch schemes data
  const fetchSchemes = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Try to fetch from API first
      let allSchemes = [];
      
      for (const resourceId of API_CONFIG.resourceIds) {
        try {
          const rawSchemes = await apiService.fetchSchemes(resourceId);
          console.log(`Fetched ${rawSchemes.length} schemes from ${resourceId}`);
          
          // Format the raw API data
          const formattedSchemes = rawSchemes.map(formatSchemeData);
          allSchemes = [...allSchemes, ...formattedSchemes];
        } catch (err) {
          console.warn(`Failed to fetch from resource ${resourceId}:`, err);
        }
      }
      
      // If no schemes from API, use mock data
      if (allSchemes.length === 0) {
        console.log('Using mock data as fallback');
        allSchemes = MOCK_SCHEMES;
      }
      
      setSchemes(allSchemes);
      setFilteredSchemes(allSchemes);
    } catch (err) {
      console.error('Error fetching schemes:', err);
      setError(err.message);
      // Use mock data as fallback
      setSchemes(MOCK_SCHEMES);
      setFilteredSchemes(MOCK_SCHEMES);
    } finally {
      setLoading(false);
    }
  };

  // Apply filters
  useEffect(() => {
    let filtered = schemes;

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(scheme => {
        const schemeName = (scheme.scheme_name || scheme.title || scheme.name || '').toLowerCase();
        const description = (scheme.description || scheme.details || scheme.summary || '').toLowerCase();
        const sector = (scheme.sector || scheme.category || scheme.department || '').toLowerCase();
        
        return schemeName.includes(searchLower) || 
               description.includes(searchLower) || 
               sector.includes(searchLower);
      });
    }

    // State filter
    if (selectedState) {
      const stateLower = selectedState.toLowerCase();
      filtered = filtered.filter(scheme => {
        const schemeState = (scheme.state || scheme.state_name || scheme.location || '').toLowerCase();
        
        // Include schemes that are for all states or match the selected state
        return schemeState === 'all states' || 
               schemeState.includes(stateLower) ||
               schemeState === '' || // Include schemes without state info (likely national schemes)
               stateLower === schemeState;
      });
    }

    // Sector filter
    if (selectedSector) {
      const sectorLower = selectedSector.toLowerCase();
      filtered = filtered.filter(scheme => {
        const schemeSector = (scheme.sector || scheme.category || scheme.department || scheme.ministry || '').toLowerCase();
        
        return schemeSector.includes(sectorLower);
      });
    }

    setFilteredSchemes(filtered);
  }, [schemes, searchTerm, selectedState, selectedSector]);

  // Initial load
  useEffect(() => {
    fetchSchemes();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Government Schemes Portal
              </h1>
              <p className="text-gray-600 mt-2">
                Discover government schemes and programs available to citizens
              </p>
            </div>
            <div className="hidden md:flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg">
              <span className="text-lg font-semibold">{filteredSchemes.length}</span>
              <span className="ml-2">Schemes Available</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search and Filters */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          {/* Search Bar */}
          <div className="relative mb-6">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search schemes by name, description, or sector..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
            />
          </div>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4 transition-colors"
          >
            <Filter className="h-5 w-5 mr-2" />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>

          {/* Filters */}
          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  State/UT
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All States/UTs</option>
                  {INDIAN_STATES.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sector
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="">All Sectors</option>
                  {SECTORS.map(sector => (
                    <option key={sector} value={sector}>{sector}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedState('');
                    setSelectedSector('');
                  }}
                  className="w-full bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchSchemes} />
        ) : filteredSchemes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <Search className="h-16 w-16 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Schemes Found</h3>
              <p className="text-gray-500">
                Try adjusting your search criteria or clear the filters to see all schemes.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Results Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Available Schemes ({filteredSchemes.length})
              </h2>
              <div className="text-sm text-gray-600">
                Showing {filteredSchemes.length} of {schemes.length} schemes
              </div>
            </div>

            {/* Schemes Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredSchemes.map((scheme, index) => (
                <SchemeCard key={index} scheme={scheme} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">Government Schemes Portal</h3>
            <p className="text-gray-400 mb-4">
              Making government schemes accessible to all citizens
            </p>
            <p className="text-sm text-gray-500">
              Data sourced from data.gov.in • Built with React.js
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default GovernmentSchemesApp;