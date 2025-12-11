import React, { useEffect, useState } from 'react';
import DataField from '../../widgets/DataField/DataField';
import Explorer from '../../widgets/Explorer/Explorer';
import ToolBar from '../../widgets/ToolBar/ToolBar';
import AIChat from '../../widgets/AIChat/AIChat';
import "./TransformationModulePage.scss";
import TabsFolder from '../../widgets/TabsFolder/TabsFolder';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addFile, setCurrentProject } from '../../shared/redux/slices/TabProjectSlice';

const TransformationModulePage = () => {
  const [isOpenAIChat, setIsOpenAIChat] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Добавьте состояние загрузки
  const { projectId } = useParams();
  const dispatch = useDispatch();

  useEffect(() => {
    let isMounted = true; // Флаг для избежания состояния гонки

    const fetchProjectData = async () => {
      console.log(projectId);
      setIsLoading(true);

      try {
        const body = {
          projectId: projectId
        };

        const response = await fetch(`/get_project_by_id`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });

        if (!response.ok) {
          throw new Error('Network response was not ok');
        }

        const result = await response.json();
        console.log(result);

        if (isMounted) {
          dispatch(addFile({
            file: {
              name: result.name,
              projectId: result.id,
              type: 'project',
              isOpen: true
            }
          }));

          dispatch(setCurrentProject({ projectId: projectId }));
        }
      } catch (error) {
        console.error('Error fetching project:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchProjectData();

    // Функция очистки
    return () => {
      isMounted = false;
    };
  }, [projectId, dispatch]); // Добавьте зависимости

  return (
    <div className='transformation-module-page'>
      <div className='transformation-module-page__top-bar'>
        <TabsFolder></TabsFolder>
        <ToolBar isOpenAIChat={isOpenAIChat} setIsOpenAIChat={setIsOpenAIChat}/>
      </div>
      <div className='transformation-module-page__editable'>
        <Explorer></Explorer>
        <DataField></DataField>
        {isOpenAIChat && (<AIChat></AIChat>)}
      </div>
    </div>
  );
};

export default TransformationModulePage;
