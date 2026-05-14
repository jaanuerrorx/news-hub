# 📰 NewsHub - Advanced News Aggregator

A modern, responsive news aggregation website built with vanilla JavaScript, featuring advanced search functionality, smart filtering, and a beautiful UI.

## 🌟 Features

### 🔍 Advanced Search
- **Real-time Search Suggestions**: Autocomplete with search history and predefined suggestions
- **Smart Search Algorithm**: Debounced input with intelligent query processing
- **Search History Management**: Persistent storage of recent searches
- **Keyboard Shortcuts**: Quick access with Ctrl+K

### 🔧 Intelligent Filtering
- **Time-based Filters**: Today, Yesterday, This Week, This Month
- **Popularity Filters**: Trending Now, Most Popular
- **Content Type Filters**: With Images, Video Content, Local News
- **Filter Search**: Search within filter options
- **Advanced Algorithms**: Multi-factor popularity and trending scoring

### 🎨 User Experience
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Dark Mode Support**: Complete dark/light theme switching
- **Glass Morphism UI**: Modern transparent design elements
- **Smooth Animations**: Micro-interactions and transitions
- **Accessibility**: ARIA attributes and keyboard navigation

### 📱 Technical Features
- **News API Integration**: Real-time news fetching from NewsAPI.org
- **Local Storage**: Persistent user preferences and search history
- **Performance Optimized**: Debounced searches and efficient DOM manipulation
- **Cross-browser Compatible**: Works on all modern browsers
- **PWA Ready**: Service worker support for offline functionality

## 🚀 Live Demo

Visit the live website: [NewsHub on GitHub Pages](https://your-username.github.io/newshub)

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS with custom CSS enhancements
- **API**: NewsAPI.org for real-time news data
- **Icons**: Heroicons SVG icon set
- **Hosting**: GitHub Pages

## 📁 Project Structure

```
newshub/
├── index.html          # Main HTML file
├── news.js            # Main JavaScript functionality
├── custom.css         # Custom styles and enhancements
├── news logo.jpg      # Logo image
├── hbac.jpg          # Footer logo
├── .gitignore        # Git ignore rules
└── README.md         # Project documentation
```

## 🔧 Installation & Setup

### Prerequisites
- Git installed on your machine
- A NewsAPI.org API key (free tier available)

### Local Development
1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/newshub.git
   cd newshub
   ```

2. **Set up API Key**:
   - Sign up at [NewsAPI.org](https://newsapi.org/)
   - Replace the API key in `news.js`:
     ```javascript
     const API_KEY = "your-api-key-here";
     ```

3. **Start local server**:
   ```bash
   # Using Python
   python -m http.server 8080
   
   # Using Node.js
   npx serve -p 8080
   
   # Using PHP
   php -S localhost:8080
   ```

4. **Open in browser**: Visit `http://localhost:8080`

## 🌐 GitHub Pages Deployment

This project is configured for easy deployment to GitHub Pages:

1. **Push to GitHub**: All files are ready for GitHub hosting
2. **Enable GitHub Pages**: Go to repository Settings > Pages
3. **Select Source**: Choose "Deploy from a branch" and select "main"
4. **Access Your Site**: Visit `https://your-username.github.io/newshub`

## 🎯 Key Features Overview

### Search Functionality
- ✅ Real-time autocomplete suggestions
- ✅ Search history with localStorage persistence
- ✅ Debounced input for performance optimization
- ✅ Clear search functionality
- ✅ Mobile-optimized search interface

### Filter System
- ✅ 10+ comprehensive filter options
- ✅ Sectioned filter dropdown with icons
- ✅ Active filter highlighting
- ✅ Filter search within dropdown
- ✅ Smart filtering algorithms

### User Interface
- ✅ Responsive design for all devices
- ✅ Dark/light mode with smooth transitions
- ✅ Glass morphism design elements
- ✅ Smooth animations and micro-interactions
- ✅ Loading states and error handling

### Performance
- ✅ Optimized API calls with error handling
- ✅ Efficient DOM manipulation
- ✅ Lazy loading for images
- ✅ Debounced search input
- ✅ Cached suggestions and history

## 🔑 API Configuration

The project uses NewsAPI.org for fetching news data. To use your own API key:

1. Get a free API key from [NewsAPI.org](https://newsapi.org/)
2. Replace the API key in `news.js`:
   ```javascript
   const API_KEY = "your-newsapi-key-here";
   ```

## 🎨 Customization

### Styling
- Modify `custom.css` for design changes
- Tailwind classes in `index.html` for utility styling
- CSS custom properties for easy theming

### Functionality
- `news.js` contains all JavaScript functionality
- Modular functions for easy maintenance
- Well-commented code for understanding

## 📱 Browser Support

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- [NewsAPI.org](https://newsapi.org/) for providing the news data API
- [Tailwind CSS](https://tailwindcss.com/) for the utility-first CSS framework
- [Heroicons](https://heroicons.com/) for the beautiful SVG icons
- [GitHub Pages](https://pages.github.com/) for free hosting

## 📞 Contact

For questions or suggestions, feel free to reach out:
- GitHub: [@your-username](https://github.com/your-username)
- Project Link: [https://github.com/your-username/newshub](https://github.com/your-username/newshub)

---

⭐ **Star this repository if you found it helpful!**