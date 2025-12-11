import { useNavigate } from 'react-router-dom';
import'./Header.scss';
import React from 'react';
import { useReactFlow } from '@xyflow/react';

const Header = () => {

  const navigate = useNavigate();
  const { getNodes, getEdges } = useReactFlow();

  function transformReactFlowToAlcheme(reactFlowJson) {
    const transformedTables = []
    reactFlowJson.nodes.map(node => {
      if((node.data.type == "editable") || (node.data.type == "showcase")){
        const tableName = node.data.name ? node.data.name : "Название";
        const columns = [
            // {
            //     autoincrement: false,
            //     comment: null,
            //     default: null,
            //     info: {},
            //     name: "id",
            //     nullable: false,
            //     primary_key: true,
            //     type: {
            //         base_type: "INTEGER",
            //         full_type: "INTEGER()"
            //     },
            //     unique: null
            // },
            ...node.data.attributes.map(attribute => {
                const columnType = attribute.type === "varchar" ? "VARCHAR" :
                                   attribute.type === "int" ? "INTEGER" :
                                   attribute.type === "datetime" ? "TIMESTAMP" : "TEXT";

                return {
                    autoincrement: false,
                    comment: null,
                    default: null,
                    info: {},
                    name: attribute.name,
                    nullable: true,
                    primary_key: attribute.key == "pk" ? true : false,
                    type: {
                        base_type: columnType,
                        full_type: `${columnType}()`,
                        length: columnType === "VARCHAR" ? null : undefined
                    },
                    unique: null
                };
            })
        ];

        transformedTables.push({
            columns,
            comment: null,
            constraints: [],
            full_name: `modelling.${tableName}`,
            info: {},
            name: tableName,
            position: node.position,
            schema: "modelling"
        });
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

    const json = {

        name: "Версия",
        comment: null,
        author: "Admin",
        erd: erd,
        flow: {
            nodes: nodes,
            edges: edges 
        }

    }


  fetch(`/generate_revision`, {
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
  

  }

  return (
    <div className='header'>
      <p className='header__title'>Моделирование хранилища</p>
      <div className='header__button-container'>
        <div className='header__button' onClick={saveVersion}>Сохранить версию хранилища</div>
        <div className='header__button' onClick={() => navigate("/modeling-history")}>История версий</div>
      </div>
    </div>
  );
};

export default Header;