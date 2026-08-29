# EduShare System Architecture & Functionality Guide

## System Overview

EduShare is a full-stack educational resource marketplace where students can share, discover, and manage educational materials. The system is divided into **Frontend (React)** and **Backend (Node.js/Express)**, communicating via **REST API** with **JWT Authentication**.

```
┌─────────────────────────────────────────────────────────────────┐
│                     EduShare Platform                            │
├─────────────────────┬───────────────────────────────────────────┤
│   FRONTEND (React)  │         BACKEND (Express.js)              │
│   - Vite Build      │      - REST API                           │
│   - Tailwind CSS    │      - MongoDB Database                   │
│   - React Router    │      - JWT Authentication                 │
└─────────────────────┴───────────────────────────────────────────┘
```

---

## 1. Authentication Flow

### How Login Works

```
User Input (Email/Password)
        ↓
   [Login Page]
        ↓
   API Call: POST /api/auth/login
        ↓
   [Backend] Verify credentials in MongoDB
        ↓
   Generate JWT Token
        ↓
   Return: {token, user}
        ↓
   [Frontend] Store token in localStorage
        ↓
   Set Authorization Header: "Bearer {token}"
        ↓
   Redirect to Dashboard
```

### Storage & Persistence

**Frontend (localStorage)**
```javascript
// Token stored here
localStorage.getItem('token')

// Used in every API request
headers: { Authorization: 'Bearer <token>' }
```

**Backend (MongoDB)**
```javascript
// User document
{
  _id: ObjectId,
  name: "John Doe",
  email: "student@example.com",
  password: "hashed_password",
  role: "student",
  faculty: "Computing",
  academicYear: 3,
  semester: "Semester 1",
  studentId: "IT12345678",
  createdAt: timestamp
}
```

### Protected Routes

```
Unprotected Routes:
  /login       → Anyone
  /register    → Anyone

Protected Routes (requires auth):
  /dashboard   → Students only
  /resources   → Students only
  /cart        → Students only
  /admin/*     → Admins only
```

---

## 2. Resource Management System

### How Resource Upload Works

```
Student → [Resources Page]
    ↓
Click "Upload Resource"
    ↓
[ResourceUploadPage]
    ├─ Fetch list of available courses
    ├─ Student fills form:
    │   ├─ Title
    │   ├─ Description
    │   ├─ Type (PDF/Slides/Video/ZIP)
    │   ├─ Course (dropdown)
    │   └─ File URL
    ↓
Submit Form
    ↓
POST /api/resources
    {
      title: "React Hooks Guide",
      description: "...",
      type: "PDF",
      course: "611abc123...", // Course ID
      fileUrl: "https://...",
      downloadUrl: "https://..."
    }
    ↓
[Backend] Validate & Create Resource
    ↓
MongoDB stores Resource:
    {
      _id: ObjectId,
      title: "React Hooks Guide",
      description: "...",
      type: "PDF",
      course: ObjectId (ref to Course),
      uploadedBy: ObjectId (ref to User),
      fileUrl: "https://...",
      downloadUrl: "https://...",
      downloadsCount: 0,
      createdAt: timestamp
    }
    ↓
Return new resource
    ↓
[Frontend] Navigate to Resources page
```

### How Resource Discovery Works

```
Student → [Resources Page]
    ↓
GET /api/resources (with optional filters)
Query params:
  ?courseId=611abc123    (filter by course)
  ?type=PDF              (filter by type)
  ?search=React          (search by title/desc)
    ↓
[Backend] Query MongoDB with filters
    ↓
db.resources
  .find(filter)
  .populate('course')    // Get course details
  .populate('uploadedBy') // Get uploader details
  .sort({ createdAt: -1 })
    ↓
Return array of resources
    ↓
[Frontend] Display as card grid
    ├─ Resource thumbnail
    ├─ Title & description
    ├─ Course info
    ├─ Upload count
    └─ Download button
```

### How Resource Download Works

```
Student clicks "Download" button on resource card
    ↓
POST /api/resources/{id}/download
    ↓
[Backend]
  1. Find resource
  2. Increment downloadsCount
  3. Save to database
  4. Return downloadUrl
    ↓
[Frontend]
  1. Update download count on UI
  2. Open downloadUrl in new tab
    ↓
Student gets file
```

### How Resource Details Page Works

```
Student clicks on resource card
    ↓
Navigate to /resources/{resourceId}
    ↓
GET /api/resources/{resourceId}
    ↓
[Frontend] Display:
  ├─ Full resource information
  ├─ Course details
  ├─ Uploader information
  ├─ Download count
  ├─ Description
  ├─ Download button
  ├─ Edit button (if owner)
  └─ Delete button (if owner)
    ↓
Owner can:
  ├─ Edit resource details
  └─ Delete resource
    ↓
Non-owner can:
  └─ Download resource
```

