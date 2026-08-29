# EduShare - Complete Workflow & Troubleshooting

## 🎯 System in Action: Step-by-Step

### What Happens When You Login

```
┌─────────────────────────────────────────────────────────────────────┐
│                         1. USER VISITS APP                          │
│                    http://localhost:5173                            │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│                    2. REACT APP LOADS                               │
│  ├─ main.jsx starts ReactDOM                                        │
│  ├─ AuthProvider wraps app                                          │
│  ├─ BrowserRouter handles routes                                    │
│  └─ App.jsx defines all pages                                       │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────────────┐
│           3. AUTH CONTEXT CHECKS FOR EXISTING TOKEN                 │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │ useEffect(() => {                                           │   │
│  │   const token = localStorage.getItem('token')              │   │
│  │   if (token) {                                              │   │
│  │     setAuthToken(token)   // Add to API headers            │   │
│  │     fetchUser()            // Verify still valid            │   │
│  │   }                                                          │   │
│  │ }, [])                                                       │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                            ↓
                    ┌──────────────┐
                    │ Token found? │
                    └──────────────┘
                    /              \
                YES /              \ NO
                  /                  \
        ┌────────────────┐      ┌─────────────────┐
        │ Verify token   │      │ Show login page │
        │ with backend   │      │                 │
        └────────────────┘      └─────────────────┘
                  ↓
        ┌────────────────┐
        │ Valid token?   │
        └────────────────┘
        /              \
      YES              NO
      /                 \
    ✅ Show         ❌ Clear token
    Dashboard       Show login page


THEN USER ENTERS CREDENTIALS:
┌──────────────────────────────────────────────────────────────┐
│  Email: student@edushare.com                                │
│  Password: ••••••••                                          │
│  [LOGIN]                                                    │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: POST /api/auth/login                             │
│  {                                                           │
│    email: "student@edushare.com",                          │
│    password: "Student@123"                                 │
│  }                                                           │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Controller receives request                       │
│  ├─ Find user by email in MongoDB                          │
│  ├─ Compare password using bcrypt.compare()               │
│  ├─ If match: Generate JWT token                          │
│  │   Header: { alg: 'HS256', typ: 'JWT' }                │
│  │   Payload: { userId, email, role, ... }              │
│  │   Signature: HMAC(header.payload, JWT_SECRET)         │
│  └─ Return token + user data                              │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Receive response                                │
│  {                                                          │
│    token: "eyJhbGciOiJIUzI1NiI...",                       │
│    user: {                                                 │
│      _id: "611abc...",                                    │
│      name: "John Doe",                                    │
│      email: "student@edushare.com",                       │
│      role: "student"                                      │
│    }                                                        │
│  }                                                          │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Save token & update state                       │
│  ├─ localStorage.setItem('token', response.token)         │
│  ├─ api.defaults.headers.Authorization = 'Bearer token'   │
│  ├─ setUser(response.user)                                │
│  ├─ Navigate to '/dashboard'                              │
│  └─ AuthContext now shows: { user, loading: false }      │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Render dashboard page                           │
│  ├─ App.jsx checks user is authenticated ✅               │
│  ├─ ProtectedRoute allows access ✅                       │
│  ├─ StudentDashboard renders with user data              │
│  └─ Show: Welcome John Doe!                              │
└──────────────────────────────────────────────────────────────┘
        ↓
        ✅ USER LOGGED IN
```

---

### What Happens When You Upload a Resource

