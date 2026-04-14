# Complete Student Management System

## 📋 Project Overview

A full-featured Student Management System with JWT authentication, built using:
- **Backend**: ASP.NET Core 8.0 Web API
- **Frontend**: React 18
- **Database**: SQL Server
- **Authentication**: JWT Bearer Token

## 🏗️ Project Structure
CompleteStudentManagementSystem/
│
├── Backend/ # ASP.NET Core Web API
│ ├── Controllers/ # API endpoints
│ ├── Models/ # Database entities
│ ├── DTOs/ # Data transfer objects
│ ├── Services/ # Business logic
│ ├── Repositories/ # Data access layer
│ ├── Middleware/ # Global exception handling
│ └── Program.cs # Application entry point
│
├── Frontend/ # React Application
│ ├── src/
│ │ ├── components/ # React components
│ │ ├── services/ # API services
│ │ ├── contexts/ # Auth context
│ │ └── App.js # Main app component
│ └── public/ # Static files
│
├── Database/ # SQL Scripts
│ └── schema.sql # Database schema
│
├── Documentation/ # Project documentation
└── start.bat # One-click launcher


## 🚀 Features

### Authentication & Authorization
- ✅ User Registration
- ✅ User Login with JWT
- ✅ Role-based Access (Admin/User)
- ✅ Password Hashing (BCrypt)

### Student Management
- ✅ View all students
- ✅ Add new student (Admin only)
- ✅ Update student details (Admin only)
- ✅ Delete student (Admin only)

### Technical Features
- ✅ JWT Authentication Middleware
- ✅ Global Exception Handling
- ✅ Serilog Logging (Console + File)
- ✅ Swagger API Documentation
- ✅ CORS Configuration
- ✅ Layered Architecture

## 💻 Technology Stack

| Layer | Technology |
|-------|------------|
| **Backend Framework** | ASP.NET Core 8.0 |
| **Frontend Framework** | React 18 |
| **Database** | SQL Server / LocalDB |
| **ORM** | Entity Framework Core |
| **Authentication** | JWT Bearer |
| **Logging** | Serilog |
| **API Documentation** | Swagger/OpenAPI |
| **Styling** | Bootstrap 5 |
| **HTTP Client** | Axios |

## 🔧 Prerequisites

Before running this project, ensure you have:

1. **.NET 8.0 SDK** - [Download](https://dotnet.microsoft.com/download)
2. **Node.js 18+** - [Download](https://nodejs.org/)
3. **SQL Server** - LocalDB, SQL Express, or SQL Server
4. **Git** (optional) - [Download](https://git-scm.com/)

## 📦 Installation & Setup

### 1. Database Setup

#### Option A: Using LocalDB (Recommended for Development)
No setup needed - LocalDB comes with Visual Studio.

#### Option B: Using SQL Server
Run the database script:
```bash
cd Database
# Execute schema.sql in SQL Server Management Studio
