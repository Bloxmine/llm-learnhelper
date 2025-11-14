# AI-Powered Portfolio Typing Tool

A web application that helps you write portfolio content for school by using AI to check if your writing meets your learning outcomes.

## Features

✨ **Rich Text Editor** with formatting tools:
- Bold, italic, underline
- Headings (H1, H2, H3)
- Font size options
- Bullet and numbered lists
- Links and images
- Code blocks and quotes

🤖 **AI-Powered Analysis**:
- Compares your content against learning outcomes
- Visual feedback with color-coded highlighting:
  - 🟢 **Green**: Well addressed
  - 🟠 **Orange**: Partially addressed, needs improvement
  - 🔴 **Red**: Missing or insufficient
- Detailed suggestions for each learning outcome

💾 **Auto-Save**:
- Automatically saves your work to browser storage
- Never lose your progress

## Setup Instructions

### 1. Start LM Studio

1. Open **LM Studio**
2. Load the **Deepseek R1** model (or any other compatible model)
3. Start the local server:
   - Go to the "Local Server" tab
   - Click "Start Server"
   - Make sure it's running on `http://127.0.0.1:1234`
   - Verify the endpoint shows `/v1/chat/completions`

### 2. Open the App

Simply open `index.html` in your web browser:
- **Option 1**: Double-click the `index.html` file
- **Option 2**: Right-click → Open With → Your preferred browser
- **Option 3**: Drag and drop into browser window

## How to Use

### Step 1: Enter Learning Outcomes

1. In the **Learning Outcomes** section, enter your school's requirements
2. You can format them as:
   ```
   1. Demonstrate understanding of web development principles
   2. Show proficiency in JavaScript programming
   3. Apply responsive design techniques
   ```
3. Click **"Save Outcomes"** to save them

### Step 2: Write Your Portfolio

1. Use the **rich text editor** with the formatting toolbar
2. Write your portfolio content addressing the learning outcomes
3. Use the formatting tools to make it look professional:
   - **Bold** important points
   - Use **headings** to structure your content
   - Add **lists** for clarity
   - Insert **links** to projects or resources

### Step 3: Check with AI

1. Click the **"Check with AI"** button
2. Wait for the AI to analyze (you'll see a loading screen)
3. Review the feedback:
   - **Overall Status**: Shows if you've met the requirements
   - **Detailed Analysis**: Feedback for each learning outcome
   - **Highlighted Content**: Visual representation with colors

### Step 4: Improve Your Content

1. Read the AI suggestions
2. Edit your content based on the feedback
3. Click "Check with AI" again to verify improvements
4. Repeat until all outcomes are addressed

## Keyboard Shortcuts

- **Ctrl/Cmd + B**: Bold
- **Ctrl/Cmd + I**: Italic
- **Ctrl/Cmd + U**: Underline

## Troubleshooting

### "Error connecting to AI"

**Problem**: The app can't connect to LM Studio

**Solutions**:
1. Make sure LM Studio is running
2. Verify the local server is started on port 1234
3. Check that you have a model loaded (Deepseek R1)
4. Try accessing `http://127.0.0.1:1234/v1/models` in your browser to verify

### "AI returned invalid JSON format"

**Problem**: The AI response isn't in the expected format

**Solutions**:
1. The model might need better instructions - try running the check again
2. Consider using a different model in LM Studio
3. Make sure you're using a chat-capable model

### Content not saving

**Problem**: Your work disappears when you reload

**Solutions**:
1. Check if your browser allows localStorage
2. Don't use private/incognito mode
3. Make sure you're opening the same HTML file

## Tips for Best Results

1. **Be Specific**: Write clear, detailed content about your projects
2. **Address Each Outcome**: Make sure to touch on all learning outcomes
3. **Use Examples**: Include specific examples of your work
4. **Structure Well**: Use headings and lists to organize your thoughts
5. **Iterate**: Run multiple AI checks and improve based on feedback

## Browser Compatibility

Works best on:
- Google Chrome (recommended)
- Microsoft Edge
- Firefox
- Safari

## Privacy & Data

- All your data is stored **locally** in your browser
- Nothing is sent to external servers except the AI analysis to your local LM Studio
- Your content never leaves your computer

## Technical Details

- **Frontend**: Pure HTML, CSS, JavaScript (no framework needed)
- **AI Backend**: OpenAI-compatible API (LM Studio with Deepseek R1)
- **Storage**: Browser localStorage
- **Dependencies**: Font Awesome (CDN for icons)

## Future Enhancements

Possible additions:
- Export to PDF
- Multiple portfolio versions
- Custom highlighting colors
- More formatting options
- Spell check integration

---

**Made for educational purposes** - Good luck with your portfolio! 🎓