```
┌──────────────────────────────────────────────────────────────┐
│  USER CLICKS: Resources → Upload Button                    │
│  [Redirects to /resources/upload]                          │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  RESOURCEUPLOADPAGE COMPONENT LOADS                        │
│  ├─ useEffect: GET /api/courses (fetch available courses) │
│  ├─ Display form with fields:                             │
│  │   ├─ Title (text input)                               │
│  │   ├─ Description (textarea)                           │
│  │   ├─ Type (dropdown: PDF/Slides/Video/ZIP)           │
│  │   ├─ Course (dropdown: populated from API)           │
│  │   ├─ File URL (text input)                           │
│  │   └─ Download URL (text input)                       │
│  └─ Courses loaded from MongoDB and displayed in dropdown │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  USER FILLS FORM:                                          │
│  Title: "Advanced React Patterns"                         │
│  Description: "Learn render props, custom hooks, etc..."  │
│  Type: "Slides"                                           │
│  Course: "CS201 - Web Development"                        │
│  File URL: "https://storage.example.com/react-slides.pdf"│
│  [SUBMIT]                                                 │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Validate input                                 │
│  ├─ Check title is not empty ✅                          │
│  ├─ Check type is selected ✅                            │
│  ├─ Check course is selected ✅                          │
│  ├─ Check file URL provided ✅                           │
│  └─ All validations pass                                 │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: POST /api/resources                            │
│  ├─ Include Authorization header with token              │
│  ├─ Send request:                                         │
│  │   {                                                   │
│  │     title: "Advanced React Patterns",                │
│  │     description: "...",                              │
│  │     type: "Slides",                                  │
│  │     course: "611abc123...",  // ObjectId            │
│  │     fileUrl: "https://...",                         │
│  │     downloadUrl: "https://..."                      │
│  │   }                                                  │
│  └─ Loading indicator shown                            │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Receive request                                │
│  ├─ Middleware: Verify JWT token in header ✅           │
│  ├─ Extract user ID from token                         │
│  ├─ resourceController.createResource() called         │
│  └─ req.user now contains: { id, email, role }        │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Validate request                               │
│  ├─ Check title provided ✅                             │
│  ├─ Check type provided ✅                              │
│  ├─ Check course provided ✅                            │
│  ├─ Check course exists in MongoDB ✅                   │
│  └─ All validation passed                              │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Create resource in MongoDB                     │
│  ├─ new Resource({                                       │
│  │   title: "Advanced React Patterns",                 │
│  │   description: "...",                               │
│  │   type: "Slides",                                   │
│  │   course: ObjectId("611abc123..."),                 │
│  │   uploadedBy: ObjectId("611def456..."), // User!   │
│  │   fileUrl: "https://...",                          │
│  │   downloadUrl: "https://...",                      │
│  │   downloadsCount: 0,                               │
│  │   createdAt: Date.now()                            │
│  │ })                                                  │
│  ├─ Call .save() to insert into MongoDB               │
│  ├─ Populate course information                        │
│  ├─ Populate uploader information                      │
│  └─ Return created resource                           │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Send response (201 Created)                    │
│  {                                                        │
│    _id: "611xyz789...",                                 │
│    title: "Advanced React Patterns",                   │
│    type: "Slides",                                     │
│    course: {                                            │
│      _id: "611abc123...",                             │
│      title: "CS201 - Web Development"                 │
│    },                                                   │
│    uploadedBy: {                                        │
│      _id: "611def456...",                             │
│      name: "John Doe"                                 │
│    },                                                   │
│    downloadsCount: 0,                                 │
│    createdAt: "2026-08-29T..."                        │
│  }                                                      │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Handle success                                │
│  ├─ Show success message ✅                             │
│  ├─ Clear form fields                                   │
│  ├─ Wait 2 seconds                                      │
│  ├─ Navigate to '/resources'                           │
│  └─ Users sees their new resource at top of list       │
└──────────────────────────────────────────────────────────────┘
        ↓
        ✅ RESOURCE UPLOADED SUCCESSFULLY
```

---

### What Happens When You Download a Resource

