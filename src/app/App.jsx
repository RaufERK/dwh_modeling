import React, { useRef, useState } from 'react';
import { BrowserRouter, HashRouter, Route, Routes } from 'react-router-dom';
import Main from './Main';
import HistoryPage from '../pages/HistoryPage/HistoryPage';
import HomePage from '../pages/HomePage/HomePagee';
import '../shared/fonts/fonts.css';
import TransformationModulePage from '../pages/TransformationModule/TransformationModulePage';
import { ThemeProvider } from '@sberbusiness/triplex-next';
import { Layout } from '@tot/ui-kit';
import '@tot/ui-kit/global.css';
import '@sberbusiness/triplex-next/styles/triplex-next.css';
import '@sberbusiness/icons-next/styles/icons.css'; 

// Временно убираем ThemeProvider
const App = () => {

  const ref = useRef(null)
  const [isDark, setIsDark] = useState(false)

  const API_BASE = 'https://ladoga.sberanalytics.ru/idp/single-menu-data/'

  return (
    <Layout
      menuProps={{
        baseUrl: API_BASE,
        menuId: '-AbmIX5KCdzPhUG-dRV1F',
        activeAppId: 'sc',
        systemTitle: 'Центр установок',
      }}
    >
    <ThemeProvider scopeRef={ref} theme={isDark ? 'dark' : 'light'}>
      <div ref={ref}>
        <div onClick={() => setIsDark(!isDark)} style={{ position: 'absolute', top: '0px', left: '0px', zIndex: 4000 }}>theme</div>
        <HashRouter>
          <Routes>
            <Route path="" element={<Main/>}>
              <Route path="project/:projectId" element={<TransformationModulePage/>}></Route>
              <Route path="modeling-history/:projectId" element={<HistoryPage/>}></Route>
              <Route path="" element={<HomePage/>}></Route>
            </Route>
          </Routes>
        </HashRouter>
      </div>
    </ThemeProvider>
    </Layout>
  );
};

export default App;