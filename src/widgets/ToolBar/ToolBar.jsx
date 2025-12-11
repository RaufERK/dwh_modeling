import React, { useCallback, useEffect, useState } from 'react';
import TotTools from '../../features/TotTools/TotTools';
import SearchBar from '../../features/SearchBar/SearchBar';
import Steps from '../../features/Steps/Steps';
import Resize from '../../features/Resize/Resize';
import Layers from '../../features/Layers/Layers';
import CommonTools from '../../features/CommonTools/CommonTools';
import { ReactComponent as CicleErrorIcon} from "../../shared/icons/cicle_error_icon.svg";
import { ReactComponent as BlueTickIcon} from "../../shared/icons/blue_tick_icon.svg";
import { FallingLines } from 'react-loader-spinner'
import extractJson from '../../shared/utils/extractJson'
import { openPopup, closePopup } from '../../shared/redux/slices/PopupSlice';
import { ReactComponent as GigaAssistaint} from "../../shared/icons/gigaassistaint.svg";
import { ReactComponent as GigaAssistaintDisabled} from "../../shared/icons/gigaassistaint_disabled.svg";


import "./ToolBar.scss"
import BlueButton from '../../entities/BlueButton/BlueButton';
import { useDispatch, useSelector } from 'react-redux';
import { useReactFlow } from '@xyflow/react';
import { useGetAttribute } from '../../shared/hooks/useGetAttribute.ts';
import { Button } from '@sberbusiness/triplex-next';
import { setAIChatWidth } from '../../shared/redux/slices/MarkupSlice';

 
export default function ToolBar({isOpenAIChat, setIsOpenAIChat}) {

  const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);
  const { getNodes, getEdges, setEdges, setNodes, getEdge, screenToFlowPosition } = useReactFlow();
  const [isGenerate, setIsGenerate] = useState(false)
  const [generateStatus, setGenerateStatus] = useState(null)
  const getAttribute = useGetAttribute();
  const dispatch = useDispatch();

  function updateReactFlowWithAIAnswer(nodes){

    let newEdgeConfig = []
    const xPosition = getNodes()[0].position.x + 600
    const yPosition = getNodes()[0].position.y

    nodes.map( (nodeTemplate, i) => {

      const nodeId = `node-${Date.now()+i}`

      const newAttributes = nodeTemplate.attributes.map( (attrTemplate, i) => {

        const attribute = getAttribute(attrTemplate.key);
        
        const attr = {
          id: `attr-${Date.now()+i}`, 
          type: attribute.type, 
          name: attrTemplate.name,
          key: attrTemplate?.fk ? { attributeId: attrTemplate?.fk, tableId: getNodeByAttrId(attrTemplate?.fk), type: 'fk' } : null
        }

        // if(attrTemplate?.fk){
        //   const targetNodeId = getNodeByAttrId(attrTemplate?.fk)
        //   const newEdge = {
        //   id: `erd-edge-${Date.now()}`,
        //   target: targetNodeId,
        //   source: nodeId,
        //   type: 'floating',
        //   data: {
        //   // Добавляем информацию о FK связи для идентификации
        //   isForeignKey: true,
        //   sourceAttributeId: attrTemplate?.fk,
        //   targetAttributeId: attr.id,
        //   sourceNodeId: nodeId,
        //   targetNodeId: targetNodeId
        //   }
        //   }
        //   console.log('__newEdge__')
        //   console.log(newEdge)
        //   setEdges((eds) => [...eds, newEdge])
        // }
        

        const sourceId = getNodeByAttrId(attrTemplate.key)

        newEdgeConfig.push([
          { 
            target: nodeId, 
            targetHandle: attr.id + 't'
          }, 
          {
            source: sourceId,
            sourceHandle: attrTemplate.key + 's'
          }])

        return attr
      })

      setNodes((nodes) => [...nodes, {
        id: nodeId, 
        position: screenToFlowPosition( {x: xPosition, y: yPosition + i*200} ), 
        type: 'BaseNode', 
        data: {
            type: "editable",
            label: '', 
            tags: ['dds'],
            name: nodeTemplate.name,
            description: nodeTemplate.description,
            attributes: newAttributes
          }
      }

      ]);


    })


    setEdges([])
    addNewEdgesByConfig(newEdgeConfig)

  }



  function getNodeByAttrId(attributeId){
    let nodeId = null
    getNodes().map( node => {
      node.data.attributes.map( attr => {
        if (attr.id == attributeId){
          nodeId = node.id
        }
      })
    })
    return nodeId
  }


  async function addNewEdgesByConfig(config){
    config.forEach(async (edgesCouple, i) => {
      const newEdge = {
          id: `erd-edge-${Date.now()+i}`,
          targetHandle: edgesCouple[0].targetHandle,
          sourceHandle: edgesCouple[1].sourceHandle,
          target: edgesCouple[0].target,
          source: edgesCouple[1].source,
          type: 'CommentEdge'
        }
        await setEdges((eds) => [...eds, newEdge])
    })
  }

  function generateAIOdsConfig(){
    return getNodes().map(node => {
      return {
        name: node.data.name,
        description: node.description,
        attributes: node.data.attributes.map( attr => {
          return {
            id: attr.id,
            name: attr.name,
            type: attr.type
          }
        })
      }
    })

  }


