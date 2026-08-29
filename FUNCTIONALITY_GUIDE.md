# EduShare - Quick System Reference

## 🎯 What This System Does

**EduShare** is a platform where students can:
- ✅ Upload educational resources (PDF, slides, videos, etc.)
- ✅ Share resources with other students
- ✅ Download resources from peers
- ✅ Track download statistics
- ✅ Browse and search resources by course
- ✅ Build a shopping cart for batch operations
- ✅ Manage their profile and uploaded content

**Admins can:**
- ✅ Create and manage courses
- ✅ Moderate resources
- ✅ View platform analytics

---

## 🔑 Key Concepts

### 1. Authentication System

```
Unregistered User
      ↓
   [Sign Up]
      ↓
Create Account (email, password, profile info)
      ↓
Account stored in MongoDB with hashed password
      ↓
User logs in with email/password
      ↓
Backend verifies credentials
      ↓
Backend generates JWT token (digital signature)
      ↓
Token stored in browser localStorage
      ↓
Token attached to every API request
      ↓
Backend verifies token is valid
      ↓
Request allowed ✅
```

### 2. Resource Upload System

```
Student has content (notes, slides, etc.)
      ↓
   [Click Upload]
      ↓
[Fill Form]
├─ Title: "Advanced React Patterns"
├─ Description: "Learn advanced React..."
├─ Type: Slides
├─ Course: CS201
└─ File URL: link to the file
      ↓
   [Submit]
      ↓
Backend validates input
      ↓
Backend stores in MongoDB:
├─ title: "Advanced React Patterns"
├─ uploadedBy: student's ID
├─ course: CS201's ID
└─ downloadsCount: 0
      ↓
Success! ✅
      ↓
Resource now visible to all students
```

### 3. Resource Discovery System

```
Student views Resources page
      ↓
Frontend sends: GET /api/resources
      ↓
Backend queries MongoDB for all resources
      ↓
Backend returns array of resources
      ↓
Frontend displays as cards in grid
      ↓
Student can:
├─ Search by title
├─ Filter by course
├─ Filter by type
└─ Sort by date
```

### 4. Download Tracking System

```
Student clicks "Download" on resource
      ↓
POST request sent to backend
      ↓
Backend finds the resource
      ↓
Increments downloadsCount by 1
      ↓
Saves to MongoDB
      ↓
Returns download URL
      ↓
Frontend opens file in new tab
      ↓
Download count shows "1 download" ✅
```

### 5. Shopping Cart System

```
Student clicks "Add to Cart"
      ↓
Item added to local browser memory (CartContext)
      ↓
Saved to localStorage (persistent)
      ↓
Cart icon shows badge with count
      ↓
Student can continue shopping
      ↓
Student views [Cart]
      ↓
Shows all items added
      ↓
Can remove items
      ↓
Sees total price
      ↓
Ready for checkout (future: Stripe integration)
```

---

## 📊 Data Models

### User Model
```javascript
{
  _id: MongoDB ID,
  name: "John Doe",
  email: "student@edushare.com",
  password: "hashed_password_stored_securely",
  role: "student" OR "admin",
  faculty: "Computing",
  academicYear: 3,
  semester: "Semester 1",
  studentId: "IT12345678",
  createdAt: "2026-08-29T10:00:00Z"
}
```

### Course Model
```javascript
{
  _id: MongoDB ID,
  code: "CS201",          // Unique course code
  title: "Web Development",
  description: "Learn web technologies",
  faculty: "Computing",
  instructor: "Dr. Silva",
  credits: 3,
  totalEarnings: 0,
  createdAt: "2026-08-29T10:00:00Z"
}
```

### Resource Model
```javascript
{
  _id: MongoDB ID,
  title: "React Hooks Guide",
  description: "Complete guide to React Hooks",
  type: "PDF" / "Slides" / "Video" / "ZIP",
  course: ObjectId (reference to Course),
  uploadedBy: ObjectId (reference to User),
  fileUrl: "https://storage.example.com/file.pdf",
  downloadUrl: "https://storage.example.com/download",
  downloadsCount: 5,
  createdAt: "2026-08-29T10:00:00Z"
}
```

---

## 🔄 Complete User Flows

### Flow 1: New Student Registration & First Upload

```
┌─ Student opens app
├─ Sees login page
├─ Clicks "Register"
├─ Fills registration form:
│  ├─ Name
│  ├─ Email
│  ├─ Password
│  ├─ Faculty
│  ├─ Academic Year
│  └─ Student ID
├─ Submits
├─ Backend creates user account
├─ JWT token generated
├─ Auto-logged in
├─ Redirected to dashboard
├─ Clicks "Upload Resource"
├─ Fills upload form
├─ Submits
├─ Resource created in MongoDB
├─ Redirected to resources page
└─ Can see their new resource ✅
```

### Flow 2: Student Searching & Downloading