---

## 3. Course Management (Admin)

### Admin Dashboard Functions

```
Admin → [Admin Dashboard]
    ↓
Available Actions:
  ├─ View all courses
  ├─ Create new course
  ├─ Edit course
  ├─ Delete course
  ├─ View all resources
  ├─ Delete resource
  └─ View platform analytics
```

### Create/Edit Course Flow

```
Admin selects "Create Course"
    ↓
Form appears with fields:
  ├─ Course Code (unique)
  ├─ Title
  ├─ Description
  ├─ Faculty
  ├─ Instructor
  └─ Credits
    ↓
Submit
    ↓
POST /api/courses (or PUT /api/courses/{id} for edit)
    ↓
[Backend] Validate
  ├─ Check if user is admin
  ├─ Check if code is unique
  └─ Validate required fields
    ↓
MongoDB Operation:
  db.courses.insertOne({...})
  or
  db.courses.findByIdAndUpdate(id, {...})
    ↓
Return course
    ↓
[Frontend] Refresh course list
```

---

## 4. Shopping Cart System

### Cart Architecture

```
[LocalStorage]
  edushare-cart: [
    { _id, title, type, course, price, ... },
    { _id, title, type, course, price, ... }
  ]
```

### Add to Cart

```
Student sees resource → Clicks "Add to Cart" button
    ↓
[Frontend]
  1. Check if resource already in cart
  2. If not, add to array
  3. Save to localStorage
  4. Update cart UI
    ↓
Cart Context:
  const addToCart = (resource) => {
    setItems(oldItems => [...oldItems, resource])
    localStorage.setItem('edushare-cart', JSON.stringify(items))
  }
    ↓
Cart icon shows updated count
```

### View Cart

```
Student clicks "Cart"
    ↓
[Cart Page]
    ├─ Load items from localStorage
    ├─ Display each item:
    │   ├─ Resource image
    │   ├─ Title & course
    │   ├─ Price
    │   └─ Remove button
    ├─ Show summary:
    │   ├─ Number of items
    │   ├─ Subtotal
    │   └─ Total
    └─ "Proceed to Checkout" button
```

### Remove from Cart

```
Student clicks "Remove" on item
    ↓
[Frontend]
  1. Remove from local array
  2. Update localStorage
  3. Update UI immediately
    ↓
Cart updates without page reload
```

---

## 5. User Profile & Dashboard

### Student Dashboard

```
Student logs in → [Student Dashboard]
    ↓
Display:
  ├─ Welcome message
  ├─ Course enrollment info
  ├─ Recent resources uploaded
  ├─ Download statistics
  ├─ Earnings overview
  └─ Quick action buttons
    ├─ Upload Resource
    ├─ View Resources
    ├─ View Cart
    └─ View Profile
```

### Student Profile

```
Student clicks "Profile"
    ↓
GET /api/users/profile
    ↓
Display current info:
  ├─ Name
  ├─ Email
  ├─ Faculty
  ├─ Academic Year
  ├─ Semester
  └─ Student ID
    ↓
Student can edit:
  └─ All profile fields
    ↓
PUT /api/users/profile
    {
      name: "...",
      faculty: "...",
      academicYear: 3,
      semester: "...",
      studentId: "..."
    }
    ↓
[Backend] Update in MongoDB
    ↓
Confirm save
```

### Analytics Dashboard

```
Student views [Analytics]
    ↓
Display:
  ├─ Chart: Downloads over time
  ├─ Chart: Resources by type
  ├─ Stats:
  │   ├─ Total resources uploaded
  │   ├─ Total downloads
  │   ├─ Top resource
  │   └─ Average rating
  └─ Recent activity log
```

---

## 6. Data Flow Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                      USER                                    │
└──────────────────────────────────────────────────────────────┘
        ↓                                          ↑
        ↓ (User Actions)                         ↑ (UI Updates)
        ↓                                          ↑
┌──────────────────────────────────────────────────────────────┐
│                   FRONTEND (React)                           │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Pages: Login, Resources, Cart, Dashboard, Profile     │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │ State Management:                                      │ │
│  │  ├─ AuthContext: user, login, logout                  │ │
│  │  └─ CartContext: cart items, add/remove              │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │ API Service: axios instance with auth headers         │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
        ↓ API Calls (HTTP/JSON)                   ↑
        ↓                                          ↑ JSON Response
        ↓                                          ↑
