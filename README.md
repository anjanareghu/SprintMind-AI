# SprintMind AI - Task Management Platform

SprintMind AI is a modern, responsive, AI-powered team task management application built with Next.js and Firebase. It provides teams with an intuitive interface to manage projects, track task progress, and get AI-generated sprint summaries.

## Features

- **Dynamic Kanban Board**: Drag-and-drop task management across different status columns (Todo, In Progress, Completed).
- **Progress Tracking**: Granular progress tracking via sliders. Tasks automatically complete when progress reaches 100%.
- **Role-Based Permissions**: Admin and Member roles ensure that only assigned members can update their task progress, while admins can create projects and invite users.
- **Firebase Integration**: Real-time user account persistence and synchronization powered by Firebase Firestore.
- **AI Sprint Summaries**: Get concise, AI-generated overviews of your team's sprint progress and blockers.
- **Beautiful UI/UX**: Built with Tailwind CSS and Radix UI components for a modern, accessible, and dynamic user experience with dark mode support.

## Tech Stack

- **Framework**: Next.js (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Components**: Radix UI
- **Database**: Firebase Firestore (Local Emulator supported)
- **AI Integration**: Custom AI flow integration via Genkit

## Getting Started

### Prerequisites

- Node.js (>= 20.x.x)
- Firebase CLI installed globally (`npm install -g firebase-tools`)

### Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Firebase Emulator**
   The application uses the Firebase Local Emulator for development data persistence.
   ```bash
   npx firebase-tools emulators:start --project demo-app
   ```

3. **Run the Development Server**
   In a new terminal, start the Next.js application:
   ```bash
   npm run dev
   ```

4. **Open the App**
   Navigate to [http://localhost:9002](http://localhost:9002) in your browser.

## Project Structure

- `/src/app`: Next.js App Router pages and layouts.
- `/src/components`: Reusable UI components (Kanban board, cards, inputs).
- `/src/lib`: Core utility functions, global state management (`store.ts`), and Firebase initialization (`firebase.ts`).
- `/src/ai`: Genkit AI flow definitions for generating sprint summaries.

## License

This project is licensed under the MIT License.
