// DOM Elements
const learningOutcomesTextarea = document.getElementById('learningOutcomes');
const saveOutcomesBtn = document.getElementById('saveOutcomes');
const outcomesStatus = document.getElementById('outcomesStatus');
const editor = document.getElementById('editor');
const checkWithAIBtn = document.getElementById('checkWithAI');
const clearEditorBtn = document.getElementById('clearEditor');
const wordCountSpan = document.getElementById('wordCount');
const charCountSpan = document.getElementById('charCount');
const feedbackSection = document.getElementById('feedbackSection');
const feedbackContent = document.getElementById('feedbackContent');
const highlightedEditor = document.getElementById('highlightedEditor');
const closeFeedbackBtn = document.getElementById('closeFeedback');
const loadingOverlay = document.getElementById('loadingOverlay');
const toolbarButtons = document.querySelectorAll('.toolbar-btn');
const fontSizeSelect = document.getElementById('fontSize');

// State
let savedOutcomes = [];
let currentFeedback = null;

// LM Studio API Configuration
const API_URL = 'http://127.0.0.1:1234/v1/chat/completions';
const MODELS_URL = 'http://127.0.0.1:1234/v1/models';
let currentModel = null; // Will be auto-detected

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    setupEventListeners();
    updateWordCount();
});

// Event Listeners
function setupEventListeners() {
    // Save outcomes
    saveOutcomesBtn.addEventListener('click', saveOutcomes);
    
    // Check with AI
    checkWithAIBtn.addEventListener('click', checkWithAI);
    
    // Clear editor
    clearEditorBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all content?')) {
            editor.innerHTML = '';
            updateWordCount();
            saveToLocalStorage();
        }
    });
    
    // Close feedback
    closeFeedbackBtn.addEventListener('click', () => {
        feedbackSection.style.display = 'none';
    });
    
    // Editor changes
    editor.addEventListener('input', () => {
        updateWordCount();
        saveToLocalStorage();
    });
    
    // Toolbar buttons
    toolbarButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const action = btn.getAttribute('data-action');
            executeCommand(action);
        });
    });
    
    // Font size select
    fontSizeSelect.addEventListener('change', (e) => {
        if (e.target.value) {
            document.execCommand('fontSize', false, e.target.value);
        }
    });
    
    // Keyboard shortcuts
    editor.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch(e.key.toLowerCase()) {
                case 'b':
                    e.preventDefault();
                    executeCommand('bold');
                    break;
                case 'i':
                    e.preventDefault();
                    executeCommand('italic');
                    break;
                case 'u':
                    e.preventDefault();
                    executeCommand('underline');
                    break;
            }
        }
    });
    
    // Auto-save on outcomes change
    learningOutcomesTextarea.addEventListener('input', () => {
        saveToLocalStorage();
    });
}

// Toolbar Commands
function executeCommand(command) {
    editor.focus();
    
    switch(command) {
        case 'h1':
            document.execCommand('formatBlock', false, '<h1>');
            break;
        case 'h2':
            document.execCommand('formatBlock', false, '<h2>');
            break;
        case 'h3':
            document.execCommand('formatBlock', false, '<h3>');
            break;
        case 'code':
            document.execCommand('formatBlock', false, '<pre>');
            break;
        case 'blockquote':
            document.execCommand('formatBlock', false, '<blockquote>');
            break;
        case 'createLink':
            const url = prompt('Enter the URL:');
            if (url) {
                document.execCommand('createLink', false, url);
            }
            break;
        case 'insertImage':
            const imgUrl = prompt('Enter the image URL:');
            if (imgUrl) {
                document.execCommand('insertImage', false, imgUrl);
            }
            break;
        default:
            document.execCommand(command, false, null);
    }
}

// Save Outcomes
function saveOutcomes() {
    const outcomesText = learningOutcomesTextarea.value.trim();
    
    if (!outcomesText) {
        showOutcomesStatus('Please enter at least one learning outcome.', false);
        return;
    }
    
    // Parse outcomes (split by newlines and filter empty lines)
    savedOutcomes = outcomesText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    showOutcomesStatus(`✓ Saved ${savedOutcomes.length} learning outcome(s)`, true);
    saveToLocalStorage();
}

