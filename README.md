# Lead Management System - Fullstack Application

A modern, responsive Lead Management System built with React, Node.js, Express, and MongoDB.

## Features

### Frontend

- **Lead Capture Form** with comprehensive validation
- **Lead List** with search, filter, and pagination
- **Responsive Design** using Tailwind CSS
- **Real-time Updates** with modern UI components
- **Interactive Dashboard** with lead statistics
- **Export functionality** for lead data

### Backend

- **RESTful API** with Express.js
- **MongoDB** database with Mongoose ODM
- **Input validation** and sanitization
- **Error handling** and logging
- **CORS** enabled for frontend integration
- **Environment-based configuration**

## Tech Stack

**Frontend:**

- React 18
- Tailwind CSS
- Axios for API calls
- React Router for navigation
- React Hook Form for form management
- React Icons for UI icons

**Backend:**

- Node.js
- Express.js
- MongoDB with Mongoose
- Joi for validation
- Cors for cross-origin requests
- Dotenv for environment variables

## Project Structure

```
lead-management-system/
├── frontend/                 # React application
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   └── App.js          # Main app component
│   ├── public/
│   └── package.json
├── backend/                 # Node.js API
│   ├── src/
│   │   ├── controllers/    # Route controllers
│   │   ├── models/         # Database models
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Custom middleware
│   │   └── server.js       # Server entry point
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**

```bash
git clone <repository-url>
cd lead-management-system
```

2. **Setup Backend**

```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB connection string
npm run dev
```

3. **Setup Frontend**

```bash
cd frontend
npm install
npm start
```

### Environment Variables

Create a `.env` file in the backend directory:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/lead_management
NODE_ENV=development
```

## API Endpoints

| Method | Endpoint           | Description                   |
| ------ | ------------------ | ----------------------------- |
| GET    | `/api/leads`       | Get all leads with pagination |
| POST   | `/api/leads`       | Create a new lead             |
| GET    | `/api/leads/:id`   | Get a specific lead           |
| PUT    | `/api/leads/:id`   | Update a lead                 |
| DELETE | `/api/leads/:id`   | Delete a lead                 |
| GET    | `/api/leads/stats` | Get lead statistics           |

## Features Showcase

- **Modern UI/UX** with smooth animations
- **Form Validation** with real-time feedback
- **Responsive Design** for all devices
- **Search & Filter** functionality
- **Lead Status Management** (New, Contacted, Qualified, Lost)
- **Dashboard Analytics** with visual charts
- **Export to CSV** functionality

## Testing

The application has been tested for:

- Form validation and error handling
- API endpoint functionality
- Responsive design across devices
- Cross-browser compatibility

## Future Enhancements

- Lead assignment to sales representatives
- Email integration for lead communication
- Advanced analytics and reporting
- Real-time notifications
- Lead scoring system

## Developer

**Sanskar Koserwal** - Fullstack Developer

## License

This project is created as part of the Civil Guruji Pvt. Ltd. assignment evaluation.
