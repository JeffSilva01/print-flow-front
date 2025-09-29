# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the frontend for a print management system (Sistema de Gerenciamento de Gráfica) built with modern React stack. The frontend is an administrative panel that integrates with a backend API for managing print shop operations.

**Tech Stack:**
- **Vite** - Build tool and dev server
- **React 19** - UI framework 
- **TypeScript** - Type safety
- **shadcn/ui** - Component library (New York style, Slate base color)
- **Tailwind CSS v4** - Styling framework
- **Lucide React** - Icons
- **TanStack Router** - Type-safe routing (✅ Installed & Configured)
- **TanStack Query** - Server state management (✅ Installed & Configured)
- **React Hook Form** - Form handling (✅ Installed & Configured)
- **Zod** - Schema validation (✅ Installed & Configured)
- **Axios** - HTTP client (✅ Installed & Configured)
- **Sonner** - Toast notifications (✅ Installed & Configured)

## Development Commands

```bash
# Start development server
npm run dev

# Build for production (includes type checking)
npm run build

# Run ESLint
npm run lint

# Preview production build
npm run preview
```

## Project Architecture

### ✅ Current State (Implemented)
The project has been fully implemented with:
- Complete authentication system with JWT tokens and refresh token
- TanStack Router with type-safe routing and protected routes
- TanStack Query for server state management
- shadcn/ui components with consistent theming
- Responsive dashboard layout with sidebar navigation
- Form handling with React Hook Form + Zod validation
- API client with axios interceptors for automatic token refresh
- Toast notifications with Sonner
- Complete TypeScript configuration with proper type imports

### Recent Improvements (Sep 2025)

**✅ Product Status Cleanup:**
- **Removed visual "status" concept:** Products no longer display status badges or columns
- **Simplified interface:** Focus on business data (name, type, unit, minimums, dates)
- **Backend integration maintained:** `isActive` and `isDeleted` remain for internal control
- **Cleaner UX:** Removed status filters, status fields from forms, and status-based buttons
- **Files affected:** `ProductsTable.tsx`, `ProductDetailPage.tsx`, `ProductsFilters.tsx`, `ProductForm.tsx`, `ProductListPage.tsx`

**✅ Case-Insensitive Search Integration:**
- **Seamless search:** Frontend search automatically benefits from backend `ILIKE` implementation
- **No frontend changes needed:** Search parameter passing remains the same
- **Better UX:** Users can search with any case combination and find results

**✅ Implemented Core Directories:**
- `src/routes/` - TanStack Router route definitions (__, login, dashboard, index)
- `src/components/` - UI components and layouts
- `src/components/ui/` - shadcn/ui components (form, input, button, card, label, sonner)
- `src/lib/` - API client with interceptors and utility functions
- `src/contexts/` - Authentication context and providers

**✅ Implemented Features:**
- **Authentication System**: Complete login/logout with JWT httpOnly cookies
- **Protected Routes**: Automatic redirects based on auth state
- **Dashboard Layout**: Professional sidebar layout with user info
- **API Integration**: Full backend integration with error handling
- **Form Validation**: Login form with real-time validation
- **Responsive Design**: Mobile-first approach with Tailwind CSS

**🔄 Features Ready for Implementation:**
- ✅ **Products management** - CRUD operations fully implemented with search
- Role-based authorization (backend already supports)
- ✅ **Price management** - Complete product pricing system implemented
- Order management
- Financial reporting
- User management

**🎨 Recent UI/UX Improvements (Sep 2025):**

**✅ Authentication System Overhaul:**
- **httpOnly Cookies:** Migrated from localStorage to secure cookies
- **F5 Session Persistence:** Sessions maintained after page refresh  
- **Robust Logout:** Complete cookie cleanup + automatic redirection
- **Loading States:** Visual feedback during login/logout operations
- **Simplified State:** Clean AuthContext without race conditions

**✅ Product Interface:**
- **Simplified Product Interface:** Removed confusing status displays
- **Cleaner Tables:** Focus on essential product information
- **Better Search Experience:** Case-insensitive search works seamlessly
- **Consistent Forms:** Streamlined product creation/editing without status complexity

