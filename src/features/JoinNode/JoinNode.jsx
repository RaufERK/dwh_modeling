import React, { useEffect, useState } from 'react';
import { ReactComponent as JoinIcon } from "../../shared/icons/join_icon.svg";
import { Handle, Position, useReactFlow, addEdge } from '@xyflow/react';

import './JoinNode.scss';

export default function JoinNode(props) {

  const { onConnect, setNodes, setEdges, getNodes, getEdges, getNode, updateNode} = useReactFlow();

  const data = props.data;
  const id = props.id;
  const position = props.position;
  const [hasResult, setHasResult] = useState(false)

  useEffect( () => {

    async function asyncWrap(){

    // находим есть ли уже результат Join-a (Если он есть то должен быть и edge)
    const resultEdge = await getEdges().find((edge) => edge.source == id);

    // генерируем атрибуты для результируещего узла
    const topLeftNode = await getNodes().find((node) => node.id == data.topLeftNodeId);
    const bottomLeftNode = await getNodes().find((node) => node.id == data.bottomLeftNodeId); 

    //Наименования с top - это данные приходящие с левого верхнего Handle Join-узла, с bottom соответственно нижнего

    let topResultAttributes = (topLeftNode?.data.attributes || []).map( (attr, index) => {
        let attribut = {...attr}
        attribut.id = `attr-${Date.now()+index}-t`
        return attribut
    })

    let bottomResultAttributes = (bottomLeftNode?.data.attributes || []).map( (attr, index) => {
        let attribut = {...attr}
        attribut.id = `attr-${Date.now()+index}-b`
        return attribut
    })


    // если результата ещё нет создаём его
    const newNodeId = `node-${Date.now()}`

    if(!resultEdge && ( data.topLeftNodeId !== null || data.bottomLeftNodeId !== null )){
        await setNodes((nodes) => [...nodes, { 
            id: newNodeId, 
            position: { x: props.positionAbsoluteX + 200, y: props.positionAbsoluteY }, 
            type: 'BaseNode', 
            data: { 
              type: "editable",
              label: '1',
              tags: [],
              name: "inputValues.title",
              description: "inputValues.description",
              attributes: [...topResultAttributes, ...bottomResultAttributes]
            }
        }]);

        topResultAttributes.map( async (attribut, index) => {
            let newConnection = {
              source: id,
              sourceHandle: 'topRightHandle',
              target: newNodeId, 
              targetHandle: attribut.id  + 't',
              type: 'CommentEdge', 
              data: {}
            }
            setEdges((oldEdges) => addEdge(newConnection, oldEdges));
        })

        bottomResultAttributes.map( async (attribut, index) => {
            let newConnection = {
              source: id,
              sourceHandle: 'bottomRightHandle',
              target: newNodeId, 
              targetHandle: attribut.id  + 't',
              type: 'CommentEdge', 
              data: {}
            }
            setEdges((oldEdges) => addEdge(newConnection, oldEdges));
        })
    }
    // если результат есть изменяем его
    else if (resultEdge){
        let node = JSON.parse(JSON.stringify(getNode(resultEdge.target)));
        node.data.attributes = [...topResultAttributes, ...bottomResultAttributes]
        updateNode(resultEdge.target, node);

        topResultAttributes.map( async (attribut, index) => {
            let newConnection = {
              source: id,
              sourceHandle: 'topRightHandle',
              target: resultEdge.target, 
              targetHandle: attribut.id  + 't',
              type: 'CommentEdge', 
              data: {}
            }
            setEdges((oldEdges) => addEdge(newConnection, oldEdges));
        })

        bottomResultAttributes.map( async (attribut, index) => {
            let newConnection = {
              source: id,
              sourceHandle: 'bottomRightHandle',
              target: resultEdge.target, 
              targetHandle: attribut.id  + 't',
              type: 'CommentEdge', 
              data: {}
            }
            setEdges((oldEdges) => addEdge(newConnection, oldEdges));
        })
    }

    }

    asyncWrap()

  }, [data.bottomLeftNodeId, data.topLeftNodeId])

  return (
    <div className="join-node">
      <JoinIcon />
      <p className="join-node__title">InnerJoin</p>
      <p style={{maxWidth: "300px"}}>{JSON.stringify(data.topLeftNodeId)} : {JSON.stringify(data.bottomLeftNodeId)}</p>
      <Handle
        position={Position.Left}
        style={{ left: '0px', border: '0px', top: "25%" }}
        id="topLeftHandle"
        type="target"/>
      <Handle
        position={Position.Left}
        style={{ left: '0px', border: '0px', top: "75%" }}
        type="target"
        id="bottomLeftHandle"/>
      <Handle
        position={Position.Right}
        style={{ right: '0px', border: '0px' }}
        type="source"
        id="topRightHandle"
        isConnectable={true}/>
      <Handle
        position={Position.Right}
        style={{ right: '0px', border: '0px' }}
        type="source"
        id="bottomRightHandle"
        isConnectable={true}/>
    </div>
  );
}


