// Configuration - Replace with your own API key from newsapi.org
// For production, consider using environment variables or a backend proxy
const API_KEY = "53813f28329f401fbc458be98ba84802"; // Get your free key at https://newsapi.org

console.log('🚀 NewsHub Enhanced Search Script Loaded Successfully!');
console.log('📧 API Key Status:', API_KEY ? 'Configured' : 'Missing');

// Add global test functions for debugging
window.testSearch = async (query = 'technology') => {
    console.log('🔍 Testing search with query:', query);
    await simpleSearch(query);
};

window.debugMode = true;

// Enhanced API endpoints for comprehensive search
const API_ENDPOINTS = {
    everything: "https://newsapi.org/v2/everything",
    topHeadlines: "https://newsapi.org/v2/top-headlines",
    sources: "https://newsapi.org/v2/sources"
};

// Legacy URLs for backward compatibility
const url = "https://newsapi.org/v2/everything?q=";
const topHeadlinesUrl = "https://newsapi.org/v2/top-headlines?country=us&category=";

// Available search parameters for different endpoints
const SEARCH_PARAMS = {
    everything: [
        'q', 'qInTitle', 'sources', 'domains', 'excludeDomains',
        'from', 'to', 'language', 'sortBy', 'pageSize', 'page'
    ],
    topHeadlines: [
        'country', 'category', 'sources', 'q', 'pageSize', 'page'
    ],
    sources: [
        'category', 'language', 'country'
    ]
};

// Available countries for news
const COUNTRIES = {
    'ae': 'United Arab Emirates', 'ar': 'Argentina', 'at': 'Austria',
    'au': 'Australia', 'be': 'Belgium', 'bg': 'Bulgaria', 'br': 'Brazil',
    'ca': 'Canada', 'ch': 'Switzerland', 'cn': 'China', 'co': 'Colombia',
    'cu': 'Cuba', 'cz': 'Czech Republic', 'de': 'Germany', 'eg': 'Egypt',
    'fr': 'France', 'gb': 'United Kingdom', 'gr': 'Greece', 'hk': 'Hong Kong',
    'hu': 'Hungary', 'id': 'Indonesia', 'ie': 'Ireland', 'il': 'Israel',
    'in': 'India', 'it': 'Italy', 'jp': 'Japan', 'kr': 'South Korea',
    'lt': 'Lithuania', 'lv': 'Latvia', 'ma': 'Morocco', 'mx': 'Mexico',
    'my': 'Malaysia', 'ng': 'Nigeria', 'nl': 'Netherlands', 'no': 'Norway',
    'nz': 'New Zealand', 'ph': 'Philippines', 'pl': 'Poland', 'pt': 'Portugal',
    'ro': 'Romania', 'rs': 'Serbia', 'ru': 'Russia', 'sa': 'Saudi Arabia',
    'se': 'Sweden', 'sg': 'Singapore', 'si': 'Slovenia', 'sk': 'Slovakia',
    'th': 'Thailand', 'tr': 'Turkey', 'tw': 'Taiwan', 'ua': 'Ukraine',
    'us': 'United States', 've': 'Venezuela', 'za': 'South Africa'
};

// Available categories
const CATEGORIES = [
    'business', 'entertainment', 'general', 'health',
    'science', 'sports', 'technology'
];

// Available languages
const LANGUAGES = {
    'ar': 'Arabic', 'de': 'German', 'en': 'English', 'es': 'Spanish',
    'fr': 'French', 'he': 'Hebrew', 'it': 'Italian', 'nl': 'Dutch',
    'no': 'Norwegian', 'pt': 'Portuguese', 'ru': 'Russian', 'sv': 'Swedish',
    'ud': 'Urdu', 'zh': 'Chinese'
};

// Available sort options for everything endpoint
const SORT_OPTIONS = {
    'relevancy': 'Most Relevant',
    'popularity': 'Most Popular',
    'publishedAt': 'Most Recent'
};

// State management
let currentCategory = 'India';
let currentArticles = [];
let filteredArticles = [];
let currentFilter = 'all';
let bookmarkedArticles = JSON.parse(localStorage.getItem('bookmarkedArticles')) || [];
let currentPreviewArticle = null;
let availableSources = [];
let currentSearchEndpoint = 'everything'; // Default search endpoint
let currentSearchParams = {}; // Store current search parameters

// Initialize app
window.addEventListener("load", () => {
    debugSearch('App initialization started');
    initializeTheme();
    setupEventListeners();
    
    // Test API key first
    testAPIKey().then(() => {
        loadAvailableSources(); // Load available news sources
        fetchNews("India");
    }).catch((error) => {
        debugSearch('API key test failed:', error);
        showError('API key test failed. Please check your NewsAPI key.');
    });
});

// Test API key function
async function testAPIKey() {
    try {
        debugSearch('Testing API key...');
        const testUrl = `${API_ENDPOINTS.topHeadlines}?country=us&pageSize=1&apiKey=${API_KEY}`;
        const response = await fetch(testUrl);
        const data = await response.json();
        
        if (data.status === 'error') {
            throw new Error(data.message || 'API key validation failed');
        }
        
        debugSearch('API key test successful');
        return true;
    } catch (error) {
        debugSearch('API key test error:', error);
        throw error;
    }
}

// Theme management
function initializeTheme() {
    const theme = localStorage.getItem('theme') || 'light';
    document.documentElement.classList.toggle('dark', theme === 'dark');
}

function toggleTheme() {
    const isDark = document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', !isDark);
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
}

