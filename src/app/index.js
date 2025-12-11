import * as React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { Provider } from 'react-redux';
import store from '../shared/redux/store/ConfigureStore';
// import ThemeProvider from './ThemeProvider';
import { ThemeProviderContext, ThemeProvider } from '@sberbusiness/triplex-next';
import '@tot/ui-kit/global.css';
import '@sberbusiness/triplex-next/styles/triplex-next.css'; // если используете Triplex компоненты
import '@sberbusiness/icons-next/styles/icons.css'; 


// const root = document.getElementById('root');

// ReactDOM.render(<App />, document.getElementById('root'));

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
    <Provider store={store}>
        <App/>
    </Provider>
);