```
┌──────────────────────────────────────────────────────────────┐
│  USER SEES: Resource card on Resources page              │
│  [Downloads: 5]  [Download] button                       │
│  USER CLICKS: Download button                           │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: POST /api/resources/{resourceId}/download     │
│  ├─ Include Authorization header with token             │
│  ├─ resourceId: "611xyz789..."                          │
│  └─ Send request                                        │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: resourceController.downloadResource()          │
│  ├─ Verify JWT token ✅                                 │
│  ├─ Find resource by ID in MongoDB                     │
│  ├─ Check if resource exists                           │
│  ├─ Increment downloadsCount by 1                      │
│  │   { $inc: { downloadsCount: 1 } }                   │
│  ├─ Save to database                                   │
│  └─ Return downloadUrl                                 │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  MongoDB Update:                                         │
│  Before: downloadsCount = 5                             │
│  After:  downloadsCount = 6 ✅                          │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  BACKEND: Send response                                 │
│  {                                                        │
│    msg: "Download tracked",                            │
│    downloadUrl: "https://storage.example.com/file.pdf" │
│  }                                                        │
└──────────────────────────────────────────────────────────────┘
        ↓
┌──────────────────────────────────────────────────────────────┐
│  FRONTEND: Handle response                               │
│  ├─ Receive downloadUrl                                 │
│  ├─ Open in new tab: window.open(downloadUrl)          │
│  ├─ Update UI: show "Downloads: 6"                     │
│  └─ File downloads to user's computer                  │
└──────────────────────────────────────────────────────────────┘
        ↓
        ✅ DOWNLOAD TRACKED & FILE OPENED
```

---

## 🐛 Troubleshooting Guide

### Problem: "Cannot GET /api/resources"

**Cause**: Backend server not running or API URL incorrect

**Solution**:
1. Check backend is running: `npm run dev` in `/backend`
2. Check port 5000 is open
3. Check `.env.local` has correct VITE_API_URL
   ```env
   VITE_API_URL=http://127.0.0.1:5000/api
   ```
4. Restart frontend dev server

---

### Problem: "401 Unauthorized"

**Cause**: Token is missing or invalid

**Checklist**:
1. Are you logged in? (Check browser localStorage)
   ```javascript
   localStorage.getItem('token')  // Should have value
   ```
2. Is token in Authorization header?
   ```
   Authorization: Bearer <token>
   ```
3. Has token expired? (Tokens are stored but may time out)
4. Delete localStorage and login again
   ```javascript
   localStorage.removeItem('token')
   ```

---

### Problem: "403 Forbidden - Not authorized"

**Cause**: You don't have permission for this action

**Examples**:
- Trying to delete another user's resource
- Trying to access admin routes as a student

**Solution**:
- Only admins can create/edit courses
- Only resource owners can delete resources
- Login with correct role

---

### Problem: "Cannot read property 'user' of undefined"

**Cause**: AuthContext not available or app not wrapped with AuthProvider

**Check**:
1. In `main.jsx`, is AuthProvider wrapping App?
   ```jsx
   <AuthProvider>
     <App />
   </AuthProvider>
   ```
2. Is component using `useAuth()` or `useContext(AuthContext)`?
3. Is component inside `<AuthProvider>`? (Top level)

---

### Problem: Resources page shows empty/no data

**Possible Causes**:

1. **No resources created yet**
   - Upload a resource first
   - Or seed database: `npm run seed`

2. **API endpoint not working**
   - Check backend logs for errors
   - Test endpoint in Postman/Insomnia

3. **Filter too restrictive**
   - Clear search box
   - Reset course filter
   - Try "Get All"

**Debug**:
```javascript
// Open browser console (F12) and check:
localStorage.getItem('token')       // Should exist
api.defaults.headers.Authorization // Should have Bearer

// Check network tab for API response
// Should see 200 status and array of resources
```

---

### Problem: Can't upload resource

**Check**:
1. Are you logged in? ✅
2. Is token valid? (Not expired)
3. Did you select a course? (Required)
4. Did you provide a file URL? (Required)
5. Did you fill in title? (Required)

**Error messages**:
- "Please enter a resource title" → Fill title field
- "Please select a course" → Select from dropdown
- "Please provide a file URL" → Enter file URL
- "401 Unauthorized" → Login again
- "Server error" → Backend issue, check logs

---

### Problem: MongoDB connection failed

**Error**: `MongoError: connect ECONNREFUSED`

**Cause**: MongoDB URI in `.env` is wrong or MongoDB Atlas is down

**Solution**:
1. Check `.env` has valid MongoDB URI
   ```env
   MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/?appName=EduShare
   ```
2. Verify MongoDB Atlas cluster is active
3. Check username/password are correct
4. Check network access is allowed
5. Test connection in MongoDB Compass

