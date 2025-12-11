import'./Resize.scss';
import React, { useCallback, useEffect, useState } from 'react';
import {
  useReactFlow,
  useViewport
} from '@xyflow/react';


import { ReactComponent as MinusIcon} from "../../shared/icons/minus_icon.svg";
import { ReactComponent as PlusIcon} from "../../shared/icons/plus_icon.svg";

const Resize = () => {

  const { getZoom, zoomIn, zoomOut, getViewport } = useReactFlow();
  const { x, y, zoom } = useViewport();

  function calculatePercentageAndRound(value) {
    if (value < 0.05 || value > 2) {
        throw new Error("Значение должно быть в диапазоне от 0.5 до 2");
    }
    const percentage = (value / 2) * 100;
    let rounded = Math.round(percentage);
    return {
        percentage: rounded
    };
}



  return (
    <div className='resize'>
      <div className='base_stroke_icon'>
        <MinusIcon onClick={() => {zoomOut()}} className='resize_button'/>
      </div>
      <p className='resize__size'>{calculatePercentageAndRound(zoom).percentage} %</p>
      <div className='base_stroke_icon'>
        <PlusIcon onClick={() => zoomIn()} className='resize_button'/>
      </div>
    </div>
  );
};

export default Resize;