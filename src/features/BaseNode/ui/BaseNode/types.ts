import { Node } from 'reactflow';

export interface Attribute {
  id: string;
  name: string;
  type: string;
}


export interface CustomNodeData {
  attributes: Attribute[];
  description: string;
  isHidden: boolean;
  name: string;
  type: string;
}

// Кастомный тип узла, расширяющий Node от React Flow
export type CustomNode = Node<CustomNodeData>;