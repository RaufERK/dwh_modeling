import './TableData.scss';
import React, { useEffect, useState, useRef } from 'react';

const TableData = ({data}) => {
    const [tableData, setTableData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(null);
                
                const body = {
                    name: data.name,
                    type: data.type,
                    systemName: data.systemName
                };

                const response = await fetch(`/get_table_preview`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(body),
                });

                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }

                const result = await response.json();
                
                if (result.error === 'tableAbsent') {
                    setError('Таблица не существует');
                } else {
                    setTableData(result);
                }
            } catch (err) {
                setError('Ошибка загрузки данных');
                console.error('Fetch error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [data]);

    // Функция для проверки пустого значения
    const isEmptyValue = (value) => {
        return value === null || value === undefined || value === '' || value === 'null' || value === 'undefined';
    };

    // Функция для получения класса ячейки в зависимости от наличия данных
    const getCellClassName = (value) => {
        const baseClass = 'table-preview-data__td';
        return isEmptyValue(value) ? `${baseClass} ${baseClass}--empty` : `${baseClass} ${baseClass}--has-data`;
    };

    // Функция для форматирования значения
    const formatValue = (value) => {
        if (isEmptyValue(value)) {
            return ''; // Пустые значения остаются пустыми, стиль применяется через CSS
        }
        return value;
    };

    // Состояние загрузки
    if (loading) {
        return (
            <div className='table-preview-data'>
                <p className='table-preview-data__load-text'>Загрузка данных...</p>
            </div>
        );
    }

    // Состояние ошибки
    if (error) {
        return (
            <div className='table-preview-data'>
                <p className='table-preview-data__load-text--error'>{error}</p>
            </div>
        );
    }

    // Проверяем, что tableData существует и является массивом с элементами
    if (!tableData || !Array.isArray(tableData) || tableData.length === 0) {
        return (
            <div className='table-preview-data'>
                <p className='table-preview-data__load-text'>Нет данных для отображения</p>
            </div>
        );
    }

    // Получаем ключи только если есть хотя бы одна строка
    const headers = Object.keys(tableData[0] || {});

    return (
        <div className='table-preview-data'>
            <div className='table-preview-data__content'>
                <table className='table-preview-data__table'>
                    <thead>
                        <tr className='table-preview-data__tr'>
                            {headers.map(key => (
                                <th key={key} className='table-preview-data__th'>{key}</th>
                            ))}
                            <td className='table-preview-data__td-decorator'/>
                        </tr>
                    </thead>
                    <tbody>
                        {tableData.map((row, rowIndex) => (
                            <tr className='table-preview-data__tr' key={rowIndex}>
                                {headers.map((key, cellIndex) => (
                                    <td 
                                        className={getCellClassName(row[key])} 
                                        key={`${rowIndex}-${cellIndex}`}
                                    >
                                        {formatValue(row[key])}
                                    </td>
                                ))}
                                <td className='table-preview-data__td-decorator'/>
                            </tr>
                        ))}
                        {Array.from({ length: 30 }, (_, index) => (
                            <tr className='table-preview-data__tr table-preview-data__tr--empty-row' key={`empty-${index}`}>
                                {headers.map((_, cellIndex) => (
                                    <td className='table-preview-data__td table-preview-data__td--empty' key={`empty-${index}-${cellIndex}`}></td>
                                ))}
                                <td className='table-preview-data__td-decorator'/>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TableData;