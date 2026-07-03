# Resumify

Resumify is a terminal-themed AI resume hosting platform. Users can upload their resume PDF, extract actual text, map it to a structured JSON schema using Claude, edit details through a custom interactive dashboard, and publish it so it can be fetched and beautifully formatted right inside the command line shell using a CLI client.

---

## 🚀 Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Lucide Icons, JetBrains Mono font.
- **Backend**: Node.js, Express, Multer, Mongoose (MongoDB).
- **PDF Extraction**: `pdf-parse` (strict in-memory extraction).
- **AI Schema Parser**: Claude AI Integration (Anthropic API SDK).
- **CLI Client**: Node.js terminal app styled with `chalk` and `boxen`.

---

## ⚙️ Environment Configuration

Create a `.env` file inside the `backend/` directory based on the following configurations:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resumify
ANTHROPIC_API_KEY=your_anthropic_api_key
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
JWT_SECRET=your_jwt_secret_key_here
BASE_URL=http://localhost:5173
```

### GitHub OAuth App Setup
To configure GitHub login:
1. Go to your **GitHub Settings** -> **Developer Settings** -> **OAuth Apps** -> **New OAuth App**.
2. Set **Homepage URL** to `http://localhost:5173`.
3. Set **Authorization callback URL** to `http://localhost:5000/api/auth/github/callback`.
4. Register and copy the client ID and secret into your `backend/.env` file.

---

## 💻 Running the Application

First, make sure MongoDB is running on your machine.

### 1. Install Workspace Dependencies
From the root workspace directory, run:
```bash
npm install
```

### 2. Start Backend Server
```bash
npm run start:backend
```
The server will start on `http://localhost:5000`.

### 3. Start Frontend App
```bash
npm run start:frontend
```
Open your browser and navigate to `http://localhost:5173`.

---

## 🖥️ Using the CLI Client

To test the CLI client locally:

### Option A: Using node directly
From the root workspace directory:
```bash
node cli/bin.js <username>
```

### Option B: Link the CLI command globally
From the `cli/` directory:
```bash
npm link
```
Now, you can run the command globally from any directory:
```bash
resumify <username>
```

---

## 📄 Resume JSON Schema (Strict)

The AI structures and parses text into the following exact JSON layout:

```json
{
  "name": "string",
  "title": "string",
  "contact": {
    "phone": "",
    "email": "",
    "linkedin": "",
    "github": ""
  },
  "skills": ["string"],
  "experience": [
    {
      "role": "",
      "company": "",
      "dates": "",
      "bullets": ["string"]
    }
  ],
  "education": [
    {
      "degree": "",
      "institution": "",
      "dates": "",
      "percentage": ""
    }
  ],
  "certifications": ["string"],
  "achievements": ["string"]
}
```
