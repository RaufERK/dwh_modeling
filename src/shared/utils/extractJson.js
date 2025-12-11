export default function extractJSONFromText(text) {
  try {
    // Ищем начало JSON (первая фигурная скобка)
    const startIndex = text.indexOf('{');
    
    // Ищем конец JSON (последняя фигурная скобка)
    const lastBraceIndex = text.lastIndexOf('}');
    
    if (startIndex === -1 || lastBraceIndex === -1) {
      throw new Error('JSON не найден в тексте');
    }
    
    // Извлекаем подстроку с JSON
    const jsonString = text.substring(startIndex, lastBraceIndex + 1);
    
    // Парсим JSON для проверки валидности
    const jsonData = JSON.parse(jsonString);
    
    return jsonData;
  } catch (error) {
    console.error('Ошибка при извлечении JSON:', error.message);
    return null;
  }
}