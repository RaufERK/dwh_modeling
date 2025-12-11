
export default function generateId(existingIds) {
    let newId = 1;
    while (existingIds.includes(String(newId))) {
        newId++;
    }
    return newId;
}