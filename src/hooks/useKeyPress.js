import { useEffect } from "react";

export const useKeyPress = (targetKey, callback, modifier = null) => {
  useEffect(() => {
    const handler = (event) => {
      const keyMatched = event.key.toLowerCase() === targetKey.toLowerCase();
      
      let modifierMatched = true;
      if (modifier === "ctrl") modifierMatched = event.ctrlKey || event.metaKey;
      else if (modifier === "alt") modifierMatched = event.altKey;
      else if (modifier === "shift") modifierMatched = event.shiftKey;

      if (keyMatched && modifierMatched) {
        event.preventDefault();
        callback(event);
      }
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
    };
  }, [targetKey, callback, modifier]);
};