```
┌─ Student logs in
├─ Clicks "Resources"
├─ Sees grid of resource cards
├─ Types "Database" in search box
├─ Page filters to show only Database resources
├─ Clicks on a resource card
├─ Views full resource details:
│  ├─ Title
│  ├─ Description
│  ├─ Course
│  ├─ Uploader name
│  ├─ Download count (5 downloads)
│  └─ Download button
├─ Clicks "Download"
├─ Backend increments counter to 6
├─ File opens in new tab
├─ Student saves/opens file
└─ Download tracked ✅
```

### Flow 3: Admin Creating a Course

```
┌─ Admin logs in
├─ Sees special "Admin Dashboard" option
├─ Clicks Admin Dashboard
├─ Sees list of existing courses
├─ Clicks "Create Course"
├─ Form appears with fields:
│  ├─ Course Code
│  ├─ Title
│  ├─ Description
│  ├─ Faculty
│  ├─ Instructor
│  └─ Credits
├─ Fills in details
├─ Submits
├─ Backend validates:
│  ├─ User is admin
│  ├─ Course code is unique
│  └─ Required fields filled
├─ Creates in MongoDB
├─ Returns to list
└─ New course appears in dropdown for students ✅
```

---

## 🌐 HTTP API Calls

### Example 1: Login Request

```
Client sends:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "student@edushare.com",
  "password": "Student@123"
}

Server responds:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
200 OK

{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "611abc123...",
    "name": "John Doe",
    "email": "student@edushare.com",
    "role": "student"
  }
}

Browser saves:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
localStorage.token = "eyJhbGci..."
```

### Example 2: Get Resources Request

```
Client sends:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GET http://localhost:5000/api/resources?search=React&type=PDF
Authorization: Bearer eyJhbGci...
Content-Type: application/json

Server processes:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Verifies token is valid ✅
2. Queries MongoDB:
   db.resources.find({
     title: { $regex: "React" },
     type: "PDF"
   })
3. Finds matching resources
4. Populates course info
5. Populates uploader info

Server responds:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
200 OK

[
  {
    "_id": "611xyz...",
    "title": "React Fundamentals",
    "type": "PDF",
    "course": { "_id": "...", "title": "Web Dev" },
    "uploadedBy": { "_id": "...", "name": "Jane Doe" },
    "downloadsCount": 3
  },
  {
    "_id": "611abc...",
    "title": "React Advanced",
    "type": "PDF",
    ...
  }
]

Frontend displays:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[Grid of resource cards showing 2 PDFs about React]
```

### Example 3: Upload Resource Request

```
Client sends:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
POST http://localhost:5000/api/resources
Authorization: Bearer eyJhbGci...
Content-Type: application/json

{
  "title": "Database Design Principles",
  "description": "Learn about normalization and indexing",
  "type": "PDF",
  "course": "611abc123...",
  "fileUrl": "https://storage.example.com/db.pdf",
  "downloadUrl": "https://storage.example.com/db.pdf"
}

Server processes:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Verifies token ✅
2. Gets user ID from token
3. Validates all required fields present
4. Creates new resource in MongoDB:
   {
     title: "Database Design Principles",
     uploadedBy: "611abc123...",  // User's ID
     course: "611abc123...",
     ...
   }

Server responds:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
201 Created

{
  "_id": "611new...",
  "title": "Database Design Principles",
  "uploadedBy": { "_id": "...", "name": "John Doe" },
  "course": { "_id": "...", "title": "CS201" },
  "downloadsCount": 0
}

Frontend:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Shows success message
Navigates back to resources page
New resource appears at top of list ✅
```

---

## 🔐 Security Mechanisms

### How Passwords Are Protected

```
Password: "Student@123"
         ↓
    [bcrypt]
         ↓
$2b$10$N9qo8uLOickgx2Z...  (hash stored in DB)

User logs in again:
Password: "Student@123"
         ↓
    [bcrypt.compare]
         ↓
Does it match stored hash?
         ↓
YES → Token issued ✅
NO  → Access denied ❌
```

### How Tokens Protect API Calls

```
Valid Token:
  "Authorization: Bearer eyJhbGci..."
         ↓
  Backend verifies signature
         ↓
  Checks expiration
         ↓
  Extracts user ID
         ↓
  Request allowed ✅

Missing/Invalid Token:
  "Authorization: Bearer invalid..."
         ↓
  Signature verification fails
         ↓
  401 Unauthorized error
         ↓
  Frontend redirects to login
         ↓
  Request blocked ❌
```

### Authorization (Role-Based Access)

```
Admin Routes:
  POST /api/courses
  PUT /api/courses/:id
  DELETE /api/courses/:id

Endpoint checks:
  if (req.user.role !== 'admin') {
    return 403 Forbidden
  }

Students trying to access admin endpoints:
  Token is valid ✅
  But role is 'student' ❌
  Request rejected with 403 error
```

