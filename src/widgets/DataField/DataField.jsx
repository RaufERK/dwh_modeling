import React, { useCallback, useState, useRef, useEffect } from 'react';

import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  useReactFlow,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  fitView
} from '@xyflow/react';

import '@xyflow/react/dist/style.css';
import BaseNode from '../../features/BaseNode/ui/BaseNode/BaseNode';
import './DataField.scss';
import CommentEdge from '../../features/UML/CommentEdge/CommentEdge';
import PopupManager from '../PopupManager/PopupManager';
import { useSelector, useDispatch } from 'react-redux';
import ToolBar from '../ToolBar/ToolBar';
import html2canvas from 'html2canvas';

import { setCurrentState } from '../../shared/redux/slices/UndoRendoSlice';
import useUndoRendoHistory from '../../shared/hooks/SaveNodes';
import JoinNode from '../../features/JoinNode/JoinNode';
import { onConnectJoinNode } from '../../features/JoinNode/JoinNode';
import { createProjectPreview } from '../../shared/redux/slices/CreateProjectPreviewSlice';

// import GigaChat from 'gigachat';
import FloatingEdge from '../../features/UML/FloatingEdge';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ReactComponent as Logo } from '../../shared/images/logo.svg';
import { useProtectedKeyHandler } from '../../shared/hooks/useProtectedKeyHandler';

const nodeTypes = {
  BaseNode: BaseNode,
  JoinNode: JoinNode,
};

const edgeTypes = {
  CommentEdge: CommentEdge,
  floating: FloatingEdge,
};

export default function DataField() {

  const [nodes, setCurrentNodes] = useNodesState([]);
  const [edges, setCurrentEdges] = useEdgesState([]);
  const explorerWidth = useSelector((state) => state.markup.exploprerWidth);
  const [currentEdge, setCurrentEdge] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingInProcess, setIsLoadingInProcess] = useState(false);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);
  const [hiddenElementsForPreview, setHiddenElementsForPreview] = useState(false);
  const reactFlowWrapper = useRef(null);
  const { screenToFlowPosition } = useReactFlow();
  const { getNodes, getEdges, setNodes, setEdges, getNode, updateNode } = useReactFlow();
  const elementRef = useRef();
  const saveHistory = useUndoRendoHistory();
  const historyNodes = useSelector((state) => state.undoRedo.present.nodes);
  const historyEdges = useSelector((state) => state.undoRedo.present.edges);
  const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);
  const createProjectEvent = useSelector((state) => state.projectPreview.createProjectEvent);
  const handleKeyDown = useProtectedKeyHandler();

  useEffect(() => {
    async function asyncFunction() {
      if (reactFlowInstance) {
        await reactFlowInstance.fitView();
        handleDownloadImage();
      } else {
        console.error('reactFlowInstance is null');
      }
    }
  
    asyncFunction();
  }, [createProjectEvent]);

  // Утилитная функция для сжатия изображения
const compressImage = (canvas, compressionRatio = 4, quality = 0.8) => {
    const compressedCanvas = document.createElement('canvas');
    const ctx = compressedCanvas.getContext('2d');
    
    // Рассчитываем новые размеры
    const newWidth = Math.max(canvas.width / compressionRatio, 1);
    const newHeight = Math.max(canvas.height / compressionRatio, 1);
    
    compressedCanvas.width = newWidth;
    compressedCanvas.height = newHeight;
    
    // Применяем сглаживание для лучшего качества
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // Рисуем сжатое изображение
    ctx.drawImage(canvas, 0, 0, newWidth, newHeight);
    
    return compressedCanvas.toDataURL('image/png', quality);
};

