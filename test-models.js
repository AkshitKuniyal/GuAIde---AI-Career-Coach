
const API_KEY = process.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
    console.error("No API KEY found in environment");
    process.exit(1);
}

async function listModels() {
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        const data = await response.json();
        if (data.error) {
            console.error("API Error:", data.error);
        } else {
            console.log("First 5 Models:");
            data.models.slice(0, 5).forEach(m => console.log(`- ${m.name}`));
        }
    } catch (e) {
        console.error("Fetch error:", e);
    }
}

listModels();
