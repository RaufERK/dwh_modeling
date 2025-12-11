import { useDispatch, useSelector } from 'react-redux';
import { useReactFlow } from '@xyflow/react';
import { setCurrentState } from '../redux/slices/UndoRendoSlice';

const useUndoRendoHistory = () => {
    const dispatch = useDispatch();
    const { getNodes, getEdges } = useReactFlow();
    const currentProjectId = useSelector((state) => state.tabproject.currentProjectId);

    const saveNodesHistory = async () => {
        try {
            const nodes = await getNodes();
            const edges = await getEdges();

            dispatch(setCurrentState({ nodes: nodes, edges: edges }));
            await saveVersion(); // Добавлен await
        } catch (error) {
            console.error('Error saving nodes history:', error);
        }
    };

    function transformReactFlowToAlcheme(reactFlowJson) {
        const transformedTables = [];
        
        // Добавлена проверка на существование nodes
        if (!reactFlowJson.nodes) {
            return transformedTables;
        }

        reactFlowJson.nodes.forEach(node => {
            // Добавлены проверки на существование данных
            if (!node.data) return;
            
            if ((node.data.type === "editable") || (node.data.type === "showcase")) {
                const tableName = node.data.name ? node.data.name : "Название";
                
                // Добавлена проверка на существование attributes
                const columns = (node.data.attributes || []).map(attribute => {
                    // Добавлена проверка на существование attribute
                    if (!attribute) return null;
                    
                    const columnType = attribute.type === "varchar" ? "VARCHAR" :
                                     attribute.type === "int" ? "INTEGER" :
                                     attribute.type === "datetime" ? "TIMESTAMP" : "TEXT";

                    return {
                        autoincrement: false,
                        comment: null,
                        default: null,
                        info: {},
                        name: attribute.name || "unnamed",
                        nullable: true,
                        primary_key: attribute.key === "pk",
                        type: {
                            base_type: columnType,
                            full_type: `${columnType}()`,
                            length: columnType === "VARCHAR" ? null : undefined
                        },
                        unique: null
                    };
                }).filter(column => column !== null); // Фильтруем null значения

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

    async function saveVersion() {
        try {
            const nodes = await getNodes();
            const edges = await getEdges();

            const erd = transformReactFlowToAlcheme({
                nodes: nodes,
                edges: edges 
            });

            const json = {
                erd: erd,
                project_id: currentProjectId,
                flow: {
                    nodes: nodes,
                    edges: edges 
                }
            };

            const response = await fetch(`/auto_save`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(json),
            });

            if (!response.ok) {
                // Получаем больше информации об ошибке
                let errorMessage = `Network response was not ok: ${response.status} ${response.statusText}`;
                
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.message || errorMessage;
                } catch (parseError) {
                    // Если не удалось распарсить JSON с ошибкой
                    console.error('Failed to parse error response:', parseError);
                }
                
                throw new Error(errorMessage);
            }

            console.log('Save successful');
            return await response.json(); // или response.text() в зависимости от формата ответа

        } catch (error) {
            console.error('Error saving version:', error);
            throw error; // Пробрасываем ошибку дальше
        }
    }

    return saveNodesHistory;
};

export default useUndoRendoHistory;