const handleDownloadImage = async () => {
    const element = elementRef.current;

    if (element) {
        await setHiddenElementsForPreview(true);

        const canvas = await html2canvas(element, { 
            backgroundColor: null,
            scale: 1 // Оригинальный размер
        });
        
        // Сжимаем в 2 раза
        const compressedDataURL = compressImage(canvas, 2, 0.8);

        setHiddenElementsForPreview(false);

        const body = {
            projectId: currentProjectId,
            base64Image: compressedDataURL
        };

        fetch('/save_project_preview', {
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
        .catch((error) => {
            console.error('Error:', error);
        });
    }
};

//Loading не привязан к реальной загрузке проекта, нужно пробросить в Redux и привязать к запросу из TabsFolder.jsx
  useEffect(() => {
        setIsLoadingInProcess(true)
        setTimeout(() => {
          setIsLoading(false)
        }, 500)
  }, []);

  const isConnectionExists = (source, target, sourceHandle, targetHandle) => {
    return getEdges().some(edge => 
      edge.source === source && 
      edge.target === target && 
      edge.sourceHandle === sourceHandle && 
      edge.targetHandle === targetHandle
    );
  };

  const onConnect = useCallback(
    async (connection) => {

      if (isConnectionExists(connection.source, connection.target, connection.sourceHandle, connection.targetHandle)) {
        console.warn('Connection already exists');
        return;
      }

      let edge;
      if(connection.type == 'floating'){
        edge = {id: `key-edge-${Date.now()}`, ...(connection || []), type: 'floating', data: {} };
      }else if (connection.type == 'CommentEdge'){
        edge = {id: `key-edge-${Date.now()}`, ...(connection || []), type: 'CommentEdge', data: {} };
      }else{
        edge = {id: `key-edge-${Date.now()}`, ...(connection || []), type: 'CommentEdge', data: {} };
      }

      // const edge = { ...(connection || []), type: 'CommentEdge', data: {} };
      setCurrentEdges((eds) => addEdge(edge, eds));
      saveHistory();
    }
  );



  useEffect(() => {
    setCurrentNodes(JSON.parse(JSON.stringify(historyNodes)));
  }, [historyNodes]);

  useEffect(() => {
    setCurrentEdges(JSON.parse(JSON.stringify(historyEdges)));
  }, [historyEdges]);

  const onNodesChange = async (changes) => {
    await setCurrentNodes((nds) => applyNodeChanges(changes, nds));
    const change = changes[0];
    if(change?.dragging == false){
      await setCurrentNodes(getNodes());
    }

    if (
      change?.type == 'add' ||
      (change?.type == 'position' && change?.dragging == false) ||
      change?.type == 'replace' || change?.type == 'remove'
    ) {
      saveHistory();
    }
  };

const onEdgesChange = async (changes) => {
  // Фильтруем изменения: запрещаем удаление только selected edges
  const filteredChanges = changes.filter(change => {
    if (change.type === 'remove') {
      const edge = getEdges().find(e => e.id === change.id);
      // Запрещаем удаление только если edge выбран (selected)
      if (edge && edge.selected && edge.type == 'floating') {
        console.log('Запрещено удаление выбранного edge:', edge.id);
        return false; // Исключаем это изменение
      }
      // Для всех остальных случаев разрешаем удаление
      return true;
    }
    // Для всех других типов изменений (add, update) разрешаем
    return true;
  });

  // Применяем только разрешенные изменения
  if (filteredChanges.length > 0) {
    await setCurrentEdges((edges) => applyEdgeChanges(filteredChanges, edges));
    saveHistory();
  }
};

  const handleEdgeChange = (e, edgeProp) => {
    setCurrentEdge(edgeProp.id);
    setCurrentEdges((edges) =>
      edges.map((edge) => {
        if (edge.id === edgeProp.id) {
          return {
            ...(edge || []),
            style: { hover: true },
            type: edge.type,
          };
        } else {
          return edge;
        }
      })
    );
  };

  const handleEdgeMouseLeave = async (e, edge) => {
    await setCurrentEdges((edges) =>
      edges.map((edg) => {
        if (edg.id === edge.id) {
          return {
            ...(edg || []),
            style: { hover: false },
            type: edge.type,
          };
        } else {
          return edg;
        }
      })
    );
    setCurrentEdge(null);
  };

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    async (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      const data = JSON.parse(event.dataTransfer.getData('text/plain'));

      if (typeof type === 'undefined' || !type) {
        message.warning('Node type not found!');
        return;
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode = {
        id: `node-${Date.now()}`,
        type,
        position,
        data: data,
      };

      // newNode.data.attributes.map(attr => {

      // })

      await setCurrentNodes((nodes) => [...(nodes || []), newNode]);

    },
    [reactFlowInstance]
  );

  async function fetchTokenAndChat() {

// const httpsAgent = new https.Agent({
//   rejectUnauthorized: false // Отключает проверку сертификата
// });

// console.log("LOG_2")

// const client = new GigaChat({
//   timeout: 600,
//   model: 'GigaChat',
//   credentials: 'N2I1MGZhYjMtNjRmZC00NmQyLTg5NTAtMzg5ODIwMGVjNTVhOjQ3NDhjZmMyLWExZWQtNDQxMS1iYWZkLTkzNGY4ZjgyNDgzNw==',
//   httpsAgent: httpsAgent,
// });

// console.log("LOG_3")

// client
//   .chat({
//     messages: [{ role: 'user', content: 'Привет, как дела?' }],
//   })
//   .then((resp) => {
//     console.log("Ответ:");
//     console.log(resp.choices[0]?.message.content);
//   });

    const tokenUrl = 'https://ngw.devices.sberbank.ru:9443/api/v2/oauth';
    const chatUrl = 'https://gigachat.devices.sberbank.ru/api/v1/chat/completions';
    
    const requestId = '7b50fab3-64fd-46d2-8950-3898200ec55a'; // Замените на уникальный RqUID
    const authKey = 'N2I1MGZhYjMtNjRmZC00NmQyLTg5NTAtMzg5ODIwMGVjNTVhOjQ3NDhjZmMyLWExZWQtNDQxMS1iYWZkLTkzNGY4ZjgyNDgzNw=='; // Замените на ваш Authorization key
    const scope = 'GIGACHAT_API_PERS';


    // const payload = new URLSearchParams({
    //   'scope': 'GIGACHAT_API_PERS'
    // })

    // const headers = {
    //   'Content-Type': 'application/x-www-form-urlencoded',
    //   'Accept': 'application/json',
    //   'RqUID': requestId,
    //   'Authorization': `Basic ${authKey}`
    // }



    // console.log('---ЗАПРОС-1---')


    // await fetch('http://ngw.devices.sberbank.ru:9443/api/v2/oauth', {
    //     method: 'POST',
    //     headers: headers,
    //     body: JSON.stringify(payload),
    // })
    // .then(response => {
    //   console.log('LOG-1');
    //     if (!response.ok) {
    //         throw new Error('Network response was not ok ' + response.statusText);
    //     }
    //     return response.json();
    // })
    // .then(data => {
    //     console.log('LOG-2');
    //     console.log('Success:', data.access_token);
    // })



    // console.log('---ЗАПРОС-2---')

    //     // Получение токена
    //     const tokenResponse = await fetch(tokenUrl, {
    //         method: 'POST',
    //         headers: {
    //             'Content-Type': 'application/x-www-form-urlencoded',
    //             'Accept': 'application/json',
    //             'RqUID': requestId,
    //             'Authorization': `Basic ${authKey}`
    //         },
    //         body: payload
    //     });

    //     if (!tokenResponse.ok) {
    //         throw new Error(`Ошибка получения токена: ${tokenResponse.statusText}`);
    //     }

    //     console.log('---tokenResponse---')
    //     console.log(tokenResponse)

    //     const tokenData = await tokenResponse.json();
    //     const accessToken = tokenData.access_token; // Предполагаем, что токен приходит в поле access_token

    //     console.log('---accessToken---')
    //     console.log(accessToken)

    //     // Выполнение запроса с токеном
    //     const chatResponse = await fetch(chatUrl, {
    //         method: 'POST',
    //         headers: {
    //             'Content-Type': 'application/json',
    //             'Accept': 'application/json',
    //             'Authorization': `Bearer ${accessToken}`
    //         },
    //         body: JSON.stringify({
    //             model: 'GigaChat', // Замените на ваше название модели
    //             messages: [
    //                 {
    //                     role: 'user',
    //                     content: 'Привет! Расскажи о себе.'
    //                 }
    //             ],
    //             n: 1,
    //             stream: false,
    //             max_tokens: 512,
    //             repetition_penalty: 1,
    //             update_interval: 0
    //         })
    //     });

    //     if (!chatResponse.ok) {
    //         throw new Error(`Ошибка выполнения запроса чата: ${chatResponse.statusText}`);
    //     }

    //     const chatData = await chatResponse.json();
    //     console.log(chatData); // Выводим ответ от чата
}

  return (
    <>
    {isLoading && (
      <div className="data-field__loading-area" style={{left: `calc(${explorerWidth}% + 32px)`}}>
        <div className="data-field__loading-container">
          <div className='base_logo_icon'>
            <Logo/>
          </div>
          <div className="data-field__loading">
            <div className={isLoadingInProcess ? "data-field__progress--in-process" : "data-field__progress"}>
            
            </div>
          </div>
        </div>
      </div>
    )}
    
    <div className="data-field__reactflow-wrapper" ref={reactFlowWrapper}>
      <PopupManager />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onEdgeMouseEnter={(e, edge) => handleEdgeChange(e, edge)}
        onEdgeMouseLeave={(e, edge) => handleEdgeMouseLeave(e, edge)}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onConnect={onConnect}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onKeyDown={handleKeyDown}
        minZoom={0.05}
        ref={elementRef}
      >
        {/* <Controls/> */}
        {/* <ToolBar></ToolBar> */}
        {!hiddenElementsForPreview && (
          <MiniMap/>
        )}
        <Background
          variant="dots"
          gap={12}
          size={1}
          className="data-field__background"
        />
      </ReactFlow>
    </div>
    </>
  );
}
