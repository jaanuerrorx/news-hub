// Simple test to verify search functionality
console.log("Testing search functionality...");

// Test the API key
const API_KEY = "53813f28329f401fbc458be98ba84802";
console.log("API Key:", API_KEY ? "Present" : "Missing");

// Test the search function
async function testSearch() {
    try {
        console.log("Testing search with query: 'technology'");
        const query = 'technology';
        const response = await fetch(`https://newsapi.org/v2/everything?q=${query}&apiKey=${API_KEY}&pageSize=5`);
        const data = await response.json();
        
        if (data.status === 'ok') {
            console.log("Search test successful!");
            console.log(`Found ${data.totalResults} articles`);
            console.log("First article:", data.articles[0].title);
        } else {
            console.log("Search test failed:", data.message);
        }
    } catch (error) {
        console.log("Search test error:", error.message);
    }
}

// Run the test
testSearch();