async function startAi (){


        const nodes = [
    {
      "name": "dim_product",
      "description": "Таблица измерений продуктов",
      "attributes": [
        {
          "name": "product_id",
          "comment": "Идентификатор продукта",
          "key": "attr-176060444631804"
        },
        {
          "name": "product_name",
          "comment": "Название продукта",
          "key": "attr-176060444631814"
        },
        {
          "name": "category",
          "comment": "Категория продукта",
          "key": "attr-176060444631824"
        },
        {
          "name": "description",
          "comment": "Описание продукта",
          "key": "attr-176060444631854"
        }
      ]
    },
    {
      "name": "dim_client",
      "description": "Таблица измерений клиентов",
      "attributes": [
        {
          "name": "client_id",
          "comment": "Идентификатор клиента",
          "key": "attr-176060444631800"
        },
        {
          "name": "first_name",
          "comment": "Имя клиента",
          "key": "attr-176060444631810"
        },
        {
          "name": "last_name",
          "comment": "Фамилия клиента",
          "key": "attr-176060444631820"
        },
        {
          "name": "email",
          "comment": "Email клиента",
          "key": "attr-176060444631830"
        },
        {
          "name": "phone",
          "comment": "Телефон клиента",
          "key": "attr-176060444631840"
        },
        {
          "name": "registration_date",
          "comment": "Дата регистрации клиента",
          "key": "attr-176060444631850"
        },
        {
          "name": "city",
          "comment": "Город проживания клиента",
          "key": "attr-176060444631860"
        },
        {
          "name": "country",
          "comment": "Страна проживания клиента",
          "key": "attr-176060444631870"
        }
      ]
    },
    {
      "name": "fact_order_item",
      "description": "Факт продажи товаров",
      "attributes": [
        {
          "name": "order_item_id",
          "comment": "Идентификатор позиции заказа",
          "key": "attr-176060444631802"
        },
        {
          "name": "order_id",
          "comment": "Идентификатор заказа",
          "key": "attr-176060444631812"
        },
        {
          "name": "product_id",
          "comment": "Идентификатор продукта",
          "key": "attr-176060444631822"
        },
        {
          "name": "quantity",
          "comment": "Количество проданных единиц товара",
          "key": "attr-176060444631832"
        },
        {
          "name": "unit_price",
          "comment": "Цена за единицу товара",
          "key": "attr-176060444631842"
        }
      ]
    }
  ]




        const json = generateAIOdsConfig()
        dispatch(openPopup({ popupType: 'aiBlockCurtain', data: {} }))
        // fetch(`/generate_ai_dwh`, {
        //     method: 'POST',
        //     headers: {
        //         'Content-Type': 'application/json',
        //     },
        //     body: JSON.stringify(json),
        // })
        // .then(response => {
        //     if (!response.ok) {
        //       dispatch(closePopup())
        //     }
        //     return response.json();
        // }).then(data => {

        //   let reactFlow = JSON.parse(data.reactFlow)
        //   updateReactFlowWithAIAnswer(reactFlow.nodes)
        //   dispatch(closePopup())
        // })

        }


  async function generateDBT (){

          const json = {
            projectId: currentProjectId,
            nodes: getNodes(),
            edges: getEdges()
          }


        setIsGenerate(true)
        fetch(`/generate_dbt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(json),
        })
        .then(response => {
            setIsGenerate(false)
            if (!response.ok) {
                setGenerateStatus('error')
                setTimeout(() => {
                  setGenerateStatus(null)
                }, 5000);
                // throw new Error('Network response was not ok ' + response.statusText);
            }
            return response.json();
        }).then(data => {
          if (data.status == 'error'){
            setGenerateStatus('error')
            setTimeout(() => {
              setGenerateStatus(null)
            }, 5000);
          }else{
          setGenerateStatus('successfully')
          setTimeout(() => {
            setGenerateStatus(null)
          }, 5000);
        }
        })
  }

  useEffect(() => {
    if(isOpenAIChat){
      dispatch(setAIChatWidth({ width: 32 }));
    }else{
      dispatch(setAIChatWidth({ width: 0 }));
    }
  }, [isOpenAIChat])
 
  return (
    <div className='toolbar'>
      <TotTools/>
      {/* <SearchBar/> */}
      <CommonTools/>
      <div className='toolbar__container'>
        <div className='toolbar__button-container'>
          <Button
            onClick={startAi}
            size="sm"
            theme="general">
            ai
          </Button>

          <Button
            onClick={generateDBT}
            size="sm"
            theme="general">
            Применить изменения
          </Button>

          <div className='toolbar__ai-chat' onClick={() => {setIsOpenAIChat(!isOpenAIChat)}}>
            {isOpenAIChat ? <GigaAssistaint/> : <GigaAssistaintDisabled/>}
          </div>

          {isGenerate && (
            <FallingLines
              color="#198CFE"
              width="30"
              visible={true}
              ariaLabel="falling-circles-loading"/>
          )}

          {
            generateStatus == 'error' ? 
            <CicleErrorIcon/>
            : 
            generateStatus == 'successfully' ?
            <BlueTickIcon/>
            :
            <></>
          }
        </div>

        <Steps/>
        <Layers/>
        <Resize/>
      </div>
    </div>
  );
}