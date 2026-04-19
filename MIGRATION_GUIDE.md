# Next.js App Router Migration Guide

## Overview
This document outlines the migration of 14+ React Router-based pages from a Vite+React application to a Next.js App Router structure.

## Page Routes Mapping

### Core Application Pages
| Route | Component | Original Path | New Path | Status |
|-------|-----------|---------------|----------|--------|
| `/` | (redirect) | N/A | `src/app/page.tsx` | ✅ Created |
| `/prompts` | HistoryPage | `pages/HistoryPage.tsx` | `src/app/prompts/page.tsx` | ⏳ Needs component copy |
| `/prompts/new` | CreatePromptPage | `pages/CreatePromptPage.tsx` | `src/app/prompts/new/page.tsx` | ⏳ Needs component copy |
| `/prompts/gallery` | PromptGalleryPage | `pages/PromptGalleryPage.tsx` | `src/app/prompts/gallery/page.tsx` | ⏳ Needs component copy |
| `/prompts/:id` | PromptDetailPage | `pages/PromptDetailPage.tsx` | `src/app/prompts/[id]/page.tsx` | ⏳ Needs component copy |
| `/templates` | TemplatesPage | `pages/TemplatesPage.tsx` | `src/app/templates/page.tsx` | ⏳ Needs component copy |
| `/builder` | BuilderPage | `pages/BuilderPage.tsx` | `src/app/builder/page.tsx` | ⏳ Needs component copy |
| `/categories` | CategoriesPage | `pages/CategoriesPage.tsx` | `src/app/categories/page.tsx` | ⏳ Needs component copy |
| `/categories/:id` | CategoryEditPage | `pages/CategoryEditPage.tsx` | `src/app/categories/[id]/page.tsx` | ⏳ Needs component copy |
| `/settings` | SettingsPage | `pages/SettingsPage.tsx` | `src/app/settings/page.tsx` | ⏳ Needs component copy |
| `/users` | UsersAdminPage | `pages/UsersAdminPage.tsx` | `src/app/users/page.tsx` | ⏳ Needs component copy |
| `/users/:id` | UsersAdminPage | `pages/UsersAdminPage.tsx` | `src/app/users/[id]/page.tsx` | ⏳ Needs component copy |
| `/help` | HelpPage | `pages/HelpPage.tsx` | `src/app/help/page.tsx` | ⏳ Needs component copy |
| `/workspace` | (redirect) | N/A | N/A | ✅ Handled by /prompts/new |

### Additional Pages
- OutputInstructionsPage (admin page - TBD routing)
- AppLayout (moved to AppLayoutWrapper in `src/components/layout/`)
- AppSidebar (moved to `src/components/layout/`)
- UserAccountMenu (moved to `src/components/layout/`)

## Architecture Changes

### 1. React Router → Next.js Navigation
**Before (React Router):**
```tsx
import { useNavigate, useParams } from "react-router-dom";

const navigate = useNavigate();
navigate("/prompts");

const { id } = useParams<{ id: string }>();
```

**After (Next.js):**
```tsx
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";

const router = useRouter();
router.push("/prompts");

const { id } = useParams<{ id: string }>();  // Same API
```

### 2. Layout Structure
**Before:** React Router with `<Outlet />` in AppLayout
**After:** 
- Root layout in `src/app/layout.tsx` (server component with SessionProvider)
- AppLayoutWrapper client component wrapping children
- Dynamic sidebar state using localStorage (same pattern)
- Mobile drawer navigation integrated

### 3. Store & State Management
**Before:** Zustand store via `usePromptBuilder()` hook
**After:** Same Zustand store, but needs to be wrapped with `'use client'` where used

The store file at `src/stores/promptBuilderStore.ts` remains minimal. Components using it need `'use client'` directive.

### 4. Import Paths
**Before:** `@/lib/...`, `@/components/ui/...`, `@/api/...`, `@/types`
**After:** Same path aliases work in Next.js, but ensure:
- Update imports for layout components: `@/components/layout/AppLayoutWrapper`
- Page components import from: `@/pages/HistoryPage` (new pages directory)
- API routes still at: `@/api/wp` (the wpApi client)

## Implementation Steps

### Step 1: Copy Page Components
Copy all 14 page files from original source:
```
/Users/orelhassid/Studio/pluginsapp/wp-content/plugins/artificialgate/assets/prompt-builder/src/pages/*.tsx
→
/Users/orelhassid/Local Projects/barak-or/artificalgate-plugin-next-converted/src/pages/
```