// Show Outcomes Status
function showOutcomesStatus(message, success) {
    outcomesStatus.textContent = message;
    outcomesStatus.className = 'outcomes-status ' + (success ? 'success' : 'error');
    
    setTimeout(() => {
        outcomesStatus.style.display = 'none';
    }, 3000);
}

// Update Word Count
function updateWordCount() {
    const text = editor.innerText || '';
    const words = text.trim().split(/\s+/).filter(word => word.length > 0);
    const chars = text.length;
    
    wordCountSpan.textContent = `${words.length} words`;
    charCountSpan.textContent = `${chars} characters`;
}

// Check with AI
async function checkWithAI() {
    // Validate
    if (savedOutcomes.length === 0) {
        alert('Please save your learning outcomes first!');
        return;
    }
    
    const content = editor.innerText.trim();
    if (!content) {
        alert('Please write some content first!');
        return;
    }
    
    // Show loading
    loadingOverlay.style.display = 'flex';
    
    try {
        // Call AI API
        const feedback = await analyzeWithAI(savedOutcomes, content);
        
        // Display feedback
        displayFeedback(feedback);
        
        // Show feedback section
        feedbackSection.style.display = 'block';
        feedbackSection.scrollIntoView({ behavior: 'smooth' });
        
    } catch (error) {
        console.error('AI Analysis Error:', error);
        
        let errorMessage = 'Error connecting to AI service.\n\n';
        
        if (error.message.includes('CORS')) {
            errorMessage += 'CORS Issue Detected:\n';
            errorMessage += '1. Make sure LM Studio is running at http://127.0.0.1:1234\n';
            errorMessage += '2. In LM Studio, go to Settings > Server and enable "Allow CORS"\n';
            errorMessage += '3. Or try starting LM Studio with --cors flag\n\n';
        } else if (error.message.includes('NetworkError') || error.message.includes('Failed to fetch')) {
            errorMessage += 'Network Connection Issue:\n';
            errorMessage += '1. Check if LM Studio is running on port 1234\n';
            errorMessage += '2. Verify the model is loaded in LM Studio\n';
            errorMessage += '3. Try restarting LM Studio\n\n';
        } else if (error.message.includes('messages') || error.message.includes('model')) {
            errorMessage += 'API Format Issue:\n';
            errorMessage += '1. Make sure you have the correct model loaded\n';
            errorMessage += '2. Check LM Studio model compatibility\n\n';
        }
        
        errorMessage += 'Technical Error: ' + error.message;
        
        alert(errorMessage);
    } finally {
        loadingOverlay.style.display = 'none';
    }
}

// Get available model from LM Studio
async function getLoadedModel() {
    try {
        const response = await fetch(MODELS_URL);
        if (response.ok) {
            const data = await response.json();
            if (data.data && data.data.length > 0) {
                // Return the first loaded model
                return data.data[0].id;
            }
        }
    } catch (error) {
        console.warn('Could not fetch model list:', error);
    }
    // Fallback to a generic model identifier
    return 'local-model';
}

