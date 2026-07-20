# DroosOnline

## Description

DroosOnline is an online learning platform built using ASP.NET Core Web API and SPA Frontend (HTML, CSS, JavaScript).

The platform supports:

* User Authentication & Authorization
* Teacher Dashboard
* Student Dashboard
* Course Management
* Lessons & Resources
* Recorded Videos
* Quiz System
* Enrollment System
* Role-based Access Control

---

# Technologies Used

## Backend

* ASP.NET Core Web API
* Entity Framework Core
* JWT Authentication
* SQL Server

## Frontend

* HTML5
* CSS3
* JavaScript (SPA Architecture)

---

# Required Tools

Before running the project, make sure the following tools are installed:

## 1) Visual Studio 2022

Required workload:

* ASP.NET and web development

## 2) SQL Server

Install:

* Microsoft SQL Server
* SQL Server Management Studio (SSMS)

## 3) .NET SDK

Install:

* .NET 8 SDK

## 4) Recommended VS Code Extensions (Optional)

* SQL Server (Microsoft)
* C# Dev Kit
* .NET Install Tool
* Live Server

---

# NuGet Packages Used

The project may require restoring NuGet packages automatically after opening the solution.

Main packages used:

* Microsoft.EntityFrameworkCore
* Microsoft.EntityFrameworkCore.SqlServer
* Microsoft.EntityFrameworkCore.Tools
* Microsoft.AspNetCore.Authentication.JwtBearer
* Swashbuckle.AspNetCore

---

# Database Setup

1. Open SQL Server Management Studio (SSMS)
2. Open the file:

SQLQuery2.sql

3. Execute the script to create the database and tables.

---

# How To Run The Project

1. Open the project using Visual Studio 2022

2. Restore NuGet packages automatically.

3. Open:
   appsettings.json

4. Update the SQL Server connection string if needed.

5. Run the SQLQuery2.sql file in SQL Server.

6. Start the project:

* Press F5
  OR
* Click Start / Run

7. The website will open automatically in the browser.

---

# Demo Accounts

## Teacher Account

Email:
[teacherMohamed@test.com](mailto:teacherMohamed@test.com)

Password:
2322132

---

## Student Account

Email:
[ali123@droosonline.com](mailto:ali123@droosonline.com)

Password:
2322132

---

# Notes

* Frontend files are integrated inside the wwwroot folder.
* Swagger is enabled only in development mode.
* The project follows SPA (Single Page Application) architecture using HTML, CSS, and JavaScript.
* Authentication is implemented using JWT Tokens.

---

# Project Structure

DroosOnline/
│
├── Controllers/
├── Models/
├── Services/
├── Repositories/
├── DTOs/
├── wwwroot/
├── appsettings.json
├── Program.cs
└── SQLQuery2.sql
