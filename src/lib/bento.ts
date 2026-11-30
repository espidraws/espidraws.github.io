const FEATURED_EVERY = 7;
const PORTRAIT_MAX_RATIO = 0.9;
const LANDSCAPE_MIN_RATIO = 1.2;

interface Span {
    columns: number;
    rows: number;
}

interface Tile extends Span {
    column: number;
    row: number;
}

function chooseSpan(ratio: number, isFeatured: boolean): Span {
    if (isFeatured) {
        return { columns: 2, rows: ratio >= LANDSCAPE_MIN_RATIO ? 2 : 3 };
    }
    if (ratio < PORTRAIT_MAX_RATIO) {
        return { columns: 1, rows: 2 };
    }
    return { columns: ratio >= LANDSCAPE_MIN_RATIO ? 2 : 1, rows: 1 };
}

function overlaps(a: Tile, b: Tile): boolean {
    const sharesColumns = a.column < b.column + b.columns && b.column < a.column + a.columns;
    const sharesRows = a.row < b.row + b.rows && b.row < a.row + a.rows;
    return sharesColumns && sharesRows;
}

function fits(tile: Tile, others: Tile[], columnCount: number): boolean {
    return tile.column + tile.columns <= columnCount && !others.some((other) => overlaps(tile, other));
}

function findFirstFit(span: Span, placed: Tile[], columnCount: number): Tile {
    for (let row = 0; ; row++) {
        for (let column = 0; column + span.columns <= columnCount; column++) {
            const tile = { ...span, column, row };
            if (fits(tile, placed, columnCount)) {
                return tile;
            }
        }
    }
}

function growIntoGaps(tiles: Tile[], columnCount: number): Tile[] {
    const rowCount = Math.max(0, ...tiles.map((tile) => tile.row + tile.rows));
    const grown = [...tiles];
    let hasGrown = true;
    while (hasGrown) {
        hasGrown = false;
        grown.forEach((tile, index) => {
            const others = grown.filter((_, position) => position !== index);
            const larger = [
                { ...tile, rows: tile.rows + 1 },
                { ...tile, columns: tile.columns + 1 },
            ].find((candidate) => candidate.row + candidate.rows <= rowCount && fits(candidate, others, columnCount));
            if (larger) {
                grown[index] = larger;
                hasGrown = true;
            }
        });
    }
    return grown;
}

// Packs images, given as width/height ratios, into a grid without empty cells where possible.
export function packTiles(ratios: number[], columnCount: number): Tile[] {
    const placed: Tile[] = [];
    ratios.forEach((ratio, index) => {
        const span = chooseSpan(ratio, index % FEATURED_EVERY === 0);
        placed.push(findFirstFit(span, placed, columnCount));
    });
    return growIntoGaps(placed, columnCount);
}

export function toGridArea(tile: Tile): string {
    return `${tile.row + 1} / ${tile.column + 1} / span ${tile.rows} / span ${tile.columns}`;
}
