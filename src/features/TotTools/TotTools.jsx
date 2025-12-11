import'./TotTools.scss';
import React from 'react';

import { ReactComponent as StreamsIcon} from "../../shared/icons/streams_icon.svg";
import { ReactComponent as NsiIcon} from "../../shared/icons/nsi_icon.svg";
import { ReactComponent as TableIcon} from "../../shared/icons/table_icon.svg";

import NewTableWindow from '../NewTableWindow/NewTableWindow';


const TotTools = () => {
  return (
    <div className='tottools'>
      {/* <Streams></Streams>
      <Nsi></Nsi> */}
      <NewTableWindow></NewTableWindow>
    </div>
  );
};

export default TotTools;