# AI Interview Application

## Prerequisites
- Node.js (v18 or higher recommended)
- npm (comes with Node.js)

## Setup

1.  **Install Backend Dependencies**
    ```bash
    cd backend
    npm install
    ```

2.  **Install Frontend Dependencies**
    ```bash
    cd frontend
    npm install
    ```

3.  **Environment Variables**
    - The backend has a `.env` file included. Ensure it is configured correctly if needed (check `backend/.env`).

## Running the Application

You need to run the backend and frontend in separate terminals.

### 1. Start the Backend
Open a terminal and run:
```bash
cd backend
npm run dev
```
The backend server will likely start on port 3000 or 5000 (check console output).

### 2. Start the Frontend
Open a **new** terminal and run:
```bash
cd frontend
npm run dev
```
The frontend will start (usually on http://localhost:5173).

## Building for Production

If you want to run the production build:

1.  **Build Phase**
    ```bash
    # Backend
    cd backend
    npm run build

    # Frontend
    cd frontend
    npm run build
    ```

2.  **Run Phase**
    - **Backend**: `npm start` (runs the compiled `dist/index.js`)
    - **Frontend**: The `dist` folder contains static files. You can serve them using a static file server (e.g., `serve -s dist`) or integrate them into receiving requests from the backend.
