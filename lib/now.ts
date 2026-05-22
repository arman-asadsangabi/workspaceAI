// Encapsulates Date.now() to keep React 19's react-hooks/purity rule happy.
// Render functions never call Date.now directly; effects/handlers call now().
export const now = () => Date.now();
