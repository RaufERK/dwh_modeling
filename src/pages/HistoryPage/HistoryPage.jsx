import React, { useEffect, useState } from 'react';
import { ReactComponent as CrossIcon} from "../../shared/icons/cross_icon.svg";
import "./HistoryPage.scss"
import { useNavigate, useParams } from "react-router-dom";
import HistoryItem from '../../widgets/History/ui/HistoryItem/HistoryItem';
import { useSelector } from 'react-redux';

const HistoryPage = () => {

  const navigate = useNavigate();
  const [history, setHistory] = useState([])
  const { projectId } = useParams();


  // useEffect(() => {
  //   updateVersionsList()
  // }, [])

  useEffect(() => {

    const body = {
      project_id: projectId 
    }

    fetch(`/revisions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok ' + response.statusText);
        }
        return response.json();
    })
    .then(data => {
        data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setHistory(data)
    })
    .catch(error => {
        console.error('Error:', error);
    });

    }, [])



  return (
    <div className='history'>
        <div className='history__top-container'>
          <p className='history__top-container-title'>История версий хранилища</p>
          <div className='base_icon'>
            <CrossIcon className='history__cross-btn' onClick={() => navigate("/project/" + projectId)}/>
          </div>
        </div>
        <div className='history__scroll'>
          <div className='history__list'>

            {history.map((item, index) => (
              <HistoryItem data={item} key={item.id} updateVersionsList={() => updateVersionsList()} statusInList={history.length-1 == 0 ? 'one' : index == history.length-1 ? 'end' : index == 0 ? 'start' : null}/>
            ))}

          </div>
        </div>
    </div>
  );
};

export default HistoryPage;