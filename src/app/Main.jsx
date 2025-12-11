import React from 'react';
import { Outlet } from 'react-router-dom';
import NavigationBarForTest from '../features/NavigationBarForTest/NavigationBarForTest';
import './Main.scss';
import Header from '../features/Header/Header';
import DataField from '../widgets/DataField/DataField';
import ToolBar from '../widgets/ToolBar/ToolBar';
import { ReactFlowProvider } from '@xyflow/react';
import { Layout } from '@tot/ui-kit';


const Main = () => {
  return (
    <div className='main'>
        {/* <NavigationBarForTest/> */}
        <ReactFlowProvider>
        <div className='main__container'>
          {/* <Header></Header> */}
          <div className='main__flow-container'>
            {/* <ToolBar></ToolBar> */}
            {/* <DataField></DataField> */}
            <Outlet/>
          </div>
        </div>
        </ReactFlowProvider>
    </div>
  );
};

export default Main;