// Chatbot with Gemini API and proper conversation memory
var chatbotConfig = {
    apiKey: 'AIzaSyA8kbyzPnCe6gJTC_tDbCoWwIkKRiyOlcs',
    apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
  systemPrompt: 'You are a helpful assistant for Government Polytechnic Arvi (GP Arvi). The college offers Chemical Engineering, Civil Engineering, Computer Engineering, Electrical Engineering, Electronics & Telecommunication Engineering, and Mechanical Engineering. It is approved by AICTE, recognised by DTE & affiliated to MSBTE. Contact: principal.gparvi@dtemaharashtra.gov.in. Keep responses concise and helpful.',
  history: []
};

function initChatbot() {
    // Create chatbot HTML structure
    var chatbotHTML = `
        <button class="chatbot-button" id="chatbotButton">
            <svg viewBox="0 0 24 24">
                <path d="M20,2H4A2,2 0 0,0 2,4V22L6,18H20A2,2 0 0,0 22,16V4A2,2 0 0,0 20,2M6,9H18V11H6V9M14,14H6V12H14V14Z"/>
            </svg>
        </button>
        
        <div class="chatbot-popup" id="chatbotPopup">
            <div class="chatbot-header">
                <div class="chatbot-title">GP Arvi Assistant</div>
                <button class="chatbot-close" id="chatbotClose">&times;</button>
            </div>
            
            <div class="chatbot-messages" id="chatbotMessages">
                <div class="message bot">
                    <div class="message-content">
                        Hello! I'm the GP Arvi AI assistant. How can I help you today?
                    </div>
                </div>
            </div>
            
            <div class="chatbot-input">
                <input type="text" id="chatbotInput" placeholder="Type your message...">
                <button class="chatbot-send" id="chatbotSend">Send</button>
            </div>
        </div>
    `;
    
    // Add chatbot to body
    document.body.insertAdjacentHTML('beforeend', chatbotHTML);
    
    // Get elements
    var button = document.getElementById('chatbotButton');
    var popup = document.getElementById('chatbotPopup');
    var closeBtn = document.getElementById('chatbotClose');
    var input = document.getElementById('chatbotInput');
    var sendBtn = document.getElementById('chatbotSend');
    var messages = document.getElementById('chatbotMessages');
    
    // Event listeners
    button.addEventListener('click', function() {
        popup.classList.add('active');
        input.focus();
    });
    
    closeBtn.addEventListener('click', function() {
        popup.classList.remove('active');
    });
    
    sendBtn.addEventListener('click', sendMessage);
    
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    function sendMessage() {
        var message = input.value.trim();
        if (message === '') return;
        
        // Add user message
        addMessage(message, 'user');
        input.value = '';
        
        // Get AI response
        getBotResponse(message);
    }
    
    function addMessage(text, sender) {
        var messageDiv = document.createElement('div');
        messageDiv.className = 'message ' + sender;
        messageDiv.innerHTML = '<div class="message-content">' + text + '</div>';
        messages.appendChild(messageDiv);
        messages.scrollTop = messages.scrollHeight;
    }
    
    function buildContents(userMessage) {
        var MAX_TURNS = 16;
        var history = chatbotConfig.history.slice(-MAX_TURNS);
        var contents = [];
        
        contents.push({
            role: 'user',
            parts: [{ text: chatbotConfig.systemPrompt }]
        });
        
        for (var i = 0; i < history.length; i++) {
            contents.push(history[i]);
        }
        
        contents.push({
            role: 'user',
            parts: [{ text: userMessage }]
        });
        
        return contents;
    }
    
    function getBotResponse(userMessage) {
        addMessage('Typing...', 'bot');
        var typingMessage = messages.lastElementChild;
        
        // Simple request format
        var requestData = {
            contents: [{
                parts: [{
                    text: chatbotConfig.systemPrompt + '\n\nUser: ' + userMessage
                }]
            }]
        };
        
        console.log('Sending request:', requestData);
        
        fetch('http://localhost:5000/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: chatbotConfig.systemPrompt + '\n\nUser: ' + userMessage })
        })
        .then(function(response) {
            console.log('Response status:', response.status);
            return response.json();
        })
        .then(function(data) {
            console.log('Response data:', data);
            messages.removeChild(typingMessage);
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0]) {
                var text = data.candidates[0].content.parts[0].text;
                addMessage(text, 'bot');
            } else {
                console.log('No valid response found');
                addMessage('Sorry, I could not generate a response. Please try again.', 'bot');
            }
        })
        .catch(function(error) {
            console.error('Error:', error);
            messages.removeChild(typingMessage);
            addMessage('Network error: ' + error.message, 'bot');
        });
    }
}

// Initialize chatbot when page loads
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbot);
} else {
    initChatbot();
}