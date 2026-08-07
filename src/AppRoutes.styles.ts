// Container-query keys ('@md' etc.): margins respond to the nearest ancestor with
// containerType: 'inline-size' — the main content Box in App.tsx, or the Assistant's
// NavigatorPanel when pages render inside the side panel.
const AppRoutesStyles = {
    margin: {
        '@': '0 2rem',
        '@md': '0 4rem',
        '@lg': '0 5rem',
        '@xl': '0 6rem',
    },
};

export default AppRoutesStyles;