// Analyze with AI
async function analyzeWithAI(outcomes, content) {
    const prompt = `You are a STRICT educational assessment reviewer. Analyze this portfolio content against the learning outcomes with HIGH STANDARDS. Be critical and thorough.

LEARNING OUTCOMES:
${outcomes.map((outcome, i) => `${i + 1}. ${outcome}`).join('\n')}

PORTFOLIO CONTENT:
${content}

STRICT ASSESSMENT CRITERIA:
- "good": Only if outcome is thoroughly demonstrated with clear, detailed evidence and examples
- "partial": If outcome is mentioned but lacks depth, detail, specific examples, or clear evidence
- "missing": If outcome is not addressed, barely mentioned, or evidence is weak/insufficient

You MUST provide MANY highlights covering most of the content. Aim for 10-20 highlights minimum.

Return JSON with this exact structure:
{
  "overallStatus": "good" | "partial" | "missing",
  "summary": "Critical assessment focusing on what's missing or weak (max 2 sentences)",
  "outcomes": [
    {
      "outcome": "Learning outcome text",
      "status": "good" | "partial" | "missing",
      "feedback": "Specific critical feedback about evidence quality and completeness (2-3 sentences)",
      "suggestions": "Concrete, actionable improvements needed (2-3 specific points)"
    }
  ],
  "highlights": [
    {
      "text": "Exact quote from portfolio content (15-80 words)",
      "status": "good" | "partial" | "missing",
      "outcomeIndex": 0,
      "specificFeedback": "Specific analysis of THIS exact text - what's good, what's missing, or what needs improvement in THIS specific section"
    }
  ]
}

CRITICAL REQUIREMENTS:
1. Provide 10-20 highlights that cover the ENTIRE portfolio content
2. Each highlight should be an EXACT quote (15-80 words) from the content
3. Each highlight MUST have unique, specific feedback about THAT particular text excerpt
4. Be STRICT: Use "missing" if evidence is vague or insufficient
5. Use "partial" if evidence exists but needs more detail, examples, or clarity
6. Only use "good" if the evidence is comprehensive, specific, and well-demonstrated
7. Highlight both positive sections AND sections that need work
8. Every paragraph should have at least one highlight
9. Include highlights for ALL learning outcomes, even if missing
10. Make "specificFeedback" unique for each highlight - analyze what that specific text says or lacks

Be critical and demanding. Push for excellence.`;

    // Get the currently loaded model
    if (!currentModel) {
        currentModel = await getLoadedModel();
        console.log('Using model:', currentModel);
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            mode: 'cors',
            body: JSON.stringify({
                model: currentModel,
                messages: [
                    {
                        role: 'system',
                        content: 'You are a STRICT educational assessment expert with HIGH STANDARDS. Be critical and thorough in your analysis. Demand clear evidence and concrete examples. Default to "partial" or "missing" unless evidence is truly comprehensive. Respond with ONLY valid JSON, no additional text. Start directly with { and end with }.'
                    },
                    {
                        role: 'user',
                        content: prompt
                    }
                ],
                temperature: 0.5,
                max_tokens: 12000,
                stream: false
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            throw new Error(`API request failed: ${response.status} ${response.statusText}\nDetails: ${errorText}`);
        }

        const data = await response.json();
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
            console.error('Unexpected API response format:', data);
            throw new Error('Invalid response format from AI API');
        }
        
        // Check if response was truncated
        if (data.choices[0].finish_reason === 'length') {
            console.warn('AI response was truncated due to token limit');
            throw new Error('AI response was too long and got cut off. Try with shorter content or fewer learning outcomes.');
        }
        
        const aiResponse = data.choices[0].message.content;
        
        // Parse JSON from AI response
        try {
            // Remove <think> tags and their content (common in reasoning models like DeepSeek R1)
            let cleanedResponse = aiResponse.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
            
            // Remove markdown code blocks if present
            cleanedResponse = cleanedResponse.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
            
            // Try to extract JSON object
            const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                return JSON.parse(jsonMatch[0]);
            }
            
            // Try parsing the cleaned response directly
            return JSON.parse(cleanedResponse);
        } catch (parseError) {
            console.error('Failed to parse AI response:', aiResponse);
            console.error('Parse error details:', parseError);
            throw new Error('AI returned invalid JSON format. The model may need different instructions or settings.');
        }
        
    } catch (networkError) {
        if (networkError.name === 'TypeError' && networkError.message.includes('NetworkError')) {
            throw new Error('CORS Error: Cannot connect to LM Studio. Please enable CORS in LM Studio settings or use a different setup.');
        }
        throw networkError;
    }
}