// Event listeners setup
function setupEventListeners() {
    // Theme toggle - both main and mobile
    document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
    
    // Mobile theme toggle
    const mobileThemeToggle = document.getElementById('mobile-theme-toggle');
    if (mobileThemeToggle) {
        mobileThemeToggle.addEventListener('click', () => {
            toggleTheme();
            // Close mobile menu after toggling theme
            const mobileMenu = document.getElementById('mobile-menu');
            mobileMenu.classList.add('hidden');
        });
    }
    
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
    
    // Filter dropdown toggle
    const filterToggle = document.getElementById('filter-toggle');
    const filterDropdown = document.getElementById('filter-dropdown');
    
    filterToggle.addEventListener('click', () => {
        filterDropdown.classList.toggle('hidden');
    });
    
    // Close filter dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!filterToggle.contains(e.target) && !filterDropdown.contains(e.target)) {
            filterDropdown.classList.add('hidden');
        }
    });
    
    // Filter items
    const filterItems = document.querySelectorAll('.filter-item');
    filterItems.forEach(item => {
        item.addEventListener('click', () => {
            const filter = item.dataset.filter;
            applyFilter(filter);
            
            // Update active state
            filterItems.forEach(fi => fi.classList.remove('active'));
            item.classList.add('active');
            
            // Close dropdown
            filterDropdown.classList.add('hidden');
        });
    });
    
    // Search functionality with real-time suggestions
    const searchButton = document.getElementById('search-button');
    const searchText = document.getElementById('search-text');
    const searchButtonMobile = document.getElementById('search-button-mobile');
    const searchTextMobile = document.getElementById('search-text-mobile');
    
    // Enhanced search options
    const searchOptionsBtn = document.getElementById('search-options-btn');
    const searchOptionsDropdown = document.getElementById('search-options-dropdown');
    const advancedSearchBtn = document.getElementById('advanced-search-btn');
    const resetSearchOptions = document.getElementById('reset-search-options');
    
    // Debug: Check if elements exist
    debugSearch('Search elements found:', {
        searchButton: !!searchButton,
        searchText: !!searchText,
        searchButtonMobile: !!searchButtonMobile,
        searchTextMobile: !!searchTextMobile,
        searchOptionsBtn: !!searchOptionsBtn,
        advancedSearchBtn: !!advancedSearchBtn
    });
    
    if (searchButton) {
        searchButton.addEventListener('click', handleSearch);
        debugSearch('Desktop search button listener added');
    } else {
        debugSearch('Desktop search button not found');
    }
    
    if (searchButtonMobile) {
        searchButtonMobile.addEventListener('click', handleSearchMobile);
        debugSearch('Mobile search button listener added');
    } else {
        debugSearch('Mobile search button not found');
    }
    
    // Search options dropdown toggle
    if (searchOptionsBtn && searchOptionsDropdown) {
        searchOptionsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            searchOptionsDropdown.classList.toggle('hidden');
            debugSearch('Search options dropdown toggled');
        });
        
        // Close dropdown when clicking outside
        document.addEventListener('click', (e) => {
            if (!searchOptionsBtn.contains(e.target) && !searchOptionsDropdown.contains(e.target)) {
                searchOptionsDropdown.classList.add('hidden');
            }
        });
    }
    
    // Advanced search button
    if (advancedSearchBtn) {
        advancedSearchBtn.addEventListener('click', performAdvancedSearchFromUI);
        debugSearch('Advanced search button listener added');
    }
    
    // Reset search options
    if (resetSearchOptions) {
        resetSearchOptions.addEventListener('click', resetAdvancedSearchOptions);
    }
    
    // Enhanced search with Enter key and real-time suggestions
    if (searchText) {
        searchText.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                debugSearch('Enter key pressed on desktop search');
                handleSearch();
            }
        });
        debugSearch('Desktop search Enter key listener added');
    }
    
    if (searchTextMobile) {
        searchTextMobile.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                debugSearch('Enter key pressed on mobile search');
                handleSearchMobile();
            }
        });
        debugSearch('Mobile search Enter key listener added');
    }
    
    // Real-time search suggestions with debouncing
    if (searchText) {
        searchText.addEventListener('input', (e) => {
            clearTimeout(searchDebounce);
            searchDebounce = setTimeout(() => {
                showSearchSuggestions(e.target, e.target.value);
            }, 300);
        });
    }
    
    if (searchTextMobile) {
        searchTextMobile.addEventListener('input', (e) => {
            clearTimeout(searchDebounce);
            searchDebounce = setTimeout(() => {
                showSearchSuggestions(e.target, e.target.value);
            }, 300);
        });
    }
    
    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            hideSuggestions();
        }
    });
    
    // Enhanced search input behaviors
    [searchText, searchTextMobile].forEach(input => {
        if (!input) return;
        
        input.addEventListener('input', (e) => {
            const clearBtn = e.target.nextElementSibling;
            if (clearBtn && clearBtn.classList.contains('clear-search')) {
                clearBtn.style.display = e.target.value ? 'block' : 'none';
            }
        });
        
        input.addEventListener('focus', (e) => {
            e.target.style.borderColor = 'rgba(59, 130, 246, 0.5)';
        });
        
        input.addEventListener('blur', (e) => {
            setTimeout(() => {
                e.target.style.borderColor = '';
                hideSuggestions();
            }, 200);
        });
    });
    
    // Enhanced filter dropdown animations
    const filterToggleBtn = document.getElementById('filter-toggle');
    filterToggleBtn.addEventListener('click', () => {
        const dropdown = document.getElementById('filter-dropdown');
        const arrow = filterToggleBtn.querySelector('svg:last-child');
        
        if (dropdown.classList.contains('hidden')) {
            arrow.style.transform = 'rotate(180deg)';
        } else {
            arrow.style.transform = 'rotate(0deg)';
        }
    });
    
    // Filter search functionality
    const filterSearchInput = document.createElement('input');
    filterSearchInput.type = 'text';
    filterSearchInput.placeholder = 'Search filters...';
    filterSearchInput.className = 'w-full p-2 text-sm border border-gray-200 rounded-lg mb-2 dark:border-gray-600 dark:bg-gray-700 dark:text-white';
    
    const enhancedFilterDropdown = document.getElementById('filter-dropdown');
    if (enhancedFilterDropdown.firstChild) {
        enhancedFilterDropdown.insertBefore(filterSearchInput, enhancedFilterDropdown.firstChild);
    }
    
    filterSearchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filterItems = document.querySelectorAll('.filter-item');
        const filterSections = document.querySelectorAll('.filter-section');
        
        filterItems.forEach(item => {
            const text = item.textContent.toLowerCase();
            const shouldShow = text.includes(searchTerm);
            item.style.display = shouldShow ? 'flex' : 'none';
        });
        
        // Hide empty sections
        filterSections.forEach(section => {
            const visibleItems = section.querySelectorAll('.filter-item[style*="flex"]');
            const hasVisibleItems = Array.from(section.querySelectorAll('.filter-item')).some(item => 
                !item.style.display || item.style.display === 'flex'
            );
            section.style.display = hasVisibleItems ? 'block' : 'none';
        });
    });
    
    // Mobile navigation
    const mobileNavItems = document.querySelectorAll('.nav-item-mobile');
    mobileNavItems.forEach(item => {
        item.addEventListener('click', (e) => {
            const category = e.target.dataset.category;
            onNavItemClick(category);
            mobileMenu.classList.add('hidden');
        });
    });
    
    // Preview modal close on background click
    const previewModal = document.getElementById('preview-modal');
    previewModal.addEventListener('click', (e) => {
        if (e.target === previewModal) {
            closePreview();
        }
    });
}

// Enhanced search functionality with autocomplete and suggestions
let searchHistory = JSON.parse(localStorage.getItem('searchHistory')) || [];
let searchSuggestions = ['technology', 'politics', 'sports', 'health', 'business', 'entertainment', 'science', 'world news', 'local news', 'breaking news'];
let searchDebounce = null;

