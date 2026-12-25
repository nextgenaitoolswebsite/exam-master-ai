Fixed 2 TypeScript compile-time errors in src/pages/Results.tsx:

1. TS1005: Fixed ternary operator syntax - ensured proper closing parenthesis for `{filteredSheets.length === 0 ? ... : ...}`
2. TS1381: Fixed JSX fragment closing - moved `)` to after `}` to properly close `<>...</>` fragment and ternary operator
3. Removed duplicate `filteredSheets.map` line
4. Removed `mr-2` class from Download button

The app should now compile and render correctly.