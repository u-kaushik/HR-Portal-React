# PeopleOps HR Portal

A responsive HR portal built with React for the Fortray AI Developer MERN Full Stack course-end project.

The application gives HR teams a simple workspace for managing employee records, reviewing leave requests, and tracking onboarding. Employees can register, sign in, update their profile, and submit leave requests through a clean self-service interface.

![PeopleOps HR Portal dashboard](public/screenshot.png)

## Live Demo

[View the deployed project on GitHub Pages](https://u-kaushik.github.io/HR-Portal-React/)

## Project Brief

The brief was to design and develop a secure, user-friendly HR portal that reduces manual HR administration and improves the employee experience. This implementation focuses on the React frontend module and uses local JSON seed data to model employee and leave records.

## Features

- Secure-style login and employee registration screens
- Role-based access for HR users and employees
- HR dashboard with employee, leave, and onboarding metrics
- Employee profile directory backed by JSON data
- Employee self-service profile update form
- Leave request submission for employees
- Leave approval and rejection workflow for HR
- Onboarding tracker for new employee details
- Responsive layout and custom CSS theme

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| HR | `hr@peopleops.test` | `hr123` |
| Employee | `employee@peopleops.test` | `emp123` |

## Tech Stack

- React
- Vite
- JavaScript
- HTML
- CSS
- JSON seed data
- Lucide React icons

## Getting Started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Course Tasks Covered

- Initialized a React project
- Created login, signup, and employee registration components
- Implemented role-based HR and employee navigation
- Designed HR employee profile management UI
- Stored employee and leave data in JSON files
- Built leave request and approval screens
- Added responsive layouts and custom styling
- Prepared deployment through GitHub Pages
