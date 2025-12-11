import { useReactFlow } from "@xyflow/react";


export function useProtectedKeyHandler() {
  const { getEdges, setEdges } = useReactFlow();
  
  const handleKeyDown = (event) => {
    console.log(event.key)
    if (event.key === 'Delete' || event.key === 'Backspace') {
      const selectedEdges = getEdges().filter(edge => edge.selected);
      
      const hasProtectedEdges = selectedEdges.some(edge => 
        edge.type === 'floating' // ваша логика определения
      );
      
      if (hasProtectedEdges) {
        event.preventDefault();
        // Можно показать уведомление
        console.log('Эта связь защищена от удаления');
        return;
      }
    }
  };
  
  return handleKeyDown;
}
