# FoodWala — Full-Stack Multi-Role Food Delivery Platform

A full-stack food delivery application with customer ordering, restaurant management, delivery management, and admin functionalities. Built with **Spring Boot (Java 21)**, **React.js (Vite + Tailwind CSS)**, and **MongoDB Atlas**.

---

## Key Features

### Customer Experience
- **Restaurant & Menu Discovery**: Browse restaurants, search cuisines and dishes, filter veg-only or top-rated listings, manage favourites/wishlist, and view individual dish and restaurant ratings.
- **Cart & Checkout**: Persistent shopping cart, restaurant conflict guard, address selection with interactive map pinpointing (`Leaflet`), and Cash on Delivery (COD) checkout.
- **Real-Time 4-Stage Order Tracking**: Live tracking across `Order Placed` → `Restaurant Accepted` → `Out for Delivery` → `Delivered`, complete with delivery partner details, direct phone contact, live route map, 4-digit delivery verification OTP, and tax invoice modal.
- **Order History & One-Time Dual Rating**: View expandable order details from Order History, track active deliveries via **Current Orders**, reorder items, and submit a one-time rating covering the restaurant, individual dishes, and delivery partner.

### Restaurant Owner Portal
- **Onboarding & Verification Workflow**: Draft and submit business details and compliance documents (`VERIFIED` / `PENDING_VERIFICATION` / review status).
- **Live Kitchen Orders**: Manage incoming orders (`New Orders`, `Accepted Orders`, `Food Picked Up`), toggle store online/offline availability, and monitor partner pickup confirmation.
- **Menu & Stock Catalog**: Add, edit, bulk-upload, toggle stock status (`In Stock` / `Sold Out`), and view customer ratings per menu item.
- **Analytics, Reviews & Promotions**: Respond to customer reviews, view revenue reports, and configure store promotions.

### Delivery Partner Portal
- **Online/Offline Duty Toggle**: Receive delivery requests strictly while verified, active, and online.
- **Real-Time Assignment & Cascading**: Review incoming **New Delivery Requests** with pickup/drop locations, fees, and a 45-second acceptance window that automatically cascades rejected or timed-out offers to the next eligible online partner.
- **2-Phase Delivery Execution & Tracking**: Visual order tracking stepper (`Accepted Delivery` → `Out for Delivery`), direct restaurant and customer phone numbers, issue reporting (`PICKUP_FAILED` / `DELIVERY_FAILED`), separate COD cash collection confirmation, and 4-digit OTP delivery verification.
- **Earnings & Performance**: Track COD cash to collect, past deliveries, wallet earnings, and ratings.

### Admin Dashboard
- **Governance & Onboarding Review**: Approve or reject restaurant and delivery partner applications.
- **Order Oversight & Manual Assignment**: Inspect orders and assign/reassign online delivery partners (locked once accepted by a partner unless an unresolved partner issue is reported).
- **Real-Time Notifications**: Alerts for pending verifications, exhausted online partners requiring manual assignment, delivery issues, Cash on Delivery collection confirmations, and support tickets.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Backend** | Java 21, Spring Boot 3.3.4, Spring Web, Spring Security, Spring Data MongoDB, Bean Validation, Lombok, JJWT 0.12.5 |
| **Database** | MongoDB / MongoDB Atlas (`FoodWalaDB`) |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, React Router DOM 6, Axios, Framer Motion, GSAP, Three.js (`@react-three/fiber`, `@react-three/drei`), Leaflet (`react-leaflet`), Lucide Icons |
| **Build & Tooling** | Maven, npm, ESLint/PostCSS/Autoprefixer |

---

## Project Structure

