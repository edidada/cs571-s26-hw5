import { useState } from "react";

const readIds = key => {
    try {
        const value = JSON.parse(sessionStorage.getItem(key) ?? "[]");
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
};

export default function useSessionCats() {
    const [saved, setSaved] = useState(() => readIds("savedCatIds"));
    const [adopted, setAdopted] = useState(() => readIds("adoptedCatIds"));
    const updateSaved = ids => {
        sessionStorage.setItem("savedCatIds", JSON.stringify(ids));
        setSaved(ids);
    };
    const save = cat => {
        updateSaved([...new Set([...saved, cat.id])]);
        alert(`${cat.name} has been added to your basket!`);
    };
    const unselect = cat => {
        updateSaved(saved.filter(id => id !== cat.id));
        alert(`${cat.name} has been removed from your basket!`);
    };
    const adopt = cat => {
        const ids = [...new Set([...adopted, cat.id])];
        sessionStorage.setItem("adoptedCatIds", JSON.stringify(ids));
        setAdopted(ids);
        updateSaved(saved.filter(id => id !== cat.id));
        alert(`${cat.name} has been adopted!`);
    };
    return {saved, adopted, save, unselect, adopt};
}
