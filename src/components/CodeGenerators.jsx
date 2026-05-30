import React from "react";

// Pure React SVG Barcode Generator (simulates standard Code 128 / Code 39 stripes)
export const BarcodeGenerator = ({ value = "1234567890", height = 50, width = 180 }) => {
  // Generate pseudo-random but stable width patterns based on the string hash
  const generateStripes = () => {
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = value.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const stripes = [];
    let currentX = 10;
    const endX = width - 10;
    
    // Stable random seed based on hash
    let seed = Math.abs(hash);
    const getNextRandom = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    while (currentX < endX) {
      // Calculate a stripe width (1, 2, or 3px)
      const rand = getNextRandom();
      const stripeWidth = rand < 0.4 ? 1.5 : rand < 0.85 ? 3 : 4.5;
      
      // Calculate a gap width (1, 2, or 3px)
      const gap = Math.floor(getNextRandom() * 3) * 1.5 + 1.5;
      
      if (currentX + stripeWidth < endX) {
        stripes.push({ x: currentX, w: stripeWidth });
      }
      currentX += stripeWidth + gap;
    }
    
    return stripes;
  };

  const stripes = generateStripes();

  return (
    <div className="flex flex-col items-center p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-xs shadow-sm">
      <svg width={width} height={height + 25} className="overflow-visible">
        {/* Guard bars left */}
        <rect x="5" y="0" width="2" height={height + 5} fill="currentColor" className="text-slate-850 dark:text-slate-100" />
        <rect x="8" y="0" width="1.5" height={height + 5} fill="currentColor" className="text-slate-850 dark:text-slate-100" />

        {/* Dynamic barcode stripes */}
        {stripes.map((stripe, idx) => (
          <rect
            key={idx}
            x={stripe.x}
            y="0"
            width={stripe.w}
            height={height}
            fill="currentColor"
            className="text-slate-850 dark:text-slate-100"
          />
        ))}

        {/* Guard bars right */}
        <rect x={width - 9} y="0" width="1.5" height={height + 5} fill="currentColor" className="text-slate-850 dark:text-slate-100" />
        <rect x={width - 6} y="0" width="2" height={height + 5} fill="currentColor" className="text-slate-850 dark:text-slate-100" />

        {/* Printed numerical value beneath */}
        <text
          x={width / 2}
          y={height + 18}
          textAnchor="middle"
          className="text-[10px] tracking-[4px] font-mono fill-slate-600 dark:fill-slate-400 font-bold"
        >
          {value}
        </text>
      </svg>
    </div>
  );
};

// Pure React SVG QR Code Generator (generates realistic modular 2D matrices)
export const QRCodeGenerator = ({ value = "BIMA-BOOK", size = 100 }) => {
  // Generate a mock but stable binary grid based on the string hash
  const generateQRMatrix = () => {
    let hash = 5381;
    for (let i = 0; i < value.length; i++) {
      hash = ((hash << 5) + hash) + value.charCodeAt(i);
    }
    
    const gridSize = 21; // Standard Version 1 QR code grid
    const matrix = Array(gridSize).fill().map(() => Array(gridSize).fill(0));
    
    // Stable pseudo-random based on hash
    let seed = Math.abs(hash);
    const getCellFill = (x, y) => {
      // Hardcoded finding patterns (QR corner boxes)
      const isFindingPattern =
        (x < 7 && y < 7) || // Top-left
        (x > 13 && y < 7) || // Top-right
        (x < 7 && y > 13); // Bottom-left
      
      if (isFindingPattern) {
        // Build hollow square finding pattern
        const inOuter =
          (x === 0 || x === 6 || y === 0 || y === 6 && (x >= 0 && x <= 6) && (y >= 0 && y <= 6)) || // TL
          (x === 14 || x === 20 || y === 0 || y === 6 && (x >= 14 && x <= 20) && (y >= 0 && y <= 6)) || // TR
          (x === 0 || x === 6 || y === 14 || y === 20 && (x >= 0 && x <= 6) && (y >= 14 && y <= 20)); // BL
          
        const inInner =
          (x >= 2 && x <= 4 && y >= 2 && y <= 4) || // TL Center
          (x >= 16 && x <= 18 && y >= 2 && y <= 4) || // TR Center
          (x >= 2 && x <= 4 && y >= 16 && y <= 18); // BL Center

        return inOuter || inInner ? 1 : 0;
      }

      // Timing patterns & alignment patterns
      if (x === 6 || y === 6) {
        return (x + y) % 2 === 0 ? 1 : 0;
      }

      // Dynamic modules based on string hash seed
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return seed % 3 === 0 ? 1 : 0;
    };

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        matrix[y][x] = getCellFill(x, y);
      }
    }
    
    return { matrix, gridSize };
  };

  const { matrix, gridSize } = generateQRMatrix();
  const cellSize = size / gridSize;

  return (
    <div className="flex flex-col items-center p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm w-fit">
      <svg width={size} height={size}>
        {matrix.map((row, y) =>
          row.map((cell, x) => {
            if (cell === 0) return null;
            return (
              <rect
                key={`${x}-${y}`}
                x={x * cellSize}
                y={y * cellSize}
                width={cellSize + 0.2} // overlap to avoid subpixel lines
                height={cellSize + 0.2}
                fill="currentColor"
                className="text-slate-850 dark:text-slate-150"
              />
            );
          })
        )}
      </svg>
    </div>
  );
};