---

### Problem: CORS error - "Access to XMLHttpRequest blocked"

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Cause**: Backend CORS not configured for frontend URL

**Solution**:
1. Check `backend/server.js` has CORS enabled
   ```javascript
   app.use(cors({
     origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
     credentials: true
   }))
   ```
2. Check `.env` has correct CLIENT_ORIGIN
   ```env
   CLIENT_ORIGIN=http://localhost:5173,http://127.0.0.1:5173
   ```
3. Restart backend server

---

### Problem: Cart not persisting after refresh

**Cause**: LocalStorage issue or CartContext not initialized properly

**Check**:
1. Open DevTools → Application → LocalStorage
2. Look for key: `edushare-cart`
3. Should contain array of items
4. If empty, cart was cleared
5. Try adding item again

---

### Problem: Can't see Admin Dashboard

**Cause**: You're not logged in as admin

**Solution**:
1. Logout current user
2. Login with admin account:
   - Email: `admin@edushare.com`
   - Password: `Admin@123`
3. Admin Dashboard should now appear in navigation

---

## 🔍 Testing Checklist

Use this to verify everything works:

```
AUTHENTICATION
  ☐ Register new account
  ☐ Login with credentials
  ☐ Token stored in localStorage
  ☐ Logout clears token
  ☐ Can't access protected routes without login

RESOURCES
  ☐ Upload resource with all fields
  ☐ View all resources
  ☐ Search resources by title
  ☐ Filter by course
  ☐ Download resource (count increases)
  ☐ Edit own resource
  ☐ Delete own resource
  ☐ Can't edit/delete others' resources

PROFILE
  ☐ View profile page
  ☐ Edit profile fields
  ☐ Save changes
  ☐ Changes persist after refresh

CART
  ☐ Add resource to cart
  ☐ View cart
  ☐ Remove from cart
  ☐ Clear cart
  ☐ Cart persists after refresh

ADMIN
  ☐ Login as admin
  ☐ See Admin Dashboard
  ☐ Create course
  ☐ Edit course
  ☐ Delete course
  ☐ Student can see new course in upload form

ANALYTICS
  ☐ View analytics page
  ☐ See download charts
  ☐ Charts update as downloads increase

ERROR HANDLING
  ☐ Error message on failed login
  ☐ Error message on invalid input
  ☐ Network error handled gracefully
  ☐ 401 redirects to login
  ☐ 403 shows permission denied
```

---

## 🚨 Common Error Messages

| Error | Meaning | Solution |
|-------|---------|----------|
| `404 Not Found` | Endpoint doesn't exist | Check URL path |
| `401 Unauthorized` | Need to login | Refresh token in localStorage |
| `403 Forbidden` | No permission | Check user role/ownership |
| `400 Bad Request` | Invalid input | Check form fields |
| `500 Server Error` | Backend crash | Check backend logs |
| `Network Error` | Can't reach backend | Check if backend is running |
| `CORS Error` | Frontend/backend mismatch | Check CORS config |
| `MongoError` | Database issue | Check MongoDB connection |

---

## 📊 System Status Indicators

### Backend Running ✅
```bash
$ npm run dev
[nodemon] starting `node server.js`
Server running on port 5000
MongoDB connected
Default users created
```

### Frontend Running ✅
```bash
$ npm run dev
  VITE v4.x.x
  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### Login Successful ✅
- [ ] AuthContext state shows user object
- [ ] Token in localStorage
- [ ] Dashboard page renders
- [ ] Navigation shows user menu

### API Call Successful ✅
- [ ] Network tab shows 200 status
- [ ] Response contains expected data
- [ ] Frontend updates UI
- [ ] No console errors

---

## 🎯 Performance Tips

1. **Reduce re-renders**: Use `useMemo` for expensive operations
2. **Optimize images**: Use lazy loading for resource thumbnails
3. **Cache API responses**: Implement response caching
4. **Minimize bundle**: Check frontend build size
5. **Database indexes**: Ensure MongoDB has indexes on frequently queried fields

---

**Everything is documented and ready to use! Contact support if issues persist.** 🚀