┌──────────────────────────────────────────────────────────────┐
│                   BACKEND (Express)                          │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Routes & Controllers:                                  │ │
│  │  ├─ /api/auth: Register, Login, Get User             │ │
│  │  ├─ /api/resources: CRUD operations                  │ │
│  │  ├─ /api/courses: CRUD operations (admin)            │ │
│  │  ├─ /api/users: Profile operations                   │ │
│  │  └─ /api/dashboard: Analytics data                   │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │ Middleware:                                            │ │
│  │  ├─ JWT Authentication: verify token                 │ │
│  │  └─ Error Handler: consistent responses              │ │
│  ├────────────────────────────────────────────────────────┤ │
│  │ Business Logic:                                        │ │
│  │  ├─ Password hashing (bcrypt)                        │ │
│  │  ├─ Token generation (JWT)                           │ │
│  │  ├─ Data validation                                  │ │
│  │  └─ Authorization checks                             │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
        ↓ Queries & Updates                       ↑
        ↓                                          ↑ Query Results
        ↓                                          ↑
┌──────────────────────────────────────────────────────────────┐
│                 MONGODB DATABASE                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Collections:                                           │ │
│  │  ├─ users: {_id, name, email, password, role, ...}  │ │
│  │  ├─ courses: {_id, code, title, faculty, ...}       │ │
│  │  ├─ resources: {_id, title, type, uploadedBy, ...}  │ │
│  │  ├─ transactions: {_id, userId, resourceId, ...}    │ │
│  │  └─ [indexes for fast queries]                      │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

---

## 7. User Journey Examples

### Student Journey: Share a Resource

```
1. Login
   └─ Email: student@edushare.com
   └─ Password: Student@123

2. Navigate to Resources
   └─ Click "Upload" button

3. Fill Upload Form
   ├─ Title: "Database Design Notes"
   ├─ Description: "Comprehensive notes on database normalization"
   ├─ Type: PDF
   ├─ Course: Select "CS101 - Database Fundamentals"
   └─ File URL: "https://storage.example.com/db-notes.pdf"

4. Submit
   └─ Resource created in MongoDB
   └─ Redirect to Resources page
   └─ New resource appears at top of list

5. Monitor Downloads
   └─ View Analytics
   └─ See "Database Design Notes" has been downloaded 5 times

6. Edit Resource
   └─ Click on resource → Edit button
   └─ Update title/description
   └─ Save changes

7. Delete if needed
   └─ Click Delete → Confirm
   └─ Resource removed from database
```

### Student Journey: Find & Download

```
1. Login to dashboard

2. Browse Resources
   └─ GET /api/resources
   └─ See all resources as cards

3. Filter/Search
   └─ Enter "React" in search
   └─ Filter by type: "Slides"
   └─ GET /api/resources?search=React&type=Slides

4. View Details
   └─ Click resource card
   └─ GET /api/resources/{id}
   └─ See full details, uploader info, download count

5. Download
   └─ Click "Download" button
   └─ POST /api/resources/{id}/download
   └─ Download count increments
   └─ File opens in new tab

6. Add Related Resource to Cart
   └─ Click "Add to Cart"
   └─ Item added to localStorage
   └─ Cart count updates

7. View Cart
   └─ Click Cart icon
   └─ See all added resources
   └─ View total price
   └─ Ready for checkout (future: payment integration)
```

### Admin Journey: Manage Courses

```
1. Login as admin
   └─ Email: admin@edushare.com
   └─ Password: Admin@123

2. Access Admin Dashboard
   └─ Only visible to admin role
   └─ Protected by ProtectedRoute component

3. Manage Courses
   ├─ View all courses
   │  └─ GET /api/courses
   │
   ├─ Create new course
   │  ├─ Fill form with course details
   │  └─ POST /api/courses
   │
   ├─ Edit existing course
   │  ├─ Click edit icon
   │  ├─ Update details
   │  └─ PUT /api/courses/{id}
   │
   └─ Delete course
      ├─ Click delete
      ├─ Confirm action
      └─ DELETE /api/courses/{id}

4. Monitor Resources
   ├─ View all resources
   ├─ See which resources are popular
   ├─ Remove inappropriate resources
   └─ DELETE /api/resources/{id}

5. View Analytics
   └─ See platform statistics
```

---

## 8. Security & Authorization

### Authentication Check

```
Every API Request:
1. Extract token from Authorization header
2. Verify token signature using JWT_SECRET
3. Decode token to get user info
4. Check if token is expired
5. If valid → Allow request to proceed
6. If invalid → Return 401 Unauthorized
```

### Authorization Check

```
Admin-only endpoints:
  POST /api/courses
  PUT /api/courses/{id}
  DELETE /api/courses/{id}

Example:
  if (req.user.role !== 'admin') {
    return res.status(403).json({ msg: 'Not authorized' })
  }

Resource ownership:
  Can only edit/delete own resources
  Example:
    if (resource.uploadedBy !== req.user.id) {
      return res.status(403).json({ msg: 'Not authorized' })
    }
```

