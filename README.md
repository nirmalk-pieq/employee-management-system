# Employee Management System

A modern employee management system built with React v19, TypeScript, Vite, and Tailwind CSS. This application allows administrators and users to manage employee records and track attendance with role-based access control.

## Features

### 🔐 Authentication & Authorization
- **Admin Role**: Full access to all employees and attendance records
- **User Role**: Limited access to employees they created only
- Simple login system with demo credentials

### 👥 Employee Management
- Create, edit, and delete employee records
- Search and filter employees
- Role-based access control for employee management
- Employee information includes name, email, position, and department

### ⏰ Attendance Tracking
- Daily check-in and check-out functionality
- One check-in and one check-out per employee per day
- Real-time attendance status tracking
- Date-based attendance viewing
- Role-based attendance management

### 📊 Dashboard
- Overview of total employees
- Daily attendance statistics (checked in, checked out, absent)
- Attendance and completion rates
- Role-specific information and capabilities

### 💾 Data Persistence
- All data stored in localStorage
- No backend required - runs entirely in the browser
- Persistent login sessions

## Tech Stack

- **React v19** - Latest React with modern features
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library

## Demo Credentials

### Admin User
- **Username**: `admin`
- **Password**: `admin123`
- **Permissions**: 
  - Manage all employees
  - Check-in/check-out any employee
  - View all attendance records

### Regular User
- **Username**: `user`
- **Password**: `user123`
- **Permissions**: 
  - Manage only employees they created
  - Check-in/check-out only their employees
  - View attendance for their employees only

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. Clone or download the project
2. Navigate to the project directory:
   ```bash
   cd employee-management-system
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Usage Guide

### For Administrators
1. Login with admin credentials
2. **Dashboard**: View overall statistics and system overview
3. **Employees**: 
   - Add new employees using the "Add Employee" button
   - Edit existing employees by clicking the edit icon
   - Delete employees by clicking the trash icon
   - Search employees using the search bar
4. **Attendance**:
   - View attendance for any date using the date picker
   - Check-in employees using the "Check In" button
   - Check-out employees using the "Check Out" button
   - View attendance status and times

### For Regular Users
1. Login with user credentials
2. **Dashboard**: View statistics for employees you manage
3. **Employees**: 
   - Add employees you're responsible for
   - Edit/delete only employees you created
4. **Attendance**:
   - Manage attendance only for employees you created
   - Same check-in/check-out functionality as admin, but limited scope

## Key Features Explained

### Role-Based Access Control
- **Admin**: Can see and manage all employees and attendance records
- **User**: Can only see and manage employees they created

### Daily Attendance Restrictions
- Each employee can only be checked in once per day
- Each employee can only be checked out once per day
- Must be checked in before checking out
- Check-in/check-out only available for current date

### Data Storage
- All data persists in browser localStorage
- No external database required
- Data includes users, employees, and attendance records

## Project Structure

```
src/
├── components/          # React components
│   ├── attendance.tsx   # Attendance management
│   ├── dashboard.tsx    # Dashboard overview
│   ├── employee-form.tsx # Employee creation/editing form
│   ├── employees.tsx    # Employee list and management
│   ├── layout.tsx       # Main application layout
│   └── login.tsx        # Login component
├── contexts/           # React contexts
│   └── auth-context.tsx # Authentication context
├── types/              # TypeScript type definitions
│   └── index.ts        # All application types
├── utils/              # Utility functions
│   └── storage.ts      # localStorage management
├── App.tsx             # Main application component
├── main.tsx            # Application entry point
└── index.css           # Global styles and Tailwind imports
```

## Development Notes

- Uses modern React patterns with hooks and functional components
- TypeScript provides compile-time type checking
- Tailwind CSS for rapid UI development
- Responsive design works on desktop and mobile
- Clean separation of concerns with contexts and utilities
- Error handling and form validation included

## Future Enhancements

Potential improvements for production use:
- Backend API integration
- Real database storage
- Advanced reporting and analytics
- Employee photo uploads
- Department-based filtering
- Export functionality
- Email notifications
- Advanced user roles and permissions