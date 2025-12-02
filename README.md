# Odak Case Study - Admin Panel

A full-stack(kind of) admin panel built with **Next.js 16 (App Router)**, **DevExtreme React Components**, and **json-server + json-server-auth** for the backend.

## Features

- **Dashboard**: Overview with stats and recent orders
- **User Management**: List, create, edit, delete users with DevExtreme DataGrid and Form
- **Product Management**: List, create, edit, delete products with image preview
- **Order Management**: Master-detail grids with filters, inline editing, and product image modal
- **Authentication**: JWT-based login with protected routes

## Tech Stack

### Frontend
- Next.js 16 (App Router)
- React 19
- TypeScript
- DevExtreme React Components (DataGrid, Form, DateBox, SelectBox)
- Tailwind CSS

### Backend
- json-server (REST API)
- json-server-auth (JWT authentication)
- CORS enabled

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd odak-case

# Install dependencies
npm install
```

### Running the Application

You need to run **two servers** simultaneously:

#### 1. Start the API Server (Port 4000)

```bash
npm run api
```

This starts the json-server with authentication at `http://localhost:4000`

#### 2. Start the Next.js Dev Server (Port 3000)

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

## Test Credentials

| Email | Password | Role |
|-------|----------|------|
| `admin@example.com` | `123456` | Admin |
| `manager@example.com` | `123456` | Manager |
| `sales@example.com` | `123456` | Sales |
| `customer@example.com` | `123456` | Customer |

## API Endpoints

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| `/login` | POST | No | Login with email/password |
| `/register` | POST | No | Register new user |
| `/users` | GET/POST/PUT/DELETE | Yes | User management |
| `/products` | GET | No | List products (public) |
| `/products` | POST/PUT/DELETE | Yes | Product management |
| `/orders` | GET/POST/PUT/DELETE | Yes | Order management |
| `/orderItems` | GET/POST/PUT/DELETE | Yes | Order item management |

## Project Structure

```
odak-case/
├── app/
│   ├── components/          # Shared components
│   │   ├── Header.tsx       # Navigation header
│   │   ├── ErrorBoundary.tsx
│   │   └── ErrorMessage.tsx
│   ├── lib/                 # Utilities
│   │   ├── api.ts           # API client
│   │   ├── auth.ts          # Auth utilities
│   │   └── types.ts         # TypeScript types
│   ├── login/               # Login page
│   ├── users/               # User management
│   │   ├── page.tsx         # User list
│   │   ├── new/page.tsx     # Create user
│   │   └── [id]/page.tsx    # Edit user
│   ├── products/            # Product management
│   │   ├── page.tsx         # Product list
│   │   ├── new/page.tsx     # Create product
│   │   └── [id]/page.tsx    # Edit product
│   ├── orders/              # Order management
│   │   └── page.tsx         # Orders with master-detail
│   ├── layout.tsx           # Root layout
│   ├── page.tsx             # Dashboard
│   └── globals.css          # Global styles
├── public/
│   └── odak-logo.png        # Logo
├── db.json                  # Database file
├── server.ts                # API server
├── tsconfig.json            # TypeScript config
├── tsconfig.server.json     # Server TypeScript config
└── package.json
```

## Screenshots

### Dashboard
- Stats cards: Users, Products, Orders, Revenue
- Recent orders table with status badges
![dashboard](https://github.com/furkantiv/odak-case/blob/168684fe40f6c905104b63401e31c3d52d46b9db/dashboardScreenshot.png)

### Users Page
- DataGrid with columns: ID, Full Name, Email, Username, Role, Active, Created
- Edit and Delete actions
- Create new user form with validation
![Users Page](https://github.com/furkantiv/odak-case/blob/168684fe40f6c905104b63401e31c3d52d46b9db/usersScreenshot.png)

### Products Page
- DataGrid with product details
- Image preview on edit page
- Category and currency dropdowns
![Products Page](https://github.com/furkantiv/odak-case/blob/168684fe40f6c905104b63401e31c3d52d46b9db/productsScreenshot.png)

### Orders Page
- Filter toolbar: Date range, User select
- Master grid: Orders with inline editing
- Detail grid: Order items with product lookup
- Product image modal
![](https://github.com/furkantiv/odak-case/blob/168684fe40f6c905104b63401e31c3d52d46b9db/orderScreenshot.png)

### Login Screen
- Basic login screen
- Error management
![Login Screen](https://github.com/furkantiv/odak-case/blob/168684fe40f6c905104b63401e31c3d52d46b9db/loginScreenScreenshot.png)

## Development Notes

### DevExtreme Components
Components are dynamically imported to avoid SSR issues:
```tsx
const DataGrid = dynamic(
  () => import("devextreme-react/data-grid").then((mod) => mod.default),
  { ssr: false }
);
```

### Authentication
- JWT token stored in localStorage
- `Authorization: Bearer <token>` header sent with authenticated requests
- Protected routes redirect to `/login` if not authenticated

### Database
- `db.json` is the persistent database file
- Changes made through the API are saved automatically
- Passwords are bcrypt hashed by json-server-auth

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run api` | Start json-server API |
| `npm run lint` | Run ESLint |

## License

MIT
