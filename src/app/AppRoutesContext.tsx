import { createContext, ReactNode } from 'react';

// App provides its <AppRoutes /> here so a feature (the Assistant's navigator panel) can render the app's
// pages without importing the entry file.
export const AppRoutesContext = createContext<ReactNode>(null);
