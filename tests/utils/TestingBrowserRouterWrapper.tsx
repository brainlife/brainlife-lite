import React from 'react';
import { PropsWithChildren } from 'react';
import { BrowserRouter } from 'react-router-dom';

function TestingBrowserRouterWrapper({ children }: PropsWithChildren) {
    return <BrowserRouter>{children}</BrowserRouter>;
}

export default TestingBrowserRouterWrapper;
