# Employee Management Dashboard

React + Redux Toolkit app that shows employees from the DummyJSON users API, refreshes the list every minute and has a form to add a new employee.

Built with React 19, Vite, Redux Toolkit (thunks via `createAsyncThunk`), React Router, Axios and plain CSS. The table is a small custom component, no UI library. Tests use Vitest and React Testing Library.

## Setup

You need Node 20+.

```bash
npm install
npm run dev
```

Then open http://localhost:5173 (it redirects to `/employees`).

Other scripts:

```bash
npm test          # unit tests
npm run build     # production build
npm run preview   # serve the build
```

## Routes

- `/employees` - employee list (polling only runs on this page)
- `/employees/add` - add employee form

Anything else redirects to `/employees`.

## Folder structure

```
src/
  app/store.js
  features/employees/   employeeSlice.js, employeeThunks.js
  services/             api.js (axios instance), employeeService.js
  hooks/                usePolling, useDataTable, useDebounce
  components/           DataTable, SearchBar, Pagination, Loader, FormField, Notification, ConfirmDialog
  pages/                EmployeeList.jsx, AddEmployee.jsx
  utils/                table helpers, form validation, constants
  App.jsx
  index.jsx
```

It follows the suggested structure. The only difference is `index.jsx` instead of `index.js`, because Vite needs the `.jsx` extension for files that contain JSX.

## Redux store

There is a single `employees` slice:

```js
{
  items: [],              // employees from GET /users
  added: [],              // employees added through the form
  status: 'idle',         // GET status: idle / loading / succeeded / failed
  error: null,
  lastRefreshed: null,
  currentRequestId: null, // used to ignore stale GET responses
  addStatus: 'idle',      // POST status
  addError: null,
}
```

Thunks are in `employeeThunks.js`:

- `fetchEmployees` calls `GET /users?limit=0&select=...`, so all 208 users come back in one call with just the fields the table needs. It passes the thunk's abort `signal` to axios.
- `createEmployee` calls `POST /users/add`. Its `condition` option stops a second dispatch while a request is still pending, so double clicking Submit doesn't post twice.

Added employees are kept in `added` and not mixed into `items`. Polling overwrites `items` every minute, and DummyJSON doesn't actually save anything, so a new employee would disappear on the next refresh if it lived in `items`. `selectAllEmployees` returns `[...added, ...items]` for the table. DummyJSON also returns `id: 209` for every POST, so the reducer assigns the next free id itself to keep row keys unique.

### Why search/filter/sort/pagination are not in Redux

I kept these in a custom hook (`useDataTable`) instead of the store:

- Only the list page uses them, so there's no need to share them.
- The full dataset is already in Redux and is small, so filtering on the client inside a `useMemo` is cheap.
- Rows are derived from whatever is in the store. When a poll brings new data, the same search, filters, sort and page are applied again. If the new data has fewer pages, the page number is clamped.

If filtering moved to the server I would put this state in Redux or the URL, because it would then be part of the API request.

## Polling

The logic is in `hooks/usePolling.js`, and only `EmployeeList` uses it:

```js
const loadEmployees = useCallback(() => dispatch(fetchEmployees()), [dispatch])
usePolling(loadEmployees, POLL_INTERVAL) // 60s
```

- It fetches once on mount, then starts a single `setInterval`.
- The callback is kept in a ref and the effect only depends on `interval`, so re-renders never create another interval.
- If the previous request is still pending when the next tick fires, that tick is skipped, so GET calls never overlap.
- On unmount (for example, going to the add page) the interval is cleared and the pending thunk is aborted, so no calls are made from other pages.
- The reducer only accepts a response whose `requestId` matches `currentRequestId`. That protects against race conditions, and against StrictMode mounting the component twice in dev.
- Every successful response updates `items` and `lastRefreshed`. The time is shown under the page title.

If a background refresh fails, the old data stays on screen with a warning banner. The full error box with a "Try again" button only shows when nothing has loaded yet.

## Add employee form

- Fields: first name, last name, email, age, gender (Male/Female/Other), phone and department (dropdown).
- Validation runs on submit and shows a message under each invalid field. A field's error clears when you edit it. Age has to be a whole number from 18 to 100, and an email that is already in the list is rejected.
- The submit button is disabled and shows "Saving..." while the request runs.
- On success you get a toast, the form resets and the new employee shows at the top of the list without a reload. On failure the API error is shown in a toast.
- Reset asks for confirmation first.

## Bonus items

- Debounced search (300ms)
- Axios response interceptor that turns errors into readable messages
- Request cancellation when leaving the list page
- Race condition handling using `requestId`
- Custom hooks: `usePolling`, `useDataTable`, `useDebounce`
- Tests for the slice, thunks, polling hook, table utils, validation and DataTable
- Confirm dialog before resetting the form
- Responsive layout: the table scrolls sideways on small screens and the form becomes a single column
- Duplicate submissions are blocked by the thunk condition and by the duplicate email check

## Handling 100,000+ records

Loading everything at once wouldn't work at that size. What I would change:

- Use server-side pagination (`?limit=20&skip=40`, or cursor based) and show the `total` count from the API.
- Send search, filters and sort as query params and let the backend handle them with proper indexes. Table state would move into Redux or the URL, so a filtered view can be shared or bookmarked.
- Keep the debounce on search and cancel the previous request when the query changes. The `requestId` check already makes sure only the latest response is used.
- Cache pages by query (RTK Query would fit well), so going back to a page doesn't refetch it.
- Poll only the current page, or better, fetch only records changed since `lastRefreshed`, or use websockets. Also pause polling when the tab is hidden.
- With 20-100 rows per page rendering is fine. For infinite scroll I would add virtualization (for example `react-window`).

## Screenshots

Employee list

![Employee list](screenshots/employee-list.png)

Add employee

![Add employee](screenshots/add-employee.png)