// Debug function to check if search is working
function debugSearch(message, data = null) {
    console.log(`[DEBUG SEARCH] ${message}`, data);
}

// Comprehensive News API Search Functions

// Load available news sources
async function loadAvailableSources() {
    try {
        const response = await fetch(`${API_ENDPOINTS.sources}?apiKey=${API_KEY}`);
        const data = await response.json();
        
        if (data.status === 'ok') {
            availableSources = data.sources;
            updateSearchSuggestions();
        }
    } catch (error) {
        console.error('Error loading sources:', error);
    }
}

// Update search suggestions with source names and categories
function updateSearchSuggestions() {
    // Add source names to suggestions
    const sourceNames = availableSources.map(source => source.name);
    
    // Add categories
    const categoryNames = [...new Set(availableSources.map(source => source.category))];
    
    // Combine all suggestions
    searchSuggestions = [
        ...searchSuggestions,
        ...sourceNames.slice(0, 20), // Limit to avoid too many suggestions
        ...categoryNames,
        ...Object.values(COUNTRIES).slice(0, 10),
        'trending', 'latest', 'breaking news', 'exclusive', 'analysis'
    ];
}

// Main search function that determines the best API endpoint to use
async function performComprehensiveSearch(query, options = {}) {
    debugSearch('Starting comprehensive search', { query, options });
    
    const {
        endpoint = 'auto', // 'auto', 'everything', 'topHeadlines'
        country = null,
        category = null,
        sources = null,
        domains = null,
        excludeDomains = null,
        from = null,
        to = null,
        language = 'en',
        sortBy = 'publishedAt',
        pageSize = 50,
        page = 1,
        searchInTitle = false
    } = options;

    // Determine the best endpoint if auto is selected
    let selectedEndpoint = endpoint;
    if (endpoint === 'auto') {
        selectedEndpoint = determineBestEndpoint(query, options);
    }

    debugSearch('Selected endpoint', selectedEndpoint);
    currentSearchEndpoint = selectedEndpoint;
    currentSearchParams = { query, ...options };

    try {
        showLoading(true);
        hideError();

        let apiUrl;
        let displayText;

        switch (selectedEndpoint) {
            case 'topHeadlines':
                apiUrl = buildTopHeadlinesUrl({ query, country, category, sources, pageSize, page });
                displayText = buildDisplayText('headlines', { query, country, category });
                break;

            case 'everything':
            default:
                apiUrl = buildEverythingUrl({
                    query, sources, domains, excludeDomains, from, to,
                    language, sortBy, pageSize, page, searchInTitle
                });
                displayText = buildDisplayText('everything', { query, language, sortBy });
                break;
        }

        debugSearch('API URL', apiUrl);
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        debugSearch('API Response', data);

        if (data.status === 'error') {
            throw new Error(data.message || 'Failed to fetch news');
        }

        currentArticles = data.articles || [];
        filteredArticles = [...currentArticles];
        
        debugSearch('Articles received', currentArticles.length);

        if (currentArticles.length === 0) {
            showNoResults(true);
            updateCategoryDisplay(`No results found for "${query}"`);
        } else {
            showNoResults(false);
            applyFilter(currentFilter);
            updateCategoryDisplay(displayText);
        }

        // Add to search history
        addToSearchHistory(query);
        clearActiveNav();

    } catch (error) {
        console.error('Error in comprehensive search:', error);
        debugSearch('Search error', error.message);
        showError(error.message || 'Failed to load news. Please try again later.');
        showNoResults(true);
    } finally {
        showLoading(false);
    }
}

// Determine the best API endpoint based on search criteria
function determineBestEndpoint(query, options) {
    const { country, category, sources } = options;
    
    // Use topHeadlines if we have country/category without complex filtering
    if ((country || category) && !options.domains && !options.from && !options.to) {
        return 'topHeadlines';
    }
    
    // Use everything for complex searches
    return 'everything';
}

// Build URL for everything endpoint
function buildEverythingUrl(params) {
    const {
        query, sources, domains, excludeDomains, from, to,
        language, sortBy, pageSize, page, searchInTitle
    } = params;

    let url = `${API_ENDPOINTS.everything}?apiKey=${API_KEY}`;

    if (query) {
        if (searchInTitle) {
            url += `&qInTitle=${encodeURIComponent(query)}`;
        } else {
            url += `&q=${encodeURIComponent(query)}`;
        }
    }
    if (sources) url += `&sources=${sources}`;
    if (domains) url += `&domains=${domains}`;
    if (excludeDomains) url += `&excludeDomains=${excludeDomains}`;
    if (from) url += `&from=${from}`;
    if (to) url += `&to=${to}`;
    if (language) url += `&language=${language}`;
    if (sortBy) url += `&sortBy=${sortBy}`;
    if (pageSize) url += `&pageSize=${pageSize}`;
    if (page && page > 1) url += `&page=${page}`;

    return url;
}

// Build URL for top headlines endpoint
function buildTopHeadlinesUrl(params) {
    const { query, country, category, sources, pageSize, page } = params;

    let url = `${API_ENDPOINTS.topHeadlines}?apiKey=${API_KEY}`;

    if (query) url += `&q=${encodeURIComponent(query)}`;
    if (country) url += `&country=${country}`;
    if (category) url += `&category=${category}`;
    if (sources) url += `&sources=${sources}`;
    if (pageSize) url += `&pageSize=${pageSize}`;
    if (page && page > 1) url += `&page=${page}`;

    return url;
}

// Build display text for search results
function buildDisplayText(endpoint, params) {
    const { query, country, category, language, sortBy } = params;
    
    let text = '';
    
    if (endpoint === 'headlines') {
        text = 'Top Headlines';
        if (category) text += ` - ${category.charAt(0).toUpperCase() + category.slice(1)}`;
        if (country) text += ` in ${COUNTRIES[country] || country.toUpperCase()}`;
        if (query) text += ` about "${query}"`;
    } else {
        text = query ? `Search results for "${query}"` : 'Latest News';
        if (language && language !== 'en') {
            text += ` in ${LANGUAGES[language] || language}`;
        }
        if (sortBy === 'popularity') text += ' (Most Popular)';
        else if (sortBy === 'relevancy') text += ' (Most Relevant)';
    }
    
    return text;
}

// Search by specific sources
async function searchBySources(sourceIds, query = '') {
    const sources = Array.isArray(sourceIds) ? sourceIds.join(',') : sourceIds;
    
    await performComprehensiveSearch(query, {
        endpoint: 'everything',
        sources: sources,
        sortBy: 'publishedAt'
    });
}

// Search by country and category (top headlines)
async function searchTopHeadlines(country = 'us', category = null, query = '') {
    await performComprehensiveSearch(query, {
        endpoint: 'topHeadlines',
        country: country,
        category: category
    });
}