### Step 2: Add 'use client' Directive
Since all pages are interactive (hooks, state, etc.), add at top of each:
```tsx
"use client";
```

### Step 3: Update Navigation Imports
Replace:
```tsx
import { useNavigate, useParams } from "react-router-dom";
```

With:
```tsx
import { useRouter, useParams } from "next/navigation";
```

Then update usage:
```tsx
// Before
const navigate = useNavigate();
navigate("/prompts");

// After
const router = useRouter();
router.push("/prompts");
```

### Step 4: Handle <Navigate> Components
React Router's `<Navigate>` doesn't exist in Next.js. Replace with:
```tsx
import { redirect } from "next/navigation";

// In component
if (!condition) {
  redirect("/fallback-route");
}
```

Or at top-level page:
```tsx
// In page.tsx
import { redirect } from "next/navigation";
export default function Page() {
  redirect("/other");
}
```

### Step 5: Remove `<Routes>` and `<Route>`
These are React Router-specific. Page routing is now file-system based.

### Step 6: API Integration
- wpApi functions remain the same
- Keep `@/api/wp` import paths
- No changes needed to API client logic

### Step 7: Component Props
`useParams()` in Next.js works identically:
```tsx
const { id } = useParams<{ id: string }>();
const categoryId = Number(id);
```

## Key Files Created

### Layout Components
- `src/components/layout/AppLayoutWrapper.tsx` - Main layout wrapper
- `src/components/layout/AppSidebar.tsx` - Desktop sidebar
- `src/components/layout/AppHeader.tsx` - Mobile header
- `src/components/layout/UserAccountMenu.tsx` - User menu

### Page Routes
All created with structure: `src/app/[route]/page.tsx`

### Root Files
- `src/app/layout.tsx` - Root server layout with SessionProvider
- `src/app/page.tsx` - Home redirect

## Migration Checklist

### Per-Page Tasks
- [ ] Copy HistoryPage.tsx
- [ ] Copy CreatePromptPage.tsx
- [ ] Copy PromptGalleryPage.tsx
- [ ] Copy PromptDetailPage.tsx
- [ ] Copy TemplatesPage.tsx
- [ ] Copy BuilderPage.tsx
- [ ] Copy CategoriesPage.tsx
- [ ] Copy CategoryEditPage.tsx
- [ ] Copy SettingsPage.tsx
- [ ] Copy UsersAdminPage.tsx
- [ ] Copy HelpPage.tsx
- [ ] Copy OutputInstructionsPage.tsx (if needed)

### Per-Page Modifications
Each page needs:
1. `"use client"` at top
2. Replace `useNavigate` → `useRouter` + `useRouter().push()`
3. Replace `<Navigate>` → `redirect()` or conditional redirect
4. Keep `useParams`, `useLocation` calls (compatible)
5. Test navigation and state management

## Known Differences

### useLocation()
`useLocation()` in React Router returns pathname, search, hash, state, key.
**Next.js equivalent:**
```tsx
import { usePathname, useSearchParams } from "next/navigation";
const pathname = usePathname();
const searchParams = useSearchParams();
```

### useNavigate() options
```tsx
// React Router
navigate("/path", { state: { key: value }, replace: true });

// Next.js
router.push("/path");  // useRouter doesn't support state in same way
// Use URL search params or next/navigation global state patterns
```

## Testing Strategy

1. **Navigation**: Click all sidebar links, verify routes work
2. **Dynamic routes**: Check `/prompts/123`, `/categories/456` parameter passing
3. **State persistence**: Verify sidebar collapse state localStorage works
4. **Forms**: Create/update/delete operations should work same as before
5. **Mobile**: Test drawer navigation on small screens
6. **Redirects**: `/` → `/prompts`, `/workspace` → `/prompts/new`

## Performance Optimizations Available (Post-Migration)

Once migration is complete, consider:
1. Converting heavy parent layouts to Server Components
2. Using `<Suspense>` for data-fetching routes
3. Image optimization with `next/image`
4. Code-splitting per route (automatic)
5. API route handlers instead of external API calls

## References

- Next.js App Router: https://nextjs.org/docs/app
- Dynamic Routes: https://nextjs.org/docs/app/building-your-application/routing/dynamic-routes
- useRouter: https://nextjs.org/docs/app/api-reference/functions/use-router
- useParams: https://nextjs.org/docs/app/api-reference/functions/use-params