// Display Feedback
function displayFeedback(feedback) {
    currentFeedback = feedback;
    
    // Create summary cards
    const summaryHTML = `
        <div class="feedback-summary">
            <div class="feedback-card ${feedback.overallStatus}">
                <h3>
                    <i class="fas fa-${feedback.overallStatus === 'good' ? 'check-circle' : feedback.overallStatus === 'partial' ? 'exclamation-triangle' : 'times-circle'}"></i>
                    Overall Status
                </h3>
                <p><strong>${feedback.overallStatus.toUpperCase()}</strong></p>
                <p>${feedback.summary}</p>
            </div>
        </div>
    `;
    
    // Create detailed feedback for each outcome
    const outcomesHTML = feedback.outcomes.map((outcome, index) => `
        <div class="outcome-feedback status-${outcome.status}">
            <h4>
                Learning Outcome ${index + 1}
                <span class="status-badge ${outcome.status}">${outcome.status.toUpperCase()}</span>
            </h4>
            <p><strong>Outcome:</strong> ${outcome.outcome}</p>
            <p><strong>Feedback:</strong> ${outcome.feedback}</p>
            ${outcome.suggestions ? `<p><strong>Suggestions:</strong> ${outcome.suggestions}</p>` : ''}
        </div>
    `).join('');
    
    const detailsHTML = `
        <div class="feedback-details">
            <h3>Detailed Analysis</h3>
            ${outcomesHTML}
        </div>
    `;
    
    feedbackContent.innerHTML = summaryHTML + detailsHTML;
    
    // Create highlighted version of content
    displayHighlightedContent(feedback);
}