// Search with date range
async function searchWithDateRange(query, fromDate, toDate, options = {}) {
    await performComprehensiveSearch(query, {
        endpoint: 'everything',
        from: fromDate,
        to: toDate,
        sortBy: 'publishedAt',
        ...options
    });
}

// Search by domain
async function searchByDomain(query, domains, excludeDomains = null) {
    await performComprehensiveSearch(query, {
        endpoint: 'everything',
        domains: domains,
        excludeDomains: excludeDomains,
        sortBy: 'relevancy'
    });
}

// Advanced search with multiple parameters
async function advancedSearch(searchConfig) {
    await performComprehensiveSearch(searchConfig.query, searchConfig);
}

// Perform advanced search from UI
function performAdvancedSearchFromUI() {
    const query = document.getElementById('search-text').value.trim();
    if (!query) {
        showToast('Please enter a search term');
        return;
    }
    
    const searchConfig = {
        query: query,
        endpoint: document.getElementById('search-endpoint').value,
        country: document.getElementById('search-country').value || null,
        category: document.getElementById('search-category').value || null,
        sortBy: document.getElementById('search-sortby').value,
        language: document.getElementById('search-language').value,
        from: document.getElementById('search-from-date').value || null,
        to: document.getElementById('search-to-date').value || null,
        searchInTitle: document.getElementById('search-in-title').checked
    };
    
    // Hide the dropdown
    document.getElementById('search-options-dropdown').classList.add('hidden');
    
    // Perform the advanced search
    advancedSearch(searchConfig);
    
    // Clear search input
    document.getElementById('search-text').value = '';
    hideSuggestions();
}

// Reset advanced search options to default
function resetAdvancedSearchOptions() {
    document.getElementById('search-endpoint').value = 'auto';
    document.getElementById('search-country').value = '';
    document.getElementById('search-category').value = '';
    document.getElementById('search-sortby').value = 'publishedAt';
    document.getElementById('search-language').value = 'en';
    document.getElementById('search-from-date').value = '';
    document.getElementById('search-to-date').value = '';
    document.getElementById('search-in-title').checked = false;
}

// Quick search functions for easy access to specific searches
function searchByCountryQuick(countryCode) {
    searchTopHeadlines(countryCode);
}

function searchByCategoryQuick(category) {
    searchTopHeadlines('us', category);
}

function searchBySourceQuick(sourceId) {
    searchBySources(sourceId);
}

// Search shortcuts for common queries
function searchBreakingNews() {
    performComprehensiveSearch('breaking news', {
        endpoint: 'topHeadlines',
        sortBy: 'publishedAt'
    });
}

function searchTrendingNow() {
    performComprehensiveSearch('trending', {
        endpoint: 'everything',
        sortBy: 'popularity',
        from: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0] // Last 24 hours
    });
}

function searchLocalNews() {
    performComprehensiveSearch('local news', {
        endpoint: 'topHeadlines',
        country: 'us' // Default to US, could be made dynamic based on user location
    });
}

// Search handlers
async function handleSearch() {
    debugSearch('handleSearch called');
    const query = document.getElementById('search-text').value.trim();
    debugSearch('Search query from desktop:', query);
    
    if (!query) {
        showToast('Please enter a search term');
        return;
    }
    await performEnhancedSearch(query);
}

async function handleSearchMobile() {
    debugSearch('handleSearchMobile called');
    const query = document.getElementById('search-text-mobile').value.trim();
    debugSearch('Search query from mobile:', query);
    
    if (!query) {
        showToast('Please enter a search term');
        return;
    }
    await performEnhancedSearch(query);
}

// Enhanced search that determines the best search strategy
async function performEnhancedSearch(query) {
    debugSearch('performEnhancedSearch called with query:', query);
    
    // Analyze query to determine search strategy
    const searchStrategy = analyzeSearchQuery(query);
    debugSearch('Search strategy determined:', searchStrategy);
    
    // Perform search based on strategy
    switch (searchStrategy.type) {
        case 'country':
            debugSearch('Using country search strategy');
            await searchTopHeadlines(searchStrategy.country, null, searchStrategy.remainingQuery);
            break;
        case 'category':
            debugSearch('Using category search strategy');
            await searchTopHeadlines('us', searchStrategy.category, searchStrategy.remainingQuery);
            break;
        case 'source':
            debugSearch('Using source search strategy');
            await searchBySources(searchStrategy.sourceId, searchStrategy.remainingQuery);
            break;
        case 'domain':
            debugSearch('Using domain search strategy');
            await searchByDomain(searchStrategy.remainingQuery, searchStrategy.domain);
            break;
        case 'dateRange':
            debugSearch('Using date range search strategy');
            await searchWithDateRange(searchStrategy.remainingQuery, searchStrategy.fromDate, searchStrategy.toDate);
            break;
        default:
            debugSearch('Using default comprehensive search strategy');
            // Try comprehensive search first, fallback to simple search if it fails
            try {
                await performComprehensiveSearch(query, {
                    endpoint: 'auto',
                    sortBy: 'publishedAt',
                    language: 'en'
                });
            } catch (error) {
                debugSearch('Comprehensive search failed, trying simple search:', error.message);
                await simpleSearch(query);
            }
    }
    
    // Clear search inputs and hide suggestions
    const searchTextEl = document.getElementById('search-text');
    const searchTextMobileEl = document.getElementById('search-text-mobile');
    
    if (searchTextEl) searchTextEl.value = '';
    if (searchTextMobileEl) searchTextMobileEl.value = '';
    
    hideSuggestions();
}

