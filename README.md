# 🥐 Sweet Crumbs Bakery

Sweet Crumbs Bakery is a fully functional web application designed for a premium, local bakery. Born in Indiranagar, Bengaluru, Sweet Crumbs allows users to browse an exquisite menu, customize their carts, manage bread subscriptions, choose delivery options, register/login, and place simulated orders.

The project features a **Vanilla HTML/CSS/JS frontend** coupled with a lightweight **Node.js & Express backend** configured to run either out-of-the-box using an atomic local JSON file-based database or scalable MongoDB.

---

## 🎨 Design & Theme
- **Typography:** Styled beautifully using `Poppins` and the handwriting-accented `Pacifico` font from Google Fonts.
- **Color Palette:** Warm, premium bakery-inspired tones (curated cream backgrounds, soft pastel card shadows, deep chocolate primary accents, and responsive hover highlights).
- **Layout:** Fully responsive multi-grid designs adapting gracefully to mobile, tablet, and desktop viewports.

---

## 🚀 Key Features

### 🛒 Dynamic Shopping Cart
- Built-in cart drawer slides smoothly from the side.
- Live item counter badge in the navigation header.
- Increment/decrement item quantity and delete options inside the drawer.
- Automatic live subtotal calculations in Indian Rupees (₹).
- Local state persistence using `localStorage`.

### 🍞 Bread of the Month Subscription
- Specialized subscription section enabling users to sign up for curated chef specials.
- Seamless addition of subscriptions to the shopping cart.

### 📍 Delivery & Pickup Options
- Real-time order dispatch selectors (Home Delivery vs. Store Pickup).
- Automatic forms handling city, state, and pin code details depending on the chosen dispatch type.

### 🔐 User Management & Authentication
- User sign-up and register validation on the frontend.
- JWT-based authentication middleware validating sessions for protected resources.
- Interactive User Account Dashboard to check user profile information and view recent order history details.

---

## 📂 Project Structure

```text
sweet_crumbs_bakery/
├── backend/
│   ├── config/
│   │   └── db.js            # Database initializer & connection setup
│   ├── middleware/
│   │   └── auth.js          # JWT-based route verification middleware
│   ├── models/
│   │   ├── Order.js         # Mongoose schema mapping orders
│   │   └── User.js          # Mongoose schema mapping users
│   ├── routes/
│   │   ├── auth.js          # Router handling user registry and login API
│   │   └── orders.js        # Router handling order placement & history fetch
│   ├── storage/
│   │   └── fileDb.js        # Atomic file database operations utility
│   └── server.js            # Main backend server entry point (Express)
├── data/
│   ├── orders.json          # File DB storing orders
│   └── users.json           # File DB storing users
├── images/                  # Media assets & product pictures
├── .env.example             # Template file for environment configurations
├── account.html             # User profile and order history page
├── checkout.html            # Order payment & billing details page
├── index.html               # Bakery home page & main menu
├── login.html               # User authentication login page
├── order-success.html       # Order confirmation redirect landing page
├── register.html            # User account sign-up page
├── package.json             # NPM package scripts & configuration
├── script.js                # Core frontend JavaScript logic (Cart & subscriptions)
└── style.css                # Global stylesheet containing core layout/animations
```

---

## 🛠️ Technical Stack

- **Frontend:** Vanilla HTML5, CSS3, ES6 JavaScript.
- **Backend:** Node.js, Express.js (v5.x), Morgan (logger).
- **Security:** JSONWebToken (JWT) for authentication, Dotenv for environment management, bcryptjs (configured for credentials hashing).
- **Database Options:**
  - **Local File System (Default):** Atomic JSON read/write logic targeting the `data/` directory.
  - **MongoDB (Configured):** Scalable MongoDB support via Mongoose schemas.

---

## 🔌 API Documentation

### Public Endpoints
- **GET** `/api/health`
  - Returns connection health status.
  - *Response:* `{"ok": true}`
- **POST** `/api/auth/register`
  - Creates a new user record.
  - *Payload:* `{"name": "Name", "email": "user@email.com", "password": "securepassword"}`
- **POST** `/api/auth/login`
  - Verifies user identity.
  - *Payload:* `{"email": "user@email.com", "password": "securepassword"}`
  - *Response:* `{"token": "JWT_TOKEN"}`

### Protected Endpoints (Requires `Authorization: Bearer <JWT_TOKEN>` header)
- **POST** `/api/orders`
  - Records a new order and computes 5% GST.
  - *Payload:* `{"items": [{"name": "Cake", "price": 650, "qty": 1}], "address": {...}}`
- **GET** `/api/orders/me`
  - Fetches the current logged-in user's order history.

---

## 🏁 Setup and Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Install Dependencies
Navigate to the project root and install the dependencies:
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to a new file named `.env`:
```bash
cp .env.example .env
```
Fill in the configuration details inside `.env`:
- `PORT`: Server port (defaults to `3000` if unspecified).
- `JWT_SECRET`: A secure random string for JWT token generation.
- `MONGODB_URI`: (Optional) MongoDB connection URI.

### 3. Run the Server
Start the development server with hot-reloading (via nodemon):
```bash
npm run dev
```
Alternatively, start the server in production mode:
```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your web browser to browse Sweet Crumbs Bakery.

---

## 🌟 Future Improvements
- **Security Enhancements:** Integrate `bcryptjs` password hashing inside the register routes to ensure password security.
- **Database Transition:** Fully bind active routes to MongoDB/Mongoose controllers to enable database scaling.
- **Payment Gateway:** Replace the demo payment simulation with a live Razorpay/Stripe checkout API.
- **User Profile API:** Implement `/api/auth/me` to enable dynamic frontend lookup of user details.