// Display Highlighted Content
function displayHighlightedContent(feedback) {
    let content = editor.innerText || editor.textContent; // Use plain text for better matching
    
    console.log('Feedback highlights:', feedback.highlights);
    console.log('Number of highlights:', feedback.highlights ? feedback.highlights.length : 0);
    
    // If we have highlights, apply them
    if (feedback.highlights && feedback.highlights.length > 0) {
        // Sort highlights by length (longest first) to avoid conflicts
        const sortedHighlights = [...feedback.highlights].sort((a, b) => b.text.length - a.text.length);
        
        // Create an array to track highlighted positions
        let highlightedContent = content;
        let replacements = [];
        
        sortedHighlights.forEach((highlight, index) => {
            const outcomeIndex = highlight.outcomeIndex;
            const outcome = feedback.outcomes[outcomeIndex] || feedback.outcomes[0];
            
            // Create tooltip text based on status - make it specific to this highlight
            let tooltipText = '';
            
            // Use specific feedback if provided by AI, otherwise generate it
            if (highlight.specificFeedback) {
                const outcomeLabel = `Learning Outcome ${outcomeIndex + 1}: ${outcome.outcome.substring(0, 40)}...`;
                if (highlight.status === 'good') {
                    tooltipText = `✓ GOOD - ${outcomeLabel} | ${highlight.specificFeedback}`;
                } else if (highlight.status === 'partial') {
                    tooltipText = `⚠ NEEDS IMPROVEMENT - ${outcomeLabel} | ${highlight.specificFeedback}`;
                } else {
                    tooltipText = `✗ INSUFFICIENT - ${outcomeLabel} | ${highlight.specificFeedback}`;
                }
            } else {
                // Fallback to generated tooltip
                if (highlight.status === 'good') {
                    tooltipText = `✓ GOOD - Learning Outcome ${outcomeIndex + 1}: This section demonstrates "${outcome.outcome}". ${outcome.feedback}`;
                } else if (highlight.status === 'partial') {
                    tooltipText = `⚠ NEEDS IMPROVEMENT - Learning Outcome ${outcomeIndex + 1}: While this touches on "${outcome.outcome}", it needs more. ${outcome.suggestions || outcome.feedback}`;
                } else if (highlight.status === 'missing') {
                    tooltipText = `✗ INSUFFICIENT - Learning Outcome ${outcomeIndex + 1}: This doesn't adequately address "${outcome.outcome}". ${outcome.suggestions || 'Add specific examples, evidence, and concrete details.'}`;
                }
            }
            
            const className = `highlight-${highlight.status}`;
            
            // Try to find the text in the content
            const textToFind = highlight.text.trim();
            const index_pos = highlightedContent.toLowerCase().indexOf(textToFind.toLowerCase());
            
            if (index_pos !== -1) {
                replacements.push({
                    start: index_pos,
                    end: index_pos + textToFind.length,
                    originalText: highlightedContent.substring(index_pos, index_pos + textToFind.length),
                    className: className,
                    tooltip: tooltipText,
                    outcomeIndex: outcomeIndex
                });
            }
        });
        
        // Sort replacements by position (descending) to avoid position shifts
        replacements.sort((a, b) => b.start - a.start);
        
        // Apply replacements
        replacements.forEach(replacement => {
            const before = highlightedContent.substring(0, replacement.start);
            const after = highlightedContent.substring(replacement.end);
            const highlighted = `<span class="${replacement.className}" data-outcome="${replacement.outcomeIndex}" data-tooltip="${replacement.tooltip.replace(/"/g, '&quot;')}">${replacement.originalText}</span>`;
            highlightedContent = before + highlighted + after;
        });
        
        // Preserve line breaks
        highlightedContent = highlightedContent.replace(/\n/g, '<br>');
        
        content = highlightedContent;
    } else {
        console.warn('No highlights found in AI response. Using outcome-based highlighting.');
        // Fallback: try to highlight based on outcomes
        content = highlightByOutcomes(content, feedback);
    }
    
    highlightedEditor.innerHTML = `
        <h3 style="margin-bottom: 16px;">
            <i class="fas fa-highlighter"></i> Highlighted Content
        </h3>
        <div style="background: white; padding: 16px; border-radius: 8px; box-shadow: var(--shadow);">
            ${content}
        </div>
        <div class="highlight-legend">
            <h4><i class="fas fa-info-circle"></i> Color Legend</h4>
            <div class="legend-items">
                <div class="legend-item">
                    <span class="legend-color good">Green</span>
                    <span>Well addressed - Learning outcome is clearly demonstrated</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color partial">Orange</span>
                    <span>Partially addressed - Needs more detail or improvement</span>
                </div>
                <div class="legend-item">
                    <span class="legend-color missing">Red</span>
                    <span>Missing or insufficient - Requires significant additions</span>
                </div>
            </div>
            <p style="margin-top: 12px; font-size: 0.85rem; color: var(--text-secondary); font-style: italic;">
                <i class="fas fa-mouse-pointer"></i> Hover over highlighted text to see detailed feedback
            </p>
        </div>
    `;
}

