import'./SaveVersionPopup.scss';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { closePopup } from '../../shared/redux/slices/PopupSlice';
import { useReactFlow } from '@xyflow/react';
import { ReactComponent as WhiteCrossIcon } from "../../shared/icons/white_cross_icon.svg";
import { ReactComponent as CrossIcon } from "../../shared/icons/cross_icon.svg";
import { createProjectPreview } from '../../shared/redux/slices/CreateProjectPreviewSlice';
import { Button, EFormFieldSize, FormFieldClear, TextField } from '@sberbusiness/triplex-next';

const SaveVersionPopup = () => {

  const dispatch = useDispatch();
  const [versionName, setVersionName] = useState('')
  const [versionComment, setVersionComment] = useState('')
  const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);

  const { getNodes, getEdges, setNodes, setEdges } = useReactFlow();

function transformReactFlowToAlcheme(reactFlowJson) {

  const transformedTables = []
  
  reactFlowJson.nodes.map(node => {
    if(node.type == 'BaseNode'){
    if((node.data.type == "editable") || (node.data.type == "showcase")){
      const tableName = node.data.name ? node.data.name : "Название";
      const columns = [
          ...node.data.attributes.map(attribute => {
              return {
                  autoincrement: false,
                  comment: null,
                  default: null,
                  info: {},
                  name: attribute.name,
                  nullable: true,
                  primary_key: attribute.key == "pk" ? true : false,
                  type: {
                      base_type: attribute.type,
                      full_type: `${attribute.type}()`,
                      length: attribute.type === "VARCHAR" ? null : undefined
                  },
                  unique: null
              };
          })
      ];

      transformedTables.push({
          columns,
          comment: null,
          constraints: [],
          full_name: `public.${tableName}`,
          info: {},
          name: tableName,
          position: node.position,
          schema: "public"
      });
      
    }
  }
  });

  return transformedTables;
}




async function saveVersion(){

  const nodes = await getNodes()
  const edges = await getEdges()

  const erd = transformReactFlowToAlcheme({
    nodes: nodes,
    edges: edges 
  })

  //Пока закоментили и добавили пустой json чтобы не вылетали ошибки achemy
  // const erd = {}

  dispatch(createProjectPreview())

  const json = {

      name: versionName,
      comment: versionComment,
      project_id: currentProjectId,
      author: "Admin",
      erd: erd,
      flow: {
          nodes: nodes,
          edges: edges 
      }

  }


await fetch(`/generate_revision`, {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(json),
})
.then(response => {
    if (!response.ok) {
        throw new Error('Network response was not ok ' + response.statusText);
    }
    return response.json();
})
.then(data => {
    console.log('Success:', data);
})
.catch(error => {
    console.error('Error:', error);
});

const body = {
  project_id: currentProjectId
}

//По сути этот запрос не нужен, но пока мы его отправляем, чтобы при ошибке было видно, что изменения не сохранились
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
  .then((data) => {
    setNodes(data.flow.nodes);
    setEdges(data.flow.edges);
  })
  .catch((error) => {
    console.error('Error:', error);
  });


}



  return (
    <div className='save-version-popup'>

      <div className='save-version-popup__header'>
        <p className='save-version-popup__title'>Сохранение версии хранилища</p>
        <div className='base_icon'>
          <CrossIcon className='save-version-popup__cancel-icon' onClick={() => dispatch(closePopup())}/>
        </div>
      </div>

      <p className='save-version-popup__input-title'>Название</p>
      <TextField
        size={EFormFieldSize.MD}
        postfix={<FormFieldClear onClick={() => setVersionName('')} />} 
        inputProps={{
          value: versionName,
          onChange: (e) => setVersionName(e.target.value)
        }} label="Введите имя версии"
      />

      <p className='save-version-popup__input-title'>Комментарий</p>
      <TextField
        size={EFormFieldSize.MD}
        postfix={<FormFieldClear onClick={() => setVersionComment('')} />} 
        inputProps={{
          value: versionComment,
          onChange: (e) => setVersionComment(e.target.value)
        }} label="Введите комментарий к версии"
      />


      <div className='save-version-popup__bottom-container'>
        <Button
          onClick={() => dispatch(closePopup())}
          size="md"
          theme="secondary">
          Отмена
        </Button>
        <Button
          onClick={async () => {saveVersion(); dispatch(closePopup());}}
          size="md"
          theme="general">
          Сохранить
        </Button>
      </div>
    </div>
  );
};

export default SaveVersionPopup;