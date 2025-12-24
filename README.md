# Phone Authentication Application

A complete phone authentication system built with React, TypeScript, Firebase, Redux, and Supabase.

## Features

- Phone number verification with OTP
- User registration with form validation
- Automatic login for returning users
- User profile management
- Secure logout functionality
- Redux state management with redux-thunk
- React Hook Form for form validation
- Firebase phone authentication
- Supabase database for user data
- Beautiful, responsive UI with Tailwind CSS

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **State Management**: Redux Toolkit with redux-thunk
- **Authentication**: Firebase Phone Authentication
- **Database**: Supabase
- **Form Validation**: React Hook Form
- **Icons**: Lucide React

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Phone Authentication:
   - Go to Authentication > Sign-in method
   - Enable Phone authentication
4. Get your Firebase configuration:
   - Go to Project Settings > General
   - Scroll down to "Your apps" section
   - Copy the Firebase configuration

5. Update `.env` file with your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 3. Configure Firebase Test Phone Numbers

For development and testing, configure test phone numbers in Firebase:

1. Go to Firebase Console > Authentication > Sign-in method
2. Scroll to "Phone" section and expand it
3. Click on "Phone numbers for testing"
4. Add test phone numbers with their verification codes:
   - Phone: `+1 650-555-3434`
   - Code: `123456`

### 4. Supabase Configuration

The Supabase database is already configured with the following schema:

- **users table**: Stores user information (id, phone_number, name, email, firebase_uid, created_at, updated_at)
- **Row Level Security**: Enabled with policies for secure data access

The Supabase credentials are already set in the `.env` file.

### 5. Run the Application

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Test Phone Numbers

For testing the application, use these Firebase test phone numbers:

| Phone Number | OTP Code |
|-------------|----------|
| +1 650-555-3434 | 123456 |

## Application Flow

1. **Phone Verification Screen**
   - Enter 10-digit phone number
   - Validates phone number format
   - Sends OTP via Firebase

2. **OTP Verification Screen**
   - Enter 6-digit OTP
   - Validates OTP
   - Checks if user exists in database

3. **Registration Screen** (if new user)
   - Enter full name
   - Enter email address
   - Form validation with React Hook Form
   - Saves user data to Supabase

4. **Home Screen**
   - Displays user profile information
   - Shows account details
   - Logout functionality

## Automatic Login

The application implements automatic login for returning users:
- Uses Firebase's `onAuthStateChanged` listener
- Checks user authentication state on app load
- Automatically redirects authenticated users to home screen
- Persists login session across browser refreshes

## State Management

Redux is used for state management with the following features:
- **Auth Slice**: Manages authentication state
- **Async Thunks**: Handles asynchronous operations (sendOTP, verifyOTP, checkUserExists, registerUser, signOut)
- **Redux Toolkit**: Simplified Redux setup with built-in best practices

## Form Validation

React Hook Form is used for form validation:
- Phone number: Must be 10 digits
- Name: Minimum 2 characters, letters and spaces only
- Email: Valid email format
- Real-time error messages
- Client-side validation

## Security Features

- Firebase authentication with phone verification
- Supabase Row Level Security (RLS) policies
- Secure user data storage
- Firebase UID for user identification
- Protected API calls

## Project Structure

```
src/
├── components/
│   ├── PhoneVerification.tsx
│   ├── OTPVerification.tsx
│   ├── Registration.tsx
│   └── Home.tsx
├── config/
│   └── firebase.ts
├── lib/
│   └── supabase.ts
├── store/
│   ├── authSlice.ts
│   ├── store.ts
│   └── hooks.ts
├── types/
│   └── user.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Build for Production

```bash
npm run build
```

The production-ready files will be in the `dist` directory.

## Environment Variables

Make sure to set these environment variables in your `.env` file:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Supabase Configuration
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

## Notes

- The application uses Firebase test phone numbers for development
- Make sure to configure test phone numbers in Firebase Console
- The Supabase database schema is already created and configured
- All forms include proper validation and error handling
- The UI is fully responsive and works on all device sizes

## License

MIT
