StudyBridge
Making learning more accessible, one step at a time.

StudyBridge is an accessible educational reading-support tool designed to help learners work through educational materials at their own pace.

Live Demo: https://studybridge-w4qn.onrender.com
GitHub Repository: https://github.com/mahsanasiry/studybridge
The Problem
Long and complex educational texts can make learning difficult. StudyBridge makes reading more manageable by breaking learning materials into smaller steps and providing tools for understanding and practice.
Features
Guided Reading
Breaks submitted educational text into individual sentences.
Focus Reading
Displays one sentence at a time, with Previous and Next navigation.
Read Aloud
Uses browser speech synthesis to read the selected sentence, with Play, Pause, Resume, and Stop controls.
Key Ideas
Identifies potential key ideas using predefined, rule-based processing.
Vocabulary Support
Provides definitions from a built-in glossary and shows the original context of supported words.
Knowledge Checks
Creates fill-in-the-blank practice activities with correct and incorrect answer feedback and the original source sentence.
Accessibility and Reading Preferences
- Adjustable text size.
- Adjustable line spacing.
- High-contrast reading mode.
- Responsive desktop and mobile layouts.
How It Works
StudyBridge processes submitted text locally in the browser using predefined rules and built-in resources. It does not send submitted educational text to an external generative AI service. Key idea identification and vocabulary support are rule-based, not AI-generated.

StudyBridge is a learning aid, not a replacement for teachers or verified educational resources.
Technology Stack
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide React
- Web Speech API
Getting Started
Prerequisites
- Node.js
- npm
Installation
git clone https://github.com/mahsanasiry/studybridge.git
cd studybridge
npm install
npm run dev
Open http://localhost:3000 in your browser.
Available Scripts
Command	Description
npm run dev	Starts the development server
npm run build	Creates a production build
npm run start	Starts the production server
npm run lint	Runs ESLint
Project Goals
- Break complex reading into smaller steps.
- Support focused, self-paced learning.
- Offer vocabulary and comprehension support.
- Give learners control over reading presentation and audio.
Current Limitations
- Key idea identification uses predefined rules and may miss important concepts.
- Vocabulary support is limited to the built-in glossary.
- Read-aloud availability and voice quality depend on browser and operating-system support.
- Practice activities and rule-based results should be reviewed alongside the original material.
StudyBridge — Making learning more accessible, one step at a time.