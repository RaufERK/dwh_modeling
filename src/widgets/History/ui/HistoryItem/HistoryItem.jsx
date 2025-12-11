import React, { useState } from 'react';
import "./HistoryItem.scss"
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@sberbusiness/triplex-next';

const HistoryItem = ({ data, updateVersionsList, statusInList = null }) => {

  const navigate = useNavigate()
  const [ isLoading, setIsLoading ] = useState(false)
  const { projectId } = useParams();

  async function setVersion(revision_id){

    const body = {
      revision_id: revision_id
    }

    await fetch(`/set_revision`, {
      method: 'POST',
      headers: {
          'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok ' + response.statusText);
        }
        return 'ok';
    })

  }

  async function setRevision(){

    setIsLoading(true);
    await setVersion(data.id);
    navigate("/project/" + projectId)



    // updateVersionsList();

  }

  return (
    <div className='history-item'>

      {/* <div className='history-item__indicator-container'>
        <div className={statusInList != 'start' && statusInList != 'one' ? 'history-item__indicator-line' : 'history-item__indicator-line--none'}/>
        <div className={data.is_active ? 'history-item__indicator-border' : 'history-item__indicator-border--none'}>
          <div className={data.is_active ? 'history-item__indicator--active' : 'history-item__indicator' }/>
        </div>
        <div className={statusInList != 'end' && statusInList != 'one' ? 'history-item__indicator-line' : 'history-item__indicator-line--none'}/>
      </div> */}

      <div className={!data.is_active ? 'history-item__item' : 'history-item__item--active'}>
        <div className='history-item__item-info'>
          <p className='history-item__item-name'>{data.name == 'Версия' ? <>Версия {data.id}</> : <>{data.name}</> }</p>
          <p className='history-item__item-comment'>{data.comment == null ? <>Комментарий отсутствует</> : <>{data.comment}</> }</p>
          <div className='history-item__bottom-text-container'>
            <p className='history-item__author'>Автор</p>
            <p className='history-item__date'>Сохранена {data.timestamp}</p>
          </div>
        </div>
        {!data.is_active ? 
        <div className='history-item__button'>
          <Button
            loading={isLoading}
            onClick={ async () => { setRevision() }}
            size="sm"
            theme="general">
            Перейти на эту версию
          </Button>
        </div>
        // <div className='history-item__button' onClick={ async () => { await setVersion(data.id); updateVersionsList();}}>Перейти на эту версию</div> 
        :
        <div className='history-item__active-status'>Активная версия хранилища</div>}
      </div>
    </div>
            
  );
};

export default HistoryItem;