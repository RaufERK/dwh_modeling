import { useReactFlow } from "@xyflow/react";
import { Attribute, CustomNode } from "../../features/BaseNode/ui/BaseNode/types";
import { useCallback } from "react";

export function useGetAttribute() {
  const { getNodes } = useReactFlow();

  console.log('LOG_1')
  
  const getAttribute = useCallback((id: string): Attribute | undefined => {
    const nodes = getNodes() as unknown as CustomNode[];

    console.log('LOG_2')
    
    for (const node of nodes) {
      const attributes = node.data.attributes;
      const foundAttr = attributes.find(attr => attr.id === id);
      if (foundAttr) return foundAttr;
    }
    
    return undefined;
  }, [getNodes]);
  
  return getAttribute;
}