// Analyze search query to determine the best search strategy
function analyzeSearchQuery(query) {
    const lowerQuery = query.toLowerCase();
    
    // Check for country names
    for (const [code, name] of Object.entries(COUNTRIES)) {
        if (lowerQuery.includes(name.toLowerCase()) || lowerQuery.includes(code)) {
            return {
                type: 'country',
                country: code,
                remainingQuery: query.replace(new RegExp(name, 'gi'), '').replace(new RegExp(code, 'gi'), '').trim()
            };
        }
    }
    
    // Check for categories
    for (const category of CATEGORIES) {
        if (lowerQuery.includes(category)) {
            return {
                type: 'category',
                category: category,
                remainingQuery: query.replace(new RegExp(category, 'gi'), '').trim()
            };
        }
    }
    
    // Check for news sources
    const matchingSource = availableSources.find(source => 
        lowerQuery.includes(source.name.toLowerCase()) ||
        lowerQuery.includes(source.id.toLowerCase())
    );
    
    if (matchingSource) {
        return {
            type: 'source',
            sourceId: matchingSource.id,
            remainingQuery: query.replace(new RegExp(matchingSource.name, 'gi'), '').trim()
        };
    }
    
    // Check for domain searches (site:domain.com)
    const domainMatch = query.match(/site:([\w.-]+)/i);
    if (domainMatch) {
        return {
            type: 'domain',
            domain: domainMatch[1],
            remainingQuery: query.replace(domainMatch[0], '').trim()
        };
    }
    
    // Check for date ranges (last week, yesterday, etc.)
    if (lowerQuery.includes('last week') || lowerQuery.includes('past week')) {
        const fromDate = new Date();
        fromDate.setDate(fromDate.getDate() - 7);
        return {
            type: 'dateRange',
            fromDate: fromDate.toISOString().split('T')[0],
            toDate: new Date().toISOString().split('T')[0],
            remainingQuery: query.replace(/last week|past week/gi, '').trim()
        };
    }
    
    if (lowerQuery.includes('yesterday')) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return {
            type: 'dateRange',
            fromDate: yesterday.toISOString().split('T')[0],
            toDate: yesterday.toISOString().split('T')[0],
            remainingQuery: query.replace(/yesterday/gi, '').trim()
        };
    }
    
    if (lowerQuery.includes('today')) {
        const today = new Date().toISOString().split('T')[0];
        return {
            type: 'dateRange',
            fromDate: today,
            toDate: today,
            remainingQuery: query.replace(/today/gi, '').trim()
        };
    }
    
    // Default to comprehensive search
    return {
        type: 'comprehensive',
        query: query
    };
}

