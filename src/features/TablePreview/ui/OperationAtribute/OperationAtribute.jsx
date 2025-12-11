import './OperationAtribute.scss';
import React, { useEffect, useState, useRef } from 'react';
import { ReactComponent as BottomArrowIcon} from "../../../../shared/icons/black_chevron_icon.svg";
import { ReactComponent as CalculationIcon} from "../../../../shared/icons/calculation_icon.svg";
import { useReactFlow } from '@xyflow/react';
import TextAreaInput from '../../../../shared/ui/TextAreaInput/TextAreaInput';

const OperationAtribute = ({attr, nodeId}) => {

    // выбранная функция агрегации
    const [func, setFunc] = useState('Нет')
    const [isOpen, setIsOpen] = useState(false)
    const { updateNode, getNode} = useReactFlow();
    const [calculate, setCalculate] = useState('')
    const [isOpenCulculate, setIsOpenCulculate] = useState(false)

    const funcs = [
        'Нет',
        'COUNT',
        'SUM',
        'AVG',
        'MIN',
        'MAX'
    ]

    useEffect(() => {
        if (attr.func){
            setFunc(attr.func)
        }
        if (attr.calculate){
            setCalculate(attr.calculate)
        }
    }, [])

    useEffect(() => {
      const update = async () => {
        let node = JSON.parse(JSON.stringify(getNode(nodeId)));
        node.data.attributes = node.data.attributes.map((attribute) => {
          if(attribute.id == attr.id){
            attribute.func = func;
          }
          return attribute;
        });
        await updateNode(nodeId, node);
      };

      update();
    }, [func]);

    function saveFormula(){

      const update = async () => {
        let node = JSON.parse(JSON.stringify(getNode(nodeId)));
        node.data.attributes = node.data.attributes.map((attribute) => {
          if(attribute.id == attr.id){
            attribute.calculate = calculate;
          }
          return attribute;
        });
        await updateNode(nodeId, node);
      };
      update();
    }

    return (
        <div className='operation-attribute'>
            <div className='operation-attribute__block'>
                <p className='operation-attribute__name'>{attr.type}</p>
                <div className='operation-attribute__separator'/>
                <p className='operation-attribute__name'>{attr.name}</p>
            </div>
            <div className='operation-attribute__block'>
                <div className='operation-attribute__calculation-block'>
                    <div className='operation-attribute__calculation-icon' style={{opacity: isOpenCulculate || calculate != '' && 1}}>
                      <CalculationIcon onClick={() => {setIsOpenCulculate(!isOpenCulculate)}}/>
                    </div>
                    {isOpenCulculate && (
                      <div className='operation-attribute__calculate-window'>
                        <p className='operation-attribute__calculate-title'>Введите SQL для расчёта атрибута</p>
                        <TextAreaInput height={'100px'} placeholder="SUM('table'.'attribute') + 120" value={calculate} onChange={(event) => {setCalculate(event.target.value);}}></TextAreaInput>
                        <p className='operation-attribute__calculate-button' onClick={() => { saveFormula(); setIsOpenCulculate(!isOpenCulculate) }}>Сохранить</p>
                      </div>
                    )}
                </div>
                <div className='operation-attribute__separator'/>
                <p className='operation-attribute__current-func' style={func == 'Нет' ? {opacity: 0.5} : {}} onClick={() => { setIsOpen(!isOpen) }}>{func == 'Нет' ? 'Fx' : func}</p>
                <BottomArrowIcon className='operation-attribute__arrow' style={func == 'Нет' ? {opacity: 0.5} : {}} onClick={() => { setIsOpen(!isOpen) }}/>
                {isOpen && 
                    <div className='operation-attribute__func-list'>
                        {funcs.map( func => (
                          <p className='operation-attribute__func' onClick={() => {setFunc(func); setIsOpen(false)}}>{func}</p>
                        ))}
                </div>}
            </div>

        </div>
    );
};

export default OperationAtribute;