---

## 9. API Communication Pattern

### Request Example: Login

```javascript
// Frontend
const response = await api.post('/auth/login', {
  email: 'student@edushare.com',
  password: 'Student@123'
})

// Backend receives:
POST /api/auth/login
Content-Type: application/json
{
  "email": "student@edushare.com",
  "password": "Student@123"
}

// Backend processes:
1. Find user by email
2. Compare password with bcrypt
3. Generate JWT token
4. Return token and user data

// Frontend receives:
{
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "_id": "611abc123def456",
    "name": "John Doe",
    "email": "student@edushare.com",
    "role": "student"
  }
}

// Frontend stores:
localStorage.setItem('token', response.data.token)
```

### Request Example: Upload Resource

```javascript
// Frontend
const response = await api.post('/resources', {
  title: 'React Hooks Guide',
  description: 'Complete guide to React Hooks',
  type: 'PDF',
  course: '611abc123...',
  fileUrl: 'https://...'
})

// Backend receives:
POST /api/resources
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json
{
  "title": "React Hooks Guide",
  "description": "Complete guide to React Hooks",
  "type": "PDF",
  "course": "611abc123...",
  "fileUrl": "https://..."
}

// Backend processes:
1. Verify JWT token → Get userId
2. Validate input data
3. Create resource with uploadedBy = userId
4. Save to MongoDB
5. Return created resource

// Frontend receives:
{
  "_id": "611xyz789abc123",
  "title": "React Hooks Guide",
  "type": "PDF",
  "uploadedBy": { "_id": "611abc123...", "name": "John Doe" },
  "course": { "_id": "611abc123...", "title": "Web Development" },
  "downloadsCount": 0,
  "createdAt": "2026-08-29T..."
}
```

---

## 10. State Management

### AuthContext (Global Auth State)

```javascript
{
  user: {
    _id: "...",
    name: "John Doe",
    email: "student@edushare.com",
    role: "student"
  },
  loading: false,
  login: async (email, password) => {...},
  logout: () => {...},
  register: async (userData) => {...},
  setUser: (user) => {...}
}

// Usage in components:
const { user, login, logout } = useAuth()

if (!user) {
  return <Redirect to="/login" />
}
```

### CartContext (Shopping Cart State)

```javascript
{
  items: [
    {
      _id: "611...",
      title: "Database Notes",
      course: {...},
      price: 0
    }
  ],
  totalPrice: 0,
  addToCart: (resource) => {...},
  removeFromCart: (id) => {...},
  clearCart: () => {...}
}

// Usage:
const { items, addToCart } = useCart()
items.forEach(item => console.log(item))
```

---

## 11. Component Structure

### Protected Route Pattern

```javascript
<ProtectedRoute allowedRoles={['student']}>
  <StudentDashboard />
</ProtectedRoute>

// How it works:
1. Check if user is authenticated
2. If not → Redirect to /login
3. If yes but wrong role → Show error
4. If yes and correct role → Render component
```

### Page Structure

```
[Page Component]
  ├─ Fetch data (useEffect + api.get)
  ├─ Local state (useState)
  ├─ Handle user actions (onClick, onSubmit)
  ├─ Render UI (JSX)
  └─ Show loading/error states
```

---

## 12. Error Handling

### Frontend Error Handling

```javascript
try {
  const response = await api.post('/resources', data)
  console.log('Success:', response.data)
} catch (error) {
  if (error.response?.status === 401) {
    // Unauthorized → redirect to login
  } else if (error.response?.status === 403) {
    // Forbidden → show permission error
  } else if (error.response?.data?.msg) {
    // Show backend error message
    console.error(error.response.data.msg)
  } else {
    // Generic error
    console.error('Request failed')
  }
}
```

### Backend Error Handling

```javascript
// Global error handler catches all errors:
app.use((err, req, res, next) => {
  console.error(err.message)
  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ msg: 'Invalid token' })
  }
  
  return res.status(500).json({ msg: 'Server error' })
})
```

---

## Summary

The EduShare system works as follows:

1. **User authenticates** via login/register → JWT token issued
2. **Frontend stores token** in localStorage → used in all API requests
3. **User performs actions** → Frontend sends API requests with token
4. **Backend validates token** → Checks authorization → Processes request
5. **Backend queries/updates MongoDB** → Returns response
6. **Frontend updates UI** → Shows results to user
7. **Cart state** managed locally in browser → Ready for checkout
8. **Admin has elevated privileges** → Can manage courses and resources

**Key Flow**: Login → Token → API Requests → Database → Response → UI Update

This creates a seamless, secure experience for students to share and discover educational resources!

