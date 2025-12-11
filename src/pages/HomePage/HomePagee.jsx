import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { ReactComponent as CrossIcon} from "../../shared/icons/cross_icon.svg";
import "./HomePage.scss";
import { useNavigate } from "react-router-dom";
import HistoryItem from '../../widgets/History/ui/HistoryItem/HistoryItem';
import InputText from '../../entities/InputText/InputText';
import BorderButton from '../../entities/BorderButton/BorderButton';
import { ReactComponent as BluePlusIcon } from '../../shared/icons/blue_plus_icon.svg';
import AddProjectPopup from '../../features/AddProjectPopup/AddProjectPopup';
import TabsFolder from '../../widgets/TabsFolder/TabsFolder';
import { useDispatch } from 'react-redux';
import Project from '../../features/Project/Project';
import { updateProjectSearchString } from '../../shared/redux/slices/ProjectSearchSlice';
import { Button, TextField, EFormFieldSize, TabsExtended, SelectField } from '@sberbusiness/triplex-next';
import SwitchIcon from '../../entities/SwitchIcon/SwitchIcon';
import ProjectListItem from '../../features/ProjectListItem/ProjectListItem';
import { HomeFilledNavIcon24, InfoStrokeStsIcon20 } from '@sberbusiness/icons-next';

const HomePage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch();
  const [projects, setProjects] = useState([])
  const [projectImages, setProjectImages] = useState({})
  const [isOpenCreateProjectPopup, setIsOpenCreateProjectPopup] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [typeItems, setTypeItems] = useState('blocks');
  const [sortType, setSortType] = useState('по дате обновления');

  const sortTypes = [
    {
        value: 'по названию',
        label: 'по названию'
    },
    {
        value: 'по автору',
        label: 'по автору'
    },
    {
        value: 'по дате обновления',
        label: 'по дате обновления'
    }
  ]

  useEffect(() => {
    getProjects()
  }, [])

  function getProjects() {
    setIsLoading(true);
    fetch(`/get_projects`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
      },
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok ' + response.statusText);
        }
        return response.json();
    })
    .then(data => {
        setProjects(data);
        setIsLoading(false);
    })
    .catch(error => {
        console.error('Error:', error);
        setIsLoading(false);
    });
  }

  async function createProject(name) {
    await fetch(`/add_project`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: name,
        path: '/'
      })
    })
    getProjects()
  }

  // Функция сортировки проектов с учетом структуры данных с бэкенда
  const sortProjects = useCallback((projectsList, sortBy) => {
    if (!projectsList || projectsList.length === 0) return projectsList;
    
    const sortedProjects = [...projectsList];
    
    switch(sortBy) {
      case 'по названию':
        return sortedProjects.sort((a, b) => {
          const nameA = a.name ? a.name.toLowerCase() : '';
          const nameB = b.name ? b.name.toLowerCase() : '';
          return nameA.localeCompare(nameB, 'ru');
        });
        
      case 'по автору':
        return sortedProjects.sort((a, b) => {
          // author содержит email вида "current_user.email" или реальный email
          const authorA = a.author ? a.author.toLowerCase() : '';
          const authorB = b.author ? b.author.toLowerCase() : '';
          
          // Если в author есть email, можно извлечь имя пользователя из email
          const getAuthorName = (author) => {
            if (author.includes('@')) {
              return author.split('@')[0];
            }
            return author;
          };
          
          return getAuthorName(authorA).localeCompare(getAuthorName(authorB), 'ru');
        });
        
      case 'по дате обновления':
        return sortedProjects.sort((a, b) => {
          // Используем поле update_time из данных с бэкенда
          const dateA = a.update_time ? new Date(a.update_time).getTime() : 0;
          const dateB = b.update_time ? new Date(b.update_time).getTime() : 0;
          
          // Для сортировки по дате обновления обычно показываем свежие проекты первыми
          return dateB - dateA; // По убыванию (самые новые сверху)
        });
        
      default:
        return sortedProjects;
    }
  }, []);

  // Мемоизированный список отсортированных проектов
  const sortedProjects = useMemo(() => {
    return sortProjects(projects, sortType);
  }, [projects, sortType, sortProjects]);

  return (
    <div className='home-page'>
      <TabsFolder />
      <div className='home-page__main-content'>
        {isOpenCreateProjectPopup && (
          <AddProjectPopup 
            closePopup={() => setIsOpenCreateProjectPopup(false)} 
            createProject={createProject}
          />
        )}
        <div className='home-page__right-content'>
          <div className='home-page__header'>
            <p className='home-page__header-title'>Проекты</p>
            <div className='home-page__header-buttons'>
              <Button
                onClick={() => setIsOpenCreateProjectPopup(true)}
                size="sm"
                theme="general">
                Создать проект
              </Button>
            </div>
          </div>
          <div className='home-page__scroll-content'>
            <div className='home-page__search-tools'>
              <div className='home-page__left-info-content-input'>
                <TextField size={EFormFieldSize.SM} inputProps={{
                  onChange: (e) => {dispatch(updateProjectSearchString(e.target.value))},
                  placeholder: "Введите текст..."
                }} label="Поиск по проектам" />
              </div>
              <div className='home-page__search-tools-container'>
                <SelectField
                  size='sm'
                  options={sortTypes}
                  onChange={(event) => {setSortType(event.value)}}
                  targetProps={{
                    label: sortType
                  }}
                />
                <SwitchIcon
                  activeView={typeItems}
                  onViewChange={() => {setTypeItems(typeItems === 'blocks' ? 'list' : 'blocks')}}
                />
              </div>
            </div>
            
            {isLoading ? (
              <p className='home-page__loading'>Загрузка проектов...</p>
            ) : sortedProjects.length === 0 ? (
              <div className='home-page__empty-list-info'>
                <p className='home-page__empty-list-text'>Нет созданных проектов</p>
                <Button
                  onClick={() => setIsOpenCreateProjectPopup(true)}
                  size="md"
                  theme="general">
                  Создать проект
                </Button>
              </div>
            ) : typeItems === 'blocks' ? (
              <div className='home-page__project-block-list'>
                {sortedProjects.map((project) => (
                  <Project
                    key={project.id}
                    project={project}
                    projectImages={projectImages}
                  />
                ))}
              </div>
            ) : (
              <div className='home-page__project-list'>
                <div className='home-page__project-list-header'>
                  <div className='home-page__project-list-header-item'>Название</div>
                  <div className='home-page__project-list-header-item'>Автор</div>
                  <div className='home-page__project-list-header-item'>Обновлено</div>
                </div>
                {sortedProjects.map((project) => (
                  <ProjectListItem
                    key={project.id}
                    project={project}
                    projectImages={projectImages}
                    // Передаем отформатированную дату, если нужно
                    formattedDate={formatDateForDisplay(project.update_time)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Вспомогательная функция для форматирования даты (если нужно в ProjectListItem)
const formatDateForDisplay = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export default HomePage;