---

## 📱 Frontend-Backend Communication Summary

```
┌──────────────────────────────────────────────┐
│         User Interaction (Frontend)          │
├──────────────────────────────────────────────┤
│ Click Login → Fill Form → Click Submit       │
└──────────────────────────────────────────────┘
                    ↓
         ┌──────────────────────┐
         │  Axios API Call      │
         │  POST /api/auth/login│
         │  + Headers           │
         │  + Body              │
         └──────────────────────┘
                    ↓
        ┌───────────────────────┐
        │   Express Backend     │
        ├───────────────────────┤
        │ 1. Receive request    │
        │ 2. Parse JSON         │
        │ 3. Validate input     │
        │ 4. Query MongoDB      │
        │ 5. Verify password    │
        │ 6. Generate token     │
        │ 7. Send response      │
        └───────────────────────┘
                    ↓
         ┌──────────────────────┐
         │  Response with Token │
         │  200 OK + Token      │
         │  + User data         │
         └──────────────────────┘
                    ↓
┌──────────────────────────────────────────────┐
│     Frontend Processing (React)              │
├──────────────────────────────────────────────┤
│ 1. Receive response                          │
│ 2. Extract token                            │
│ 3. Save to localStorage                     │
│ 4. Update AuthContext state                 │
│ 5. Redirect to dashboard                    │
│ 6. Update UI to show logged-in user         │
└──────────────────────────────────────────────┘
```

---

## 🚀 Ready to Use Features

### For Students
| Feature | Status | How to Use |
|---------|--------|-----------|
| Login/Register | ✅ Ready | Visit login page |
| Upload Resources | ✅ Ready | Resources → Upload button |
| Download Resources | ✅ Ready | Click download on resource card |
| Track Downloads | ✅ Ready | View Analytics page |
| Search Resources | ✅ Ready | Use search box on Resources page |
| Filter by Course | ✅ Ready | Dropdown on Resources page |
| View Profile | ✅ Ready | Click Profile in sidebar |
| Edit Profile | ✅ Ready | Profile → Edit button |
| Shopping Cart | ✅ Ready | Add items → View Cart |
| Delete Own Resources | ✅ Ready | Resource detail → Delete button |

### For Admins
| Feature | Status | How to Use |
|---------|--------|-----------|
| Create Courses | ✅ Ready | Admin Dashboard → Create Course |
| Edit Courses | ✅ Ready | Course → Edit button |
| Delete Courses | ✅ Ready | Course → Delete button |
| View All Resources | ✅ Ready | Admin Dashboard |
| Delete Resources | ✅ Ready | Resource → Delete button |
| View Analytics | ✅ Ready | Admin Dashboard → Analytics |

---

## 📚 Test the System

### Quick Test Scenario

```
1. Open http://localhost:5173

2. Click "Sign Up" → Create account
   Name: Test User
   Email: testuser@example.com
   Password: Test@123
   Faculty: Computing
   Academic Year: 3
   Semester: Semester 1
   Student ID: IT98765432

3. Click "Resources" → Upload button
   Title: My Test Notes
   Description: Test description
   Type: PDF
   Course: CS101 (from dropdown)
   File URL: https://example.com/file.pdf
   Click Upload ✅

4. Click "Resources" (without upload)
   Should see your resource listed
   Click on it → See details
   Click Download ✅

5. Click "Cart"
   No items yet (cart in localStorage)

6. Go back → Add to Cart button
   Click it → View Cart
   Should show 1 item ✅

7. Click Profile
   See your information
   Edit fields if desired
   Save changes ✅

8. Logout → Login with admin account
   Email: admin@edushare.com
   Password: Admin@123

9. Should see Admin Dashboard option
   Access admin features ✅
```

---

## 🎓 Key Takeaways

1. **JWT Tokens** protect API calls - every request must include a valid token
2. **MongoDB** stores all data - users, courses, resources
3. **LocalStorage** saves token in browser - survives page refresh
4. **CartContext** manages shopping cart - entirely in browser memory
5. **Role-Based Access** - students vs admins have different permissions
6. **Download Tracking** - automatically increments counters
7. **Ownership Validation** - users can only edit/delete their own resources
8. **Full CRUD Operations** - Create, Read, Update, Delete all implemented

---

## 🔗 Quick Links to Files

- **Main App**: `frontend/src/App.jsx`
- **Auth Context**: `frontend/src/context/AuthContext.jsx`
- **Cart Context**: `frontend/src/contexts/CartContext.jsx`
- **API Service**: `frontend/src/services/api.js`
- **Backend Server**: `backend/server.js`
- **Resource Routes**: `backend/routes/resourceRoutes.js`
- **Course Routes**: `backend/routes/courseRoutes.js`

---

**The system is fully functional and ready to use! 🚀**