```text
FoodieGo/
├── backend/
│   ├── pom.xml
│   ├── run.sh
│   ├── .env.example
│   └── src/
│       ├── main/
│       │   ├── java/com/foodiego/backend/
│       │   │   ├── config/          # DataSeeder, Mongo connection check, global exception handler
│       │   │   ├── controllers/     # Auth, Restaurants, Cart, Orders, Reviews, Addresses, Partner, Delivery, Admin, Support
│       │   │   ├── dto/             # Request & response DTOs
│       │   │   ├── models/          # MongoDB documents (User, Restaurant, MenuItem, Order, Cart, DeliveryPartner, Review, SupportTicket)
│       │   │   ├── repository/      # Spring Data MongoDB repositories
│       │   │   ├── security/        # JWT utilities, auth filter, SecurityFilterChain
│       │   │   └── services/        # Business logic & scheduled assignment cascading
│       │   └── resources/
│       │       ├── application.properties
│       │       └── static/          # Local restaurant & menu media assets
│       └── test/                    # Unit & import tests
├── frontend/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── .env.example
│   ├── public/                      # Static images & onboarding/hero videos
│   └── src/
│       ├── api/                     # Axios instance with JWT interceptor
│       ├── components/              # Navbar, Cart, Modals, Admin, Partner & Delivery dashboard tabs
│       ├── context/                 # Auth, Cart, Favorites, Location, Theme providers
│       ├── data/                    # Curated Bengaluru restaurant/menu metadata helpers
│       ├── pages/                   # Home, Restaurants, Checkout, Order Tracking, Dashboards
│       └── utils/                   # Image, document, and UI utilities
├── scripts/
│   └── analyze_and_match_restaurants.py
├── .gitignore
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Java 21 (LTS)** and **Apache Maven 3.9+**
- **Node.js 18+** and **npm**
- **MongoDB Atlas** cluster or a local **MongoDB** instance

### 1. Clone the Repository
```bash
git clone https://github.com/Manasa2429/Food-delivery.git
cd Food-delivery
```

### 2. Configure Environment Variables

#### Backend (`backend/.env`)
Copy the template file and fill in your credentials (never commit `backend/.env`):
```bash
cp backend/.env.example backend/.env
```
| Variable | Description | Example / Default |
| --- | --- | --- |
| `PORT` | Backend server port | `8080` |
| `MONGODB_URI` | MongoDB Atlas or local MongoDB connection string | `mongodb+srv://<user>:<password>@<cluster>/FoodWalaDB?retryWrites=true&w=majority` |
| `MONGODB_DATABASE` | MongoDB database name | `FoodWalaDB` |
| `JWT_SECRET` | 256-bit HMAC secret for JWT signing | Strong random hex/base64 string |
| `JWT_EXPIRATION_MS` | JWT validity in milliseconds | `86400000` (24 hours) |

#### Frontend (`frontend/.env`)
Copy the template if custom API routing is needed (`vite.config.js` proxies `/api` to `http://localhost:8080` in development):
```bash
cp frontend/.env.example frontend/.env
```
| Variable | Description | Default |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Base API URL for Axios | `/api` |

---

## Running the Application

### 1. Start the Backend (Spring Boot)
```bash
cd backend
mvn spring-boot:run
```
Or on macOS using the provided helper script:
```bash
./backend/run.sh
```
The backend runs on **`http://localhost:8080`**.

### 2. Start the Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on **`http://localhost:5173`**.

### Running Verification Checks
```bash
# Backend assignment, notification & rating unit tests
mvn -f backend/pom.xml test -Dtest=DeliveryAssignmentFlowTests

# Frontend production build check
npm --prefix frontend run build
```

---

## API Overview

| Domain | Base Path | Highlights |
| --- | --- | --- |
| **Auth** | `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `GET /status` |
| **Users** | `/api/users` | Profile updates, password change, restaurant/dish favourites, wishlist |
| **Addresses** | `/api/addresses` | Customer saved delivery addresses (`GET`, `POST`, `PUT`, `DELETE`) |
| **Restaurants** | `/api/restaurants` | Public restaurant catalog, categories, restaurant & menu details |
| **Cart** | `/api/cart` | Server-synced cart items (`GET`, `POST /items`, `PUT`, `DELETE`, `POST /sync`) |
| **Orders** | `/api/orders` | Order placement, `/my-orders`, `/my-notifications`, `/{orderId}`, cancellation |
| **Reviews** | `/api/reviews` | One-time post-delivery restaurant, menu item, and delivery partner ratings |
| **Restaurant Partner** | `/api/partner/restaurants` | Onboarding, store status, live orders, menu CRUD, reviews, promotions, reports |
| **Delivery Partner** | `/api/delivery` | Duty toggle, GPS location, `/requests`, `/active-order`, accept/reject, pickup, COD cash, OTP delivery |
| **Admin Platform** | `/api/admin` | Approvals, manual partner assignment/reassignment, live notifications, finance & analytics |
| **Support** | `/api/support` | Customer support ticket submission and tracking |

---

## Future Enhancements
- Online payment gateway integration (UPI / cards / wallets) alongside Cash on Delivery.
- WebSocket / Server-Sent Events (SSE) push notifications to replace polling intervals.
- Cloud object storage integration (AWS S3 / GCS / Cloudinary) for partner onboarding documents and dish images.
- Automated email/SMS alerts for order milestones and OTP verification.