### Component Architecture

**✅ shadcn/ui Components (Implemented):**
- Located in `src/components/ui/` - All necessary UI components installed
- Installed components: form, input, button, card, label, sonner (toast)
- Component aliases configured in `components.json`
- Utility function available at `@/lib/utils` for className merging

**✅ Feature Components (Implemented):**
- `LoginForm.tsx` - Complete login form with validation
- `DashboardLayout.tsx` - Professional sidebar layout
- `ProtectedRoute.tsx` - Route protection component
- All components follow established patterns and theming

## Configuration Details

**Vite Configuration (`vite.config.ts`):**
- Path alias `@` configured to point to `src/`
- @tailwindcss/vite plugin integrated
- React plugin enabled

**shadcn/ui Configuration (`components.json`):**
- Style: "new-york" 
- Base color: "slate"
- CSS variables enabled
- Icon library: "lucide"
- Component aliases configured for easy imports

**Package Management:**
- Built on React 19 and TypeScript ~5.8.3
- Uses Tailwind CSS v4 with class-variance-authority and tailwind-merge
- ESLint v9 with TypeScript support and React-specific rules

## Development Guidelines

**File Naming:**
- Components: PascalCase (`ProductList.tsx`)
- Files/Folders: kebab-case (`product-list.tsx`, `user-profile/`)
- Hooks: camelCase with "use" prefix (`useProducts`)
- Types: PascalCase (`Product`, `ApiResponse`)
- Constants: UPPER_SNAKE_CASE (`API_BASE_URL`)

**✅ State Management (Implemented):**
- TanStack Query for server state management with caching
- React Hook Form for form state and validation
- AuthContext for global authentication state
- Local component state where appropriate

**Styling:**
- Tailwind CSS v4 for styling
- shadcn/ui components for consistent UI
- CSS variables for theming support
- `cn()` utility function in `@/lib/utils` for conditional classes

## ✅ Authentication System (Fully Implemented)

The authentication system is complete and production-ready:

**🔐 Features:**
- **JWT Authentication**: httpOnly cookies with automatic management
- **Secure Token Storage**: Cookies httpOnly (not accessible via JavaScript)
- **Session Persistence**: F5/refresh maintains authenticated state
- **Route Protection**: Automatic redirects based on auth state with loading awareness
- **API Integration**: Axios with `withCredentials: true` for automatic cookie handling
- **Form Validation**: Real-time validation with Zod schemas
- **Loading States**: Professional loading indicators throughout auth flow
- **Robust Logout**: Complete cleanup with automatic redirection
- **Error Handling**: User-friendly error messages and notifications

**🚀 Routing Structure:**
- `/` - Automatic redirect to login or dashboard
- `/login` - Login form (redirects if authenticated)
- `/dashboard` - Protected dashboard (redirects if not authenticated)

**⚙️ Technical Implementation:**
- **API Client**: Axios with `withCredentials: true` for automatic cookie handling
- **Context Management**: AuthContext with simplified state calculation
- **Query Management**: TanStack Query for `/auth/me` with 5min cache
- **State Logic**: `isAuthenticated = !isLoading && !error && !!userData?.user`
- **Route Guards**: `beforeLoad` awaits loading state before redirecting
- **Form Handling**: React Hook Form with Zod validation
- **TypeScript**: Full type safety with proper imports

**🎨 UI/UX Features:**
- **Responsive Design**: Mobile-first responsive layout
- **Dark Theme**: Consistent shadcn/ui theming
- **Professional Layout**: Dashboard with sidebar navigation
- **Toast Notifications**: Success/error feedback with Sonner
- **Loading States**: Skeleton loading and spinners

## 🔄 Next Implementation Phases

The foundation is complete. Next features to implement:

1. **Products Module:**
   - Product CRUD operations
   - Image upload and management
   - Price management interface
   - Category organization

2. **User Management:**
   - User roles and permissions
   - User profile management
   - Administrative functions

3. **Advanced Features:**
   - Order management system
   - Financial reporting dashboard
   - Analytics and insights