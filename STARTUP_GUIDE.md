# Startup Guide

This guide explains how to set up and run the Todo Web Application with AI Chatbot.

## Prerequisites

- Python 3.9+
- Node.js 18+
- PostgreSQL (or access to a PostgreSQL database service like Neon)
- OpenAI API key

## Setup Instructions

### 1. Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Set up environment variables:
```bash
cp .env.example .env  # if you want to use the example as a template
```
Then edit the `.env` file with your actual values:
- `DATABASE_URL`: Your PostgreSQL connection string
- `BETTER_AUTH_SECRET`: Generate with `openssl rand -base64 32`
- `OPENAI_API_KEY`: Your OpenAI API key

5. Run database migrations:
```bash
alembic upgrade head
```

6. Start the backend server:
```bash
uvicorn main:app --reload
```

### 2. Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.local.example .env.local  # if you have an example file
```
Then edit `.env.local` with your values:
- `NEXT_PUBLIC_OPENAI_DOMAIN_KEY`: Your OpenAI domain key

4. Start the development server:
```bash
npm run dev
```

## Running the Application

1. Start the backend server (port 8000 by default)
2. Start the frontend development server (port 3000 by default)
3. Access the application at http://localhost:3000
4. The AI chatbot is available as a floating icon on all pages

## Troubleshooting

### Common Issues

1. **Database Connection Error**: Verify your `DATABASE_URL` in the `.env` file is correct
2. **Migration Errors**: Make sure your database server is running and accessible
3. **API Key Issues**: Ensure your OpenAI API key is valid and properly set in the environment
4. **CORS Issues**: The backend allows all origins by default in development mode

### Verifying Setup

1. Check that the backend is running by visiting http://localhost:8000/docs
2. Verify database connectivity by checking the application logs for successful connection messages
3. Test the AI chatbot functionality by clicking the floating robot icon and sending a message
4. Confirm that tasks created through the chatbot appear in the dashboard

## Environment Variables Reference

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `BETTER_AUTH_SECRET`: JWT signing secret
- `OPENAI_API_KEY`: OpenAI API key

### Frontend (.env.local)
- `NEXT_PUBLIC_OPENAI_DOMAIN_KEY`: OpenAI domain key for ChatKit