import React, { useEffect, useState } from 'react';
import { ReactComponent as TrashIcon } from '../../shared/icons/trash_icon.svg';
import emptyPreview from '../../shared/images/empty-preview.png';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { setCurrentProject } from '../../shared/redux/slices/TabProjectSlice';
import { addFile } from '../../shared/redux/slices/TabProjectSlice';
import './Project.scss';

const Project = ({ project, projectImages, onDeleteProject, timeAgo }) => {

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const searchString = useSelector((state) => state.projectSearch.searchString);
  const [imageSrc, setImageSrc] = useState(emptyPreview);

  useEffect(() => {
    loadProjectImage();
  }, [project.id]); // Перезагружаем при изменении project.id

  const loadProjectImage = async () => {
    try {
      const response = await fetch(`/get_project_image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: project.id
        })
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      if (data.base64Image && data.base64Image !== 'null') {
        const src = base64ToSrc(data.base64Image);
        setImageSrc(src);
      } else {
        setImageSrc(emptyPreview);
      }
    } catch (error) {
      console.error('Error loading project image:', error);
      setImageSrc(emptyPreview);
    }
  };

  function base64ToSrc(base64String, mimeType = 'image/png') {
    if (!base64String || base64String === 'null') {
        return emptyPreview;
    }
    
    if (base64String.startsWith('data:')) {
        return base64String;
    }
    
    return `data:${mimeType};base64,${base64String}`;
  }

  const handleProjectClick = async () => {
    // await dispatch(setCurrentProject({ projectId: project.id }));
    await dispatch(addFile({
      file: {
        name: project.name,
        projectId: project.id,
        type: 'project',
        isOpen: true
      }
    }));
    navigate('/project/' + project.id);
  };

  async function deleteProject(projectId) {
    await fetch(`/delete_project`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        projectId: projectId
      })
    });
    // Вызываем функцию из props для обновления списка проектов
    if (onDeleteProject) {
      onDeleteProject();
    }
  }

  function timeAgo(dateString) {

    const targetDate = new Date(dateString).getTime();
    const currentDate = new Date().getTime();
    const milliseconds = currentDate - targetDate;

    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) {
        return `Изменён ${days} ${getDaysDeclension(days)} назад`;
    } else if (hours > 0) {
        return `Изменён ${hours} ${getHoursDeclension(hours)} назад`;
    } else if (minutes > 0) {
        return `Изменён ${minutes} ${getMinutesDeclension(minutes)} назад`;
    } else {
        return 'Только что изменён';
    }
  }

  function getDaysDeclension(days) {
    if (days % 10 === 1 && days % 100 !== 11) {
        return 'день';
    } else if (days % 10 >= 2 && days % 10 <= 4 && (days % 100 < 10 || days % 100 >= 20)) {
        return 'дня';
    } else {
        return 'дней';
    }
  }

  function getHoursDeclension(hours) {
    if (hours % 10 === 1 && hours % 100 !== 11) {
        return 'час';
    } else if (hours % 10 >= 2 && hours % 10 <= 4 && (hours % 100 < 10 || hours % 100 >= 20)) {
        return 'часа';
    } else {
        return 'часов';
    }
  }

  function getMinutesDeclension(minutes) {
    if (minutes % 10 === 1 && minutes % 100 !== 11) {
        return 'минуту';
    } else if (minutes % 10 >= 2 && minutes % 10 <= 4 && (minutes % 100 < 10 || minutes % 100 >= 20)) {
        return 'минуты';
    } else {
        return 'минут';
    }
  }

  return (
    <>
    {project.name.includes(searchString) && (
    <div className='home-page__project' onClick={handleProjectClick}>
      <img 
        className='home-page__project-image' 
        src={imageSrc} // Используем состояние вместо функции
        alt={project.name}
        loading="lazy"
        onError={(e) => {
          // Fallback если изображение не загрузилось
          e.target.src = emptyPreview;
        }}
      />
      <div className='home-page__project-bottom-content'>
        <div>
          <HighlightText text={project.name} highlight={searchString}/>
          {/* <p className='home-page__project-title'>{project.name}</p> */}
          <p className='home-page__project-time'>Владелец: {project.author ? project.author : 'admin'}</p>
          <p className='home-page__project-time'>{timeAgo(project.update_time)}</p>
        </div>
        <div className='home-page__trash-button base_icon'>
          <TrashIcon 
            // className='home-page__trash-button' 
            onClick={(e) => {
              e.stopPropagation(); // Предотвращаем всплытие события
              deleteProject(project.id);
            }}
          />
        </div>
      </div>
    </div>
    )}
    </>
  );
};

const HighlightText = ({ text, highlight }) => {
    if (!highlight || !text) {
        return <span className='highlight-text__project-title'>{text}</span>;
    }
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));

    return (
        <span>
            {parts.map((part, index) => 
                part.toLowerCase() === highlight.toLowerCase() ? (
                    <span className='highlight-text__highlited-title' key={index}>{part}</span>
                ) : (
                    <span className='highlight-text__project-title'>{part}</span>
                )
            )}
        </span>
    );

};

export default Project;