// Simplified search function for fallback
async function simpleSearch(query) {
    debugSearch('Starting simple search fallback', query);
    
    try {
        showLoading(true);
        hideError();
        
        // Use the everything endpoint for better search results
        const apiUrl = `${API_ENDPOINTS.everything}?q=${encodeURIComponent(query)}&apiKey=${API_KEY}&pageSize=50&sortBy=publishedAt&language=en`;
        debugSearch('Simple search URL:', apiUrl);
        
        const response = await fetch(apiUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        debugSearch('Simple search response:', data);
        
        if (data.status === 'error') {
            throw new Error(data.message || 'Failed to fetch news');
        }
        
        currentArticles = data.articles || [];
        filteredArticles = [...currentArticles];
        
        debugSearch('Simple search articles received:', currentArticles.length);
        
        if (currentArticles.length === 0) {
            showNoResults(true);
            updateCategoryDisplay(`No results found for "${query}"`);
        } else {
            showNoResults(false);
            bindData(currentArticles);
            updateCategoryDisplay(`Search results for "${query}"`);
        }
        
        // Add to search history
        addToSearchHistory(query);
        clearActiveNav();
        
    } catch (error) {
        console.error('Error in simple search:', error);
        debugSearch('Simple search error:', error.message);
        showError(error.message || 'Failed to load news. Please try again later.');
        showNoResults(true);
    } finally {
        showLoading(false);
    }
}

// Search history management
function addToSearchHistory(query) {
    // Remove if already exists
    searchHistory = searchHistory.filter(item => item.toLowerCase() !== query.toLowerCase());
    
    // Add to beginning
    searchHistory.unshift(query);
    
    // Keep only last 10 searches
    searchHistory = searchHistory.slice(0, 10);
    
    // Save to localStorage
    localStorage.setItem('searchHistory', JSON.stringify(searchHistory));
}

// Real-time search suggestions with enhanced intelligence
function showSearchSuggestions(inputElement, query) {
    const suggestionBox = inputElement.nextElementSibling;
    if (!suggestionBox || !suggestionBox.classList.contains('search-suggestions')) return;
    
    if (!query || query.length < 2) {
        suggestionBox.classList.add('hidden');
        return;
    }
    
    // Generate intelligent suggestions
    const suggestions = generateIntelligentSuggestions(query);
    
    if (suggestions.length === 0) {
        suggestionBox.classList.add('hidden');
        return;
    }
    
    suggestionBox.innerHTML = suggestions
        .map(suggestion => `
            <div class="suggestion-item px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 cursor-pointer border-b border-gray-100 dark:border-gray-600 last:border-0"
                 onclick="selectSuggestion('${suggestion.text}', '${inputElement.id}')">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                        ${suggestion.icon}
                        <span class="text-gray-900 dark:text-white">${suggestion.text}</span>
                    </div>
                    <div class="flex items-center space-x-1">
                        ${suggestion.badge ? `<span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${suggestion.badge}</span>` : ''}
                        ${suggestion.isHistory ? 
                            '<svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>' : 
                            '<svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>'
                        }
                    </div>
                </div>
                ${suggestion.description ? `<div class="text-xs text-gray-500 mt-1 ml-6">${suggestion.description}</div>` : ''}
            </div>
        `).join('');
    
    suggestionBox.classList.remove('hidden');
}

// Generate intelligent suggestions based on query analysis
function generateIntelligentSuggestions(query) {
    const lowerQuery = query.toLowerCase();
    const suggestions = [];
    
    // Search history matches
    const historyMatches = searchHistory
        .filter(item => item.toLowerCase().includes(lowerQuery))
        .slice(0, 3)
        .map(item => ({
            text: item,
            icon: '<svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            isHistory: true,
            badge: 'Recent'
        }));
    
    // Country suggestions
    const countryMatches = Object.entries(COUNTRIES)
        .filter(([code, name]) => 
            name.toLowerCase().includes(lowerQuery) || code.toLowerCase().includes(lowerQuery)
        )
        .slice(0, 3)
        .map(([code, name]) => ({
            text: `${name} news`,
            icon: '<svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            badge: 'Country',
            description: `Top headlines from ${name}`
        }));
    
    // Category suggestions
    const categoryMatches = CATEGORIES
        .filter(category => category.toLowerCase().includes(lowerQuery))
        .slice(0, 3)
        .map(category => ({
            text: `${category} news`,
            icon: '<svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path></svg>',
            badge: 'Category',
            description: `Latest ${category} articles`
        }));
    
    // Source suggestions
    const sourceMatches = availableSources
        .filter(source => 
            source.name.toLowerCase().includes(lowerQuery) || 
            source.description.toLowerCase().includes(lowerQuery)
        )
        .slice(0, 3)
        .map(source => ({
            text: `${source.name} articles`,
            icon: '<svg class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path></svg>',
            badge: 'Source',
            description: source.description.length > 50 ? source.description.substring(0, 50) + '...' : source.description
        }));
    
    // Smart query suggestions based on patterns
    const smartSuggestions = generateSmartSuggestions(query);
    
    // Trending keywords
    const trendingSuggestions = [
        'breaking news', 'latest updates', 'trending now', 'top stories'
    ]
        .filter(item => item.toLowerCase().includes(lowerQuery))
        .map(item => ({
            text: item,
            icon: '<svg class="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>',
            badge: 'Trending'
        }));
    
    // Combine all suggestions with priority order
    suggestions.push(...historyMatches);
    suggestions.push(...smartSuggestions);
    suggestions.push(...countryMatches);
    suggestions.push(...categoryMatches);
    suggestions.push(...sourceMatches);
    suggestions.push(...trendingSuggestions);
    
    // Remove duplicates and limit to 8 suggestions
    const uniqueSuggestions = suggestions.filter((suggestion, index, self) => 
        index === self.findIndex(s => s.text === suggestion.text)
    );
    
    return uniqueSuggestions.slice(0, 8);
}

// Generate smart suggestions based on query patterns
function generateSmartSuggestions(query) {
    const suggestions = [];
    const lowerQuery = query.toLowerCase();
    
    // Date-based suggestions
    if (lowerQuery.includes('today') || lowerQuery.includes('latest')) {
        suggestions.push({
            text: `${query} headlines`,
            icon: '<svg class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>',
            badge: 'Headlines'
        });
    }
    
    // Location-based suggestions
    if (lowerQuery.includes('local') || lowerQuery.includes('near')) {
        suggestions.push({
            text: `local ${query.replace(/local|near/gi, '').trim()} news`,
            icon: '<svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path></svg>',
            badge: 'Local'
        });
    }
    
    // Analysis suggestions
    if (lowerQuery.length > 5) {
        suggestions.push({
            text: `${query} analysis`,
            icon: '<svg class="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path></svg>',
            badge: 'Analysis'
        });
        
        suggestions.push({
            text: `${query} updates`,
            icon: '<svg class="w-4 h-4 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>',
            badge: 'Updates'
        });
    }
    
    return suggestions;
}

async function selectSuggestion(suggestion, inputId) {
    debugSearch('selectSuggestion called', { suggestion, inputId });
    document.getElementById(inputId).value = suggestion;
    hideSuggestions();
    await performEnhancedSearch(suggestion);
}

function hideSuggestions() {
    document.querySelectorAll('.search-suggestions').forEach(box => {
        box.classList.add('hidden');
    });
}

// Advanced search with multiple parameters
function performAdvancedSearch(params) {
    const { query, sortBy = 'publishedAt', language = 'en', from, to, domains } = params;
    
    let searchUrl = `${url}${encodeURIComponent(query)}&apiKey=${API_KEY}&pageSize=50&sortBy=${sortBy}&language=${language}`;
    
    if (from) searchUrl += `&from=${from}`;
    if (to) searchUrl += `&to=${to}`;
    if (domains) searchUrl += `&domains=${domains}`;
    
    fetchNewsFromUrl(searchUrl, `Advanced search: "${query}"`);
}

async function fetchNewsFromUrl(customUrl, displayText) {
    try {
        showLoading(true);
        hideError();
        
        const response = await fetch(customUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.status === 'error') {
            throw new Error(data.message || 'Failed to fetch news');
        }
        
        currentArticles = data.articles || [];
        filteredArticles = [...currentArticles];
        
        if (currentArticles.length === 0) {
            showNoResults(true);
        } else {
            showNoResults(false);
            applyFilter(currentFilter);
        }
        
        updateCategoryDisplay(displayText);
        clearActiveNav();
        
    } catch (error) {
        console.error('Error fetching news:', error);
        showError(error.message || 'Failed to load news. Please try again later.');
        showNoResults(true);
    } finally {
        showLoading(false);
    }
}

// Reload function
function reload() {
    window.location.reload();
}

// News fetching with improved error handling and loading states (Legacy compatibility)
async function fetchNews(query) {
    // Use the new comprehensive search system for backward compatibility
    await performComprehensiveSearch(query, {
        endpoint: 'auto',
        sortBy: 'publishedAt',
        language: 'en'
    });
    
    // Update currentCategory for legacy compatibility
    currentCategory = query;
}

// UI state management
function showLoading(show) {
    const loading = document.getElementById('loading');
    loading.classList.toggle('hidden', !show);
}

function showError(message) {
    const errorDiv = document.getElementById('error-message');
    const errorText = document.getElementById('error-text');
    errorText.textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    const errorDiv = document.getElementById('error-message');
    errorDiv.classList.add('hidden');
}

function showNoResults(show) {
    const noResults = document.getElementById('no-results');
    noResults.classList.toggle('hidden', !show);
}

function updateCategoryDisplay(text) {
    const categoryDisplay = document.getElementById('category-display');
    categoryDisplay.textContent = text;
}

// Enhanced filter functionality with date ranges and advanced options
function applyFilter(filter) {
    currentFilter = filter;
    let articlesToShow = [...currentArticles];
    let filterDescription = '';
    
    switch(filter) {
        case 'today':
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            articlesToShow = currentArticles.filter(article => {
                const articleDate = new Date(article.publishedAt);
                articleDate.setHours(0, 0, 0, 0);
                return articleDate.getTime() === today.getTime();
            });
            filterDescription = 'Today';
            break;
            
        case 'yesterday':
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            yesterday.setHours(0, 0, 0, 0);
            const yesterdayEnd = new Date(yesterday);
            yesterdayEnd.setHours(23, 59, 59, 999);
            
            articlesToShow = currentArticles.filter(article => {
                const articleDate = new Date(article.publishedAt);
                return articleDate >= yesterday && articleDate <= yesterdayEnd;
            });
            filterDescription = 'Yesterday';
            break;
            
        case 'week':
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            articlesToShow = currentArticles.filter(article => {
                const articleDate = new Date(article.publishedAt);
                return articleDate >= weekAgo;
            });
            filterDescription = 'This Week';
            break;
            
        case 'month':
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            articlesToShow = currentArticles.filter(article => {
                const articleDate = new Date(article.publishedAt);
                return articleDate >= monthAgo;
            });
            filterDescription = 'This Month';
            break;
            
        case 'popular':
            // Enhanced popularity algorithm
            const popularSources = [
                'BBC News', 'CNN', 'Reuters', 'Associated Press', 'NPR', 
                'The Guardian', 'The New York Times', 'Washington Post',
                'Bloomberg', 'TechCrunch', 'Wired', 'The Verge'
            ];
            
            articlesToShow = currentArticles
                .map(article => ({
                    ...article,
                    popularityScore: calculatePopularityScore(article, popularSources)
                }))
                .sort((a, b) => b.popularityScore - a.popularityScore);
            
            filterDescription = 'Most Popular';
            break;
            
        case 'trending':
            // Enhanced trending algorithm based on recency and engagement indicators
            articlesToShow = currentArticles
                .map(article => ({
                    ...article,
                    trendingScore: calculateTrendingScore(article)
                }))
                .sort((a, b) => b.trendingScore - a.trendingScore)
                .slice(0, Math.min(20, currentArticles.length)); // Top 20 trending
            
            filterDescription = 'Trending Now';
            break;
            
        case 'images':
            // Filter articles with high-quality images
            articlesToShow = currentArticles.filter(article => 
                article.urlToImage && 
                !article.urlToImage.includes('placeholder') &&
                !article.urlToImage.includes('default')
            );
            filterDescription = 'With Images';
            break;
            
        case 'videos':
            // Filter articles likely to contain videos (based on source and keywords)
            const videoSources = ['YouTube', 'Vimeo', 'BBC', 'CNN', 'NBC'];
            const videoKeywords = ['video', 'watch', 'live', 'stream', 'footage'];
            
            articlesToShow = currentArticles.filter(article => {
                const hasVideoSource = videoSources.some(source => 
                    article.source.name.toLowerCase().includes(source.toLowerCase())
                );
                const hasVideoKeywords = videoKeywords.some(keyword => 
                    (article.title + ' ' + (article.description || '')).toLowerCase().includes(keyword)
                );
                return hasVideoSource || hasVideoKeywords;
            });
            filterDescription = 'Video Content';
            break;
            
        case 'local':
            // Filter for local/regional news
            const localKeywords = ['local', 'city', 'state', 'regional', 'county', 'municipal'];
            articlesToShow = currentArticles.filter(article => {
                const content = (article.title + ' ' + (article.description || '')).toLowerCase();
                return localKeywords.some(keyword => content.includes(keyword));
            });
            filterDescription = 'Local News';
            break;
            
        case 'all':
        default:
            // Show all articles, sorted by publish date (newest first)
            articlesToShow = currentArticles.sort((a, b) => {
                return new Date(b.publishedAt) - new Date(a.publishedAt);
            });
            filterDescription = '';
            break;
    }
    
    filteredArticles = articlesToShow;
    bindData(filteredArticles);
    
    // Update category display with filter info
    const baseCategory = currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1);
    const filterText = filterDescription ? ` (${filterDescription})` : '';
    updateCategoryDisplay(`${baseCategory} News${filterText}`);
    
    // Update filter UI
    updateFilterUI(filter, filteredArticles.length);
}