// Fallback highlighting based on outcomes
function highlightByOutcomes(content, feedback) {
    // Split content into sentences for more granular highlighting
    let sentences = content.match(/[^.!?]+[.!?]+/g) || [content];
    
    // Highlight each sentence based on outcomes
    let highlightedSentences = sentences.map((sentence, idx) => {
        if (sentence.trim().length === 0) return sentence;
        
        // Default to partial/missing for strictness
        let bestStatus = 'partial';
        let bestTooltip = '';
        let foundMatch = false;
        let matchedOutcome = null;
        let matchStrength = 0;
        
        // Try to find keywords from outcomes in the sentence
        for (let i = 0; i < feedback.outcomes.length; i++) {
            const outcome = feedback.outcomes[i];
            const outcomeWords = outcome.outcome.toLowerCase().split(/\s+/);
            const sentenceLower = sentence.toLowerCase();
            
            // Count matching words and calculate match strength
            let matches = outcomeWords.filter(word => 
                word.length > 3 && sentenceLower.includes(word)
            ).length;
            
            if (matches > matchStrength) {
                matchStrength = matches;
                foundMatch = true;
                matchedOutcome = outcome;
                bestStatus = outcome.status;
            }
        }
        
        // Generate specific tooltip based on the sentence content and matched outcome
        if (foundMatch && matchedOutcome) {
            const sentencePreview = sentence.trim().substring(0, 60);
            const outcomeShort = matchedOutcome.outcome.substring(0, 50);
            
            if (bestStatus === 'good') {
                bestTooltip = `✓ GOOD - "${sentencePreview}..." effectively demonstrates "${outcomeShort}". ${matchedOutcome.feedback}`;
            } else if (bestStatus === 'partial') {
                bestTooltip = `⚠ PARTIAL - "${sentencePreview}..." relates to "${outcomeShort}" but needs more depth. ${matchedOutcome.suggestions || matchedOutcome.feedback}`;
            } else {
                bestTooltip = `✗ MISSING - "${sentencePreview}..." doesn't sufficiently address "${outcomeShort}". ${matchedOutcome.suggestions || 'Add specific examples, data, and concrete evidence.'}`;
            }
        } else {
            // Generate specific feedback for unmatched content
            const sentencePreview = sentence.trim().substring(0, 60);
            const sentenceWords = sentence.toLowerCase().split(/\s+/);
            
            // Check what type of content this might be
            const hasNumbers = /\d+/.test(sentence);
            const hasQuotes = /"/.test(sentence);
            const isShort = sentence.trim().length < 50;
            const hasActionWords = sentenceWords.some(word => 
                ['created', 'developed', 'designed', 'implemented', 'analyzed', 'evaluated', 'demonstrated'].includes(word)
            );
            
            if (hasActionWords) {
                bestStatus = 'partial';
                bestTooltip = `⚠ NEEDS CONTEXT - "${sentencePreview}..." mentions an action but doesn't clearly link to a learning outcome. Specify which outcome this addresses and provide more detail about the process and results.`;
            } else if (hasNumbers || hasQuotes) {
                bestStatus = 'partial';
                bestTooltip = `⚠ NEEDS CONNECTION - "${sentencePreview}..." provides some detail but doesn't clearly connect to a learning outcome. Explain how this evidence demonstrates your learning.`;
            } else if (isShort) {
                bestStatus = 'missing';
                bestTooltip = `✗ TOO VAGUE - "${sentencePreview}..." is too brief and generic. Expand with specific examples, methods used, challenges faced, and results achieved.`;
            } else {
                // Alternate between partial and missing
                if (idx % 3 === 0) {
                    bestStatus = 'missing';
                    bestTooltip = `✗ UNCLEAR - "${sentencePreview}..." doesn't clearly address any learning outcome. Make explicit connections to your outcomes with concrete evidence.`;
                } else {
                    bestStatus = 'partial';
                    bestTooltip = `⚠ INCOMPLETE - "${sentencePreview}..." could be strengthened. Add specific details about what you did, how you did it, and what you learned.`;
                }
            }
        }
        
        return `<span class="highlight-${bestStatus}" data-tooltip="${bestTooltip.replace(/"/g, '&quot;')}">${sentence}</span>`;
    });
    
    return highlightedSentences.join(' ');
}

// Local Storage
function saveToLocalStorage() {
    const data = {
        outcomes: learningOutcomesTextarea.value,
        content: editor.innerHTML,
        savedOutcomes: savedOutcomes,
        timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('portfolioTypingTool', JSON.stringify(data));
}

function loadFromLocalStorage() {
    const saved = localStorage.getItem('portfolioTypingTool');
    
    if (saved) {
        try {
            const data = JSON.parse(saved);
            learningOutcomesTextarea.value = data.outcomes || '';
            editor.innerHTML = data.content || '';
            savedOutcomes = data.savedOutcomes || [];
            
            if (savedOutcomes.length > 0) {
                showOutcomesStatus(`Loaded ${savedOutcomes.length} saved outcome(s)`, true);
            }
            
            updateWordCount();
        } catch (error) {
            console.error('Error loading from localStorage:', error);
        }
    }
}

// Export functionality (optional - could be added later)
function exportContent() {
    const data = {
        outcomes: savedOutcomes,
        content: editor.innerHTML,
        plainText: editor.innerText,
        feedback: currentFeedback,
        timestamp: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `portfolio-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}
