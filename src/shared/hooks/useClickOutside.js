// hooks/useClickOutside.js
import { useEffect, useRef } from 'react';

export const useClickOutside = (callback, additionalSelectors = []) => {
    const ref = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            // Проверяем, что клик был вне нашего элемента
            if (ref.current && !ref.current.contains(event.target)) {
                
                // Дополнительная проверка для ReactFlow элементов
                const isReactFlowElement = event.target.closest('.react-flow__pane') || 
                                         event.target.closest('.react-flow__renderer') ||
                                         event.target.closest('.react-flow__node') ||
                                         event.target.closest('.react-flow__renderer') ||
                                         event.target.closest('.react-flow__viewport-portal') ||
                                         event.target.closest('.data-field__reactflow-wrapperr');
                
                // Проверяем дополнительные селекторы если нужно
                const isAdditionalSelector = additionalSelectors.some(selector => 
                    event.target.closest(selector)
                );

                if (isReactFlowElement || isAdditionalSelector) {
                    callback();
                }
            }
        };

        // Используем capture phase для перехвата событий до ReactFlow
        document.addEventListener('mousedown', handleClickOutside, true);
        document.addEventListener('touchstart', handleClickOutside, true);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside, true);
            document.removeEventListener('touchstart', handleClickOutside, true);
        };
    }, [callback, additionalSelectors]);

    return ref;
};