// Calculate popularity score based on various factors
function calculatePopularityScore(article, popularSources) {
    let score = 0;
    
    // Source credibility score
    const sourceIndex = popularSources.findIndex(source => 
        article.source.name.toLowerCase().includes(source.toLowerCase())
    );
    if (sourceIndex !== -1) {
        score += (popularSources.length - sourceIndex) * 2;
    }
    
    // Recency score (more recent = higher score)
    const hoursAgo = (Date.now() - new Date(article.publishedAt)) / (1000 * 60 * 60);
    if (hoursAgo < 1) score += 10;
    else if (hoursAgo < 6) score += 8;
    else if (hoursAgo < 24) score += 5;
    else if (hoursAgo < 48) score += 2;
    
    // Content quality indicators
    if (article.urlToImage) score += 2;
    if (article.description && article.description.length > 100) score += 2;
    if (article.title && article.title.length > 50) score += 1;
    
    return score;
}

// Calculate trending score
function calculateTrendingScore(article) {
    let score = 0;
    
    // Heavy weight on recency for trending
    const hoursAgo = (Date.now() - new Date(article.publishedAt)) / (1000 * 60 * 60);
    if (hoursAgo < 2) score += 20;
    else if (hoursAgo < 6) score += 15;
    else if (hoursAgo < 12) score += 10;
    else if (hoursAgo < 24) score += 5;
    
    // Trending keywords
    const trendingKeywords = ['breaking', 'urgent', 'live', 'update', 'developing', 'exclusive', 'emergency'];
    const content = (article.title + ' ' + (article.description || '')).toLowerCase();
    trendingKeywords.forEach(keyword => {
        if (content.includes(keyword)) score += 5;
    });
    
    // Social media indicators
    const socialKeywords = ['viral', 'trending', 'social', 'twitter', 'facebook', 'instagram'];
    socialKeywords.forEach(keyword => {
        if (content.includes(keyword)) score += 3;
    });
    
    return score;
}

// Update filter UI with count
function updateFilterUI(activeFilter, resultCount) {
    // Update active filter button
    document.querySelectorAll('.filter-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.filter === activeFilter) {
            item.classList.add('active');
        }
    });
    
    // Update filter toggle to show active filter
    const filterToggle = document.getElementById('filter-toggle');
    const filterText = filterToggle.querySelector('span');
    const filterLabels = {
        'all': 'All',
        'today': 'Today',
        'yesterday': 'Yesterday', 
        'week': 'Week',
        'month': 'Month',
        'popular': 'Popular',
        'trending': 'Trending',
        'images': 'Images',
        'videos': 'Videos',
        'local': 'Local'
    };
    
    filterText.textContent = `${filterLabels[activeFilter] || 'Filter'} (${resultCount})`;
}

