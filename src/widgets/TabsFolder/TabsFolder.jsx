import React, { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { ReactComponent as CrossIcon } from "../../shared/icons/cross_icon.svg";
import { ReactComponent as PlusIcon } from "../../shared/icons/plus_icon.svg";
import { ReactComponent as HomeIcon } from "../../shared/icons/home_icon.svg";
import { deleteFile, setCurrentProject } from '../../shared/redux/slices/TabProjectSlice';
import { useNavigate } from 'react-router-dom';
import { EditStrokeSrvIcon16, InfoStrokeStsIcon20 } from '@sberbusiness/icons-next';

import "./TabsFolder.scss"
import { useReactFlow } from '@xyflow/react';


export default function TabsFolder() {

    const dispatch = useDispatch();
    const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);
    const files = useSelector((state) => state.tabproject.files);
    const navigate = useNavigate();
    const { setEdges, setNodes } = useReactFlow();


    useEffect(() => {
    
        const body = {
          project_id: currentProjectId
        }
    
        fetch('/active_revision', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body)
        })
          .then((response) => {
            if (!response.ok) {
              throw new Error('Network response was not ok ' + response.statusText);
            }
            return response.json();
          })
          .then(async(data) => {
            await setNodes([]);
            await setEdges([]);
            setNodes(data.flow.nodes);
            setEdges(data.flow.edges);
          })
          .catch((error) => {
            console.error('Error:', error);
          });
      }, [currentProjectId]);

    // const [tabs, setTabs] = useState(filesData)

    return(
        <div className='tabsfolder'>
            <>
            <div className='tabsfolder__list'>
                <div className='tabsfolder__home-icon-container'>
                    <div className='tabsfolder__home-icon base_icon' onClick={() => {navigate('/'); dispatch(setCurrentProject({projectId: 'home'}))}}><HomeIcon/></div>
                    {currentProjectId == 'home' && (
                        <div className='tabsfolder__active-home-line'></div>
                    )}
                </div>
                {files.map((file, index) => (
                    <div className={file.projectId == currentProjectId ? 'tabsfolder__item--open' : 'tabsfolder__item'} onClick={async() => {await dispatch(setCurrentProject({projectId: file.projectId})); navigate('/project/' + file.projectId);}}>
                        <p className='tabsfolder__tab-text'>{file.name}</p>
                        <div class='base_icon'>
                          <CrossIcon className='tabsfolder__cross-icon' onClick={ (event) => { dispatch(deleteFile({file: file})); event.stopPropagation(); } }></CrossIcon>
                        </div>
                        {file.projectId == currentProjectId && (
                            <div className='tabsfolder__item-open-indicator'></div>
                        )}
    
                    </div>
                ))}
                {/* <PlusIcon className='tabsfolder__new-project-button'></PlusIcon> */}
            </div>
            </>
        </div>
    );
}