// Preview functionality
function showPreview(event) {
    event.stopPropagation();
    const card = event.target.closest('article');
    const articleData = JSON.parse(card.dataset.articleData);
    currentPreviewArticle = articleData;
    
    // Populate preview modal
    document.getElementById('preview-img').src = articleData.urlToImage;
    document.getElementById('preview-title').textContent = articleData.title;
    document.getElementById('preview-desc').textContent = articleData.description || 'No description available.';
    document.getElementById('preview-source').textContent = articleData.source;
    
    const date = new Date(articleData.publishedAt);
    const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    document.getElementById('preview-date').textContent = formattedDate;
    
    // Set up read more button
    document.getElementById('preview-read-more').onclick = () => {
        window.open(articleData.url, '_blank');
        trackArticleView(articleData);
    };
    
    // Show modal
    document.getElementById('preview-modal').classList.remove('hidden');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closePreview() {
    document.getElementById('preview-modal').classList.add('hidden');
    document.body.style.overflow = 'auto'; // Restore scrolling
    currentPreviewArticle = null;
}

function shareFromPreview() {
    if (!currentPreviewArticle) return;
    
    if (navigator.share) {
        navigator.share({
            title: currentPreviewArticle.title,
            text: currentPreviewArticle.description,
            url: currentPreviewArticle.url
        }).catch(console.error);
    } else {
        navigator.clipboard.writeText(currentPreviewArticle.url).then(() => {
            showToast('Article link copied to clipboard!');
        }).catch(() => {
            showToast('Unable to share article');
        });
    }
}

function bookmarkFromPreview() {
    if (!currentPreviewArticle) return;
    
    const isBookmarked = bookmarkedArticles.some(a => a.url === currentPreviewArticle.url);
    
    if (isBookmarked) {
        bookmarkedArticles = bookmarkedArticles.filter(a => a.url !== currentPreviewArticle.url);
        showToast('Removed from bookmarks');
    } else {
        bookmarkedArticles.push(currentPreviewArticle);
        showToast('Added to bookmarks');
    }
    
    localStorage.setItem('bookmarkedArticles', JSON.stringify(bookmarkedArticles));
}

// Enhanced data binding with improved card layout
function bindData(articles) {
    const cardsContainer = document.getElementById("cards-container");
    const newsCardTemplate = document.getElementById("template-news-card");

    cardsContainer.innerHTML = "";

    const validArticles = articles.filter(article => 
        article.urlToImage && 
        article.title && 
        article.description && 
        !article.title.includes('[Removed]')
    );

    validArticles.forEach((article, index) => {
        const cardClone = newsCardTemplate.content.cloneNode(true);
        fillDataInCard(cardClone, article, index);
        cardsContainer.appendChild(cardClone);
    });
}

// Enhanced card filling with better formatting
function fillDataInCard(cardClone, article, index) {
    const newsImg = cardClone.querySelector("#news-img");
    const newsTitle = cardClone.querySelector("#news-title");
    const newsSource = cardClone.querySelector("#news-source");
    const newsDesc = cardClone.querySelector("#news-desc");
    const newsDate = cardClone.querySelector("#news-date");
    const newsCategory = cardClone.querySelector("#news-category");

    // Set image with fallback
    newsImg.src = article.urlToImage;
    newsImg.onerror = function() {
        this.src = 'https://via.placeholder.com/400x200/e5e7eb/6b7280?text=No+Image';
    };
    
    // Set content
    newsTitle.textContent = article.title;
    newsDesc.textContent = article.description || 'No description available.';
    newsSource.textContent = article.source.name || 'Unknown Source';
    
    // Format date
    const date = new Date(article.publishedAt);
    const formattedDate = date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
        });
    newsDate.textContent = formattedDate;
    
    // Set category
    newsCategory.textContent = currentCategory === 'India' ? 'General' : currentCategory;
    
    // Add click handler for opening article
    const card = cardClone.querySelector('article');
    card.addEventListener("click", (e) => {
        // Don't trigger if clicking on action buttons
        if (e.target.closest('button')) return;
        
        window.open(article.url, "_blank");
        
        // Track article view
        trackArticleView(article);
    });
    
    // Store article data for sharing and bookmarking
    card.dataset.articleData = JSON.stringify({
        title: article.title,
        url: article.url,
        description: article.description,
        source: article.source.name,
        publishedAt: article.publishedAt,
        urlToImage: article.urlToImage
    });
}

// Article interaction functions
function shareArticle(event) {
    event.stopPropagation();
    const card = event.target.closest('article');
    const articleData = JSON.parse(card.dataset.articleData);
    
    if (navigator.share) {
        navigator.share({
            title: articleData.title,
            text: articleData.description,
            url: articleData.url
        }).catch(console.error);
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(articleData.url).then(() => {
            showToast('Article link copied to clipboard!');
        }).catch(() => {
            showToast('Unable to share article');
        });
    }
}

function bookmarkArticle(event) {
    event.stopPropagation();
    const card = event.target.closest('article');
    const articleData = JSON.parse(card.dataset.articleData);
    const button = event.target.closest('button');
    
    const isBookmarked = bookmarkedArticles.some(a => a.url === articleData.url);
    
    if (isBookmarked) {
        // Remove bookmark
        bookmarkedArticles = bookmarkedArticles.filter(a => a.url !== articleData.url);
        button.innerHTML = `
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
            </svg>
        `;
        showToast('Removed from bookmarks');
    } else {
        // Add bookmark
        bookmarkedArticles.push(articleData);
        button.innerHTML = `
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"></path>
            </svg>
        `;
        showToast('Added to bookmarks');
    }
    
    localStorage.setItem('bookmarkedArticles', JSON.stringify(bookmarkedArticles));
}

function trackArticleView(article) {
    // Simple analytics - could be enhanced
    const views = JSON.parse(localStorage.getItem('articleViews') || '{}');
    views[article.url] = (views[article.url] || 0) + 1;
    localStorage.setItem('articleViews', JSON.stringify(views));
}

function showToast(message) {
    // Create a simple toast notification
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-opacity';
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 2000);
}

// Enhanced navigation with better state management
let curSelectedNav = null;

function onNavItemClick(id) {
    const categoryMap = {
        'CRICKET': 'cricket',
        'FINANCE': 'finance',
        'POLITICS': 'politics', 
        'TECHNOLOGY': 'technology',
        'HEALTH': 'health'
    };
    
    const actualQuery = categoryMap[id] || id;
    currentCategory = actualQuery;
    
    fetchNews(actualQuery);
    setActiveNav(id);
    updateCategoryDisplay(`Latest ${actualQuery.charAt(0).toUpperCase() + actualQuery.slice(1)} News`);
    
    // Clear search inputs
    document.getElementById('search-text').value = '';
    document.getElementById('search-text-mobile').value = '';
}

function setActiveNav(id) {
    // Clear previous active state
    clearActiveNav();
    
    // Set new active state
    const navItem = document.getElementById(id);
    if (navItem) {
        navItem.classList.add('active');
        curSelectedNav = navItem;
    }
}

function clearActiveNav() {
    if (curSelectedNav) {
        curSelectedNav.classList.remove('active');
        curSelectedNav = null;
    }
    
    // Also clear from all nav items
    const allNavItems = document.querySelectorAll('.nav-item');
    allNavItems.forEach(item => {
        item.classList.remove('active');
    });
}

// Additional utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Intersection Observer for lazy loading
function setupLazyLoading() {
    const imageObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.classList.remove('image-placeholder');
                observer.unobserve(img);
            }
        });
    });
    
    document.querySelectorAll('img[data-src]').forEach(img => {
        imageObserver.observe(img);
    });
}

// Keyboard navigation support
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'k':
                e.preventDefault();
                document.getElementById('search-text').focus();
                break;
            case 'd':
                e.preventDefault();
                toggleTheme();
                break;
        }
    }
    
    // Close preview modal with Escape key
    if (e.key === 'Escape') {
        const previewModal = document.getElementById('preview-modal');
        if (!previewModal.classList.contains('hidden')) {
            closePreview();
        }
    }
});

// Performance monitoring
function logPerformance() {
    if ('performance' in window) {
        window.addEventListener('load', () => {
            const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart;
            console.log(`Page load time: ${loadTime}ms`);
        });
    }
}

// Call performance monitoring
logPerformance();

// Service Worker registration for offline support (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment to enable service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered:', registration))
        //     .catch(error => console.log('SW registration failed:', error